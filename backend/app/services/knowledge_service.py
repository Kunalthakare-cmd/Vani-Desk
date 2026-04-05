"""
Knowledge base service — document extraction + URL scraping + Gemini AI field extraction.

FIXES IN THIS VERSION:
  1. _extract_content now also reads DOCX tables (bed counts, schedules were being skipped)
  2. extract_hospital_fields content limit raised from 15k to 40k chars
  3. extract_hospital_fields now deep-merges with defaults so every key is always present
  4. _save_hospital_fields persists extracted data to disk for later retrieval
  5. process_file and scrape_url both call extract_hospital_fields and persist the result
  6. get_hospital_fields added so frontend can restore last-scanned data on page load
  7. Gemini prompt improved — clearer instructions, better JSON reliability
"""

import os
import json
import copy
from datetime import datetime
from werkzeug.utils import secure_filename


class KnowledgeService:

    def __init__(self, storage_dir="./knowledge_data"):
        self.storage_dir = storage_dir
        os.makedirs(storage_dir, exist_ok=True)
        self.allowed_extensions = {"txt", "pdf", "docx", "csv"}

    # ─────────────────────────────────────────────────────────────────────────
    # Public API
    # ─────────────────────────────────────────────────────────────────────────

    def process_file(self, agent_id: str, file) -> dict:
        """Save an uploaded file, extract its text, run Gemini extraction, persist results."""
        if not file or file.filename == "":
            return {"error": "No file provided"}

        ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
        if ext not in self.allowed_extensions:
            return {"error": f"File type .{ext} not supported. Use: {', '.join(self.allowed_extensions)}"}

        agent_dir = os.path.join(self.storage_dir, agent_id)
        os.makedirs(agent_dir, exist_ok=True)

        filename = secure_filename(file.filename)
        filepath = os.path.join(agent_dir, filename)
        file.save(filepath)

        content = self._extract_content(filepath, ext)
        if not content or not content.strip():
            return {"error": "Could not extract content from file."}

        # Save raw text for agent retrieval / RAG
        txt_path = os.path.join(agent_dir, filename.rsplit(".", 1)[0] + ".txt")
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write(content)

        # Generic facts extraction → MongoDB
        self._structured_extraction(agent_id, content, "document")

        # Hospital-specific field extraction → persist to disk
        hospital_data = self.extract_hospital_fields(content)
        if "error" not in hospital_data:
            self._save_hospital_fields(agent_id, hospital_data)

        return {
            "success": True,
            "filename": filename,
            "message": f"File processed. {len(content)} characters extracted.",
            "contentLength": len(content),
            "hospitalData": hospital_data if "error" not in hospital_data else None,
        }

    def scrape_url(self, agent_id: str, url: str) -> dict:
        """Scrape a URL, extract text, run Gemini extraction, persist results."""
        content = self._scrape(url)
        if not content or not content.strip():
            return {"error": "Could not scrape URL. Check the address and try again."}

        agent_dir = os.path.join(self.storage_dir, agent_id)
        os.makedirs(agent_dir, exist_ok=True)

        safe_name = (
            url.replace("https://", "").replace("http://", "").replace("/", "_")[:60]
        )
        txt_path = os.path.join(agent_dir, f"url_{safe_name}.txt")
        with open(txt_path, "w", encoding="utf-8") as f:
            f.write(content)

        self._structured_extraction(agent_id, content, "website")

        hospital_data = self.extract_hospital_fields(content)
        if "error" not in hospital_data:
            self._save_hospital_fields(agent_id, hospital_data)

        return {
            "success": True,
            "url": url,
            "message": f"Website scraped. {len(content)} characters extracted.",
            "contentLength": len(content),
            "hospitalData": hospital_data if "error" not in hospital_data else None,
        }

    def add_description(self, agent_id: str, description: str) -> dict:
        """Save a manually typed description to the knowledge base."""
        agent_dir = os.path.join(self.storage_dir, agent_id)
        os.makedirs(agent_dir, exist_ok=True)

        with open(os.path.join(agent_dir, "description.txt"), "w", encoding="utf-8") as f:
            f.write(description)

        self._structured_extraction(agent_id, description, "description")
        return {
            "success": True,
            "message": "Description saved to knowledge base.",
            "length": len(description),
        }

    def get_knowledge_summary(self, agent_id: str) -> dict:
        """Return a summary of all knowledge files stored for an agent."""
        agent_dir = os.path.join(self.storage_dir, agent_id)
        if not os.path.exists(agent_dir):
            return None
        files = []
        for fn in os.listdir(agent_dir):
            fp = os.path.join(agent_dir, fn)
            files.append({"name": fn, "size": os.path.getsize(fp)})
        return {
            "agentId": agent_id,
            "filesCount": len(files),
            "files": files,
            "totalSize": sum(f["size"] for f in files),
        }

    def get_hospital_fields(self, agent_id: str) -> dict:
        """
        Retrieve previously saved hospital fields for an agent.
        The frontend calls this on page load to restore the last scan result.
        """
        fields_path = os.path.join(self.storage_dir, agent_id, "hospital_fields.json")
        if not os.path.exists(fields_path):
            return {}
        try:
            with open(fields_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"[knowledge] get_hospital_fields error: {e}")
            return {}

    # ─────────────────────────────────────────────────────────────────────────
    # Persistence helper
    # ─────────────────────────────────────────────────────────────────────────

    def _save_hospital_fields(self, agent_id: str, data: dict):
        """Persist extracted hospital fields to disk so they survive restarts."""
        agent_dir = os.path.join(self.storage_dir, agent_id)
        os.makedirs(agent_dir, exist_ok=True)
        fields_path = os.path.join(agent_dir, "hospital_fields.json")
        try:
            with open(fields_path, "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            print(f"[knowledge] Hospital fields saved → {fields_path}")
        except Exception as e:
            print(f"[knowledge] _save_hospital_fields error: {e}")

    # ─────────────────────────────────────────────────────────────────────────
    # Content extraction
    # ─────────────────────────────────────────────────────────────────────────

    def _extract_content(self, filepath: str, ext: str) -> str:
        """
        Extract plain text from a file.
        FIX: DOCX extraction now also reads tables — hospital docs store
        bed counts, schedules and doctor lists in tables which were
        completely skipped in the original version.
        """
        try:
            if ext == "txt":
                with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                    return f.read()

            if ext == "csv":
                with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                    return f.read()

            if ext == "pdf":
                try:
                    import PyPDF2
                    text_parts = []
                    with open(filepath, "rb") as f:
                        reader = PyPDF2.PdfReader(f)
                        for page in reader.pages:
                            t = page.extract_text()
                            if t:
                                text_parts.append(t)
                    content = "\n".join(text_parts)
                    print(f"[knowledge] PDF extracted: {len(content)} chars")
                    return content
                except ImportError:
                    print("[knowledge] PyPDF2 not installed — pip install PyPDF2")
                    return ""
                except Exception as e:
                    print(f"[knowledge] PDF read error: {e}")
                    return ""

            if ext == "docx":
                try:
                    # Package is installed as "python-docx" but imported as "docx"
                    import docx as python_docx

                    doc = python_docx.Document(filepath)
                    parts = []

                    # ── Paragraphs ──────────────────────────────────────────
                    for para in doc.paragraphs:
                        text = para.text.strip()
                        if text:
                            parts.append(text)

                    # ── Tables (FIX: was missing entirely in original) ──────
                    # Hospital documents store bed counts, OT count, doctor
                    # schedules, and timings inside tables — skipping them
                    # caused Gemini to see incomplete data and return empty fields.
                    for table in doc.tables:
                        for row in table.rows:
                            row_cells = [
                                cell.text.strip()
                                for cell in row.cells
                                if cell.text.strip()
                            ]
                            if row_cells:
                                parts.append(" | ".join(row_cells))

                    content = "\n".join(parts)
                    print(f"[knowledge] DOCX extracted: {len(content)} chars from "
                          f"{len(doc.paragraphs)} paragraphs + {len(doc.tables)} tables")
                    return content

                except ImportError:
                    print("[knowledge] python-docx not installed — pip install python-docx")
                    return ""
                except Exception as e:
                    print(f"[knowledge] DOCX read error: {e}")
                    return ""

        except Exception as e:
            print(f"[knowledge] _extract_content error ({ext}): {e}")
        return ""

    # ─────────────────────────────────────────────────────────────────────────
    # Web scraping
    # ─────────────────────────────────────────────────────────────────────────

    def _scrape(self, url: str) -> str:
        """Scrape plain text from a public URL."""
        try:
            import requests
            from html.parser import HTMLParser

            class _TextExtractor(HTMLParser):
                def __init__(self):
                    super().__init__()
                    self.parts = []
                    self._skip = False

                def handle_starttag(self, tag, attrs):
                    if tag in ("script", "style", "nav", "footer", "header", "noscript"):
                        self._skip = True

                def handle_endtag(self, tag):
                    if tag in ("script", "style", "nav", "footer", "header", "noscript"):
                        self._skip = False

                def handle_data(self, data):
                    if not self._skip:
                        t = data.strip()
                        if t:
                            self.parts.append(t)

            resp = requests.get(
                url, timeout=15,
                headers={"User-Agent": "Mozilla/5.0 (compatible; HospitalBot/1.0)"},
            )
            resp.raise_for_status()
            parser = _TextExtractor()
            parser.feed(resp.text)
            content = " ".join(parser.parts)[:50000]
            print(f"[knowledge] URL scraped: {len(content)} chars from {url}")
            return content

        except Exception as e:
            print(f"[knowledge] _scrape error: {e}")
            return ""

    # ─────────────────────────────────────────────────────────────────────────
    # Hospital field extraction via Gemini
    # ─────────────────────────────────────────────────────────────────────────

    # Default empty structure — every key the frontend expects
    _EMPTY_FIELDS = {
        "hospital_name": "",
        "city": "",
        "phone": "",
        "emergency_contact": "",
        "email": "",
        "website": "",
        "registration_no": "",
        "established_year": "",
        "address": "",
        "description": "",
        "beds": {
            "icu": 0,
            "general": 0,
            "private": 0,
            "emergency": 0,
        },
        "doctors": [],
        "services": [],
        "diagnostics": [],
        "facilities": [],
        "timings": {
            "open": "",
            "close": "",
            "emergency": "",
        },
        "booking_rules": [],
        "policies": [],
        "chatbot_rules": [],
        "voice_preferences": {
            "voice_type": "",
            "tone": "",
            "languages": [],
        },
    }

    def extract_hospital_fields(self, content: str) -> dict:
        """
        Use Gemini to extract the full hospital schema from raw document text.

        Returns a dict matching _EMPTY_FIELDS — every key is always present
        so the frontend never crashes on a missing field.

        FIX: Content limit raised from 15,000 → 40,000 chars so large
        hospital documents are not silently truncated before sending to Gemini.
        """
        if not content or not content.strip():
            return {"error": "No content to extract from."}

        try:
            import google.generativeai as genai

            api_key = os.environ.get("GEMINI_API_KEY", "").strip()
            if not api_key:
                return {"error": "GEMINI_API_KEY is not configured in your .env file."}

            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-2.5-flash")

            # Truncate to 40k chars (up from 15k) to avoid missing data in large docs
            truncated_content = content[:40000]
            print(f"[knowledge] Sending {len(truncated_content)} chars to Gemini...")

            prompt = f"""You are a data extraction system for hospital documents.
Extract structured information from the text below and return ONLY valid JSON.

STRICT RULES:
- Return ONLY the JSON object. No explanation, no markdown, no code fences.
- Every field must be present in your response. Use "" for missing strings, 0 for missing numbers, [] for missing arrays.
- Do NOT hallucinate data. Only extract what is explicitly stated in the text.
- Beds must be numeric (integers).
- Extract ALL doctors mentioned with their name and specialization.
- Services and diagnostics must be in separate arrays.
- Timings: split into open time and close time separately.
- Voice type must be one of: "female", "male", "neutral" (lowercase).
- Tone must be one of: "friendly", "professional", "empathetic" (lowercase).

Return this exact JSON structure:
{{
  "hospital_name": "",
  "city": "",
  "phone": "",
  "emergency_contact": "",
  "email": "",
  "website": "",
  "registration_no": "",
  "established_year": "",
  "address": "",
  "description": "",
  "beds": {{
    "icu": 0,
    "general": 0,
    "private": 0,
    "emergency": 0
  }},
  "doctors": [
    {{"name": "", "specialization": ""}}
  ],
  "services": [],
  "diagnostics": [],
  "facilities": [],
  "timings": {{
    "open": "",
    "close": "",
    "emergency": ""
  }},
  "booking_rules": [],
  "policies": [],
  "chatbot_rules": [],
  "voice_preferences": {{
    "voice_type": "",
    "tone": "",
    "languages": []
  }}
}}

DOCUMENT TEXT:
{truncated_content}"""

            resp = model.generate_content(prompt)
            raw = resp.text.strip()

            print(f"[knowledge] Gemini raw response (first 300 chars): {raw[:300]}")

            # Strip markdown code fences if Gemini added them despite instructions
            if "```json" in raw:
                raw = raw.split("```json")[1].split("```")[0].strip()
            elif "```" in raw:
                raw = raw.split("```")[1].split("```")[0].strip()

            # Strip any leading/trailing non-JSON text
            start = raw.find("{")
            end = raw.rfind("}") + 1
            if start != -1 and end > start:
                raw = raw[start:end]

            extracted = json.loads(raw)

            # Deep-merge with defaults so every key is always present
            result = copy.deepcopy(self._EMPTY_FIELDS)
            for key, default in result.items():
                val = extracted.get(key)
                if val is None:
                    continue
                if isinstance(default, dict) and isinstance(val, dict):
                    # Merge nested dicts (beds, timings, voice_preferences)
                    result[key] = {**default, **val}
                elif isinstance(default, list) and isinstance(val, list):
                    result[key] = val
                else:
                    result[key] = val

            # Normalise voice_type and tone to lowercase so <select> values match
            vp = result.get("voice_preferences", {})
            vp["voice_type"] = str(vp.get("voice_type", "")).lower().strip()
            vp["tone"] = str(vp.get("tone", "")).lower().strip()
            result["voice_preferences"] = vp

            # Normalise established_year to string
            result["established_year"] = str(result.get("established_year", "")).strip()

            print(f"[knowledge] Extraction complete. hospital_name='{result.get('hospital_name')}' "
                  f"doctors={len(result.get('doctors', []))} "
                  f"beds={result.get('beds')}")

            return result

        except json.JSONDecodeError as e:
            print(f"[knowledge] Gemini JSON parse error: {e}\nRaw: {raw[:500]}")
            return {"error": f"AI returned invalid JSON: {e}"}
        except Exception as e:
            import traceback
            traceback.print_exc()
            return {"error": str(e)}

    # ─────────────────────────────────────────────────────────────────────────
    # Generic structured extraction → MongoDB
    # ─────────────────────────────────────────────────────────────────────────

    def _structured_extraction(self, agent_id: str, content: str, source_type: str):
        """
        Use Gemini to extract generic facts and store them in MongoDB.
        This runs alongside extract_hospital_fields for the knowledge retrieval system.
        Failures here are non-fatal — logged but not raised.
        """
        try:
            import google.generativeai as genai
            from app.services.db import extracted_knowledge_collection

            api_key = os.environ.get("GEMINI_API_KEY", "").strip()
            if not api_key:
                return

            genai.configure(api_key=api_key)
            model = genai.GenerativeModel("gemini-2.5-flash")

            prompt = (
                f"Analyze this {source_type} content from a business. "
                "Extract all factual information as a JSON object with a 'facts' array. "
                'Each fact: {"category": "...", "detail": "..."}. '
                "Categories: services, hours, pricing, policies, contact, staff, faq, other.\n\n"
                f"Content:\n{content[:8000]}\n\n"
                "Output ONLY valid JSON starting with { and ending with }."
            )

            resp = model.generate_content(prompt)
            raw = resp.text.strip()

            if "```json" in raw:
                raw = raw.split("```json")[1].split("```")[0].strip()
            elif "```" in raw:
                raw = raw.split("```")[1].split("```")[0].strip()

            data = json.loads(raw)

            extracted_knowledge_collection.update_one(
                {"agent_id": agent_id, "source": source_type},
                {
                    "$set": {
                        "agent_id": agent_id,
                        "source": source_type,
                        "extracted_at": datetime.now().isoformat(),
                        "data": data,
                    }
                },
                upsert=True,
            )
            print(f"[knowledge] Structured extraction saved to MongoDB for agent={agent_id}")

        except Exception as e:
            # Non-fatal — the main hospital field extraction is what matters
            print(f"[knowledge] _structured_extraction failed (non-fatal): {e}")