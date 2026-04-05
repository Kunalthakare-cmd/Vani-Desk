from flask import Blueprint, request, jsonify
from app.services.knowledge_service import KnowledgeService
import tempfile
import os

knowledge_bp = Blueprint("knowledge", __name__)
knowledge_service = KnowledgeService()


@knowledge_bp.route("/knowledge/extract-hospital-fields", methods=["POST"])
def extract_hospital_fields():
    try:
        content = ""

        # ── FILE UPLOAD PATH ──────────────────────────────────────────────────
        if "file" in request.files:
            file = request.files["file"]

            if not file or file.filename == "":
                return jsonify({"error": "No file provided"}), 400

            ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
            if ext not in {"txt", "pdf", "docx", "csv"}:
                return jsonify({"error": f"Unsupported file type: .{ext}. Use: pdf, docx, txt, csv"}), 400

            # FIX 1: Write to temp file, CLOSE it, then read it.
            # The original code kept the file open inside the `with` block,
            # which caused python-docx to fail silently on Windows (file locked).
            tmp_path = None
            try:
                with tempfile.NamedTemporaryFile(delete=False, suffix=f".{ext}") as tmp:
                    file.save(tmp)          # write bytes into the file object
                    tmp_path = tmp.name
                # ← file is fully closed here before we attempt to read it

                content = knowledge_service._extract_content(tmp_path, ext)

            finally:
                # Always clean up the temp file
                if tmp_path and os.path.exists(tmp_path):
                    try:
                        os.unlink(tmp_path)
                    except Exception:
                        pass

            if not content or not content.strip():
                return jsonify({
                    "error": (
                        "Could not extract text from the file. "
                        "Make sure it is a valid, non-password-protected PDF/DOCX/TXT."
                    )
                }), 422

        # ── URL SCRAPE PATH ───────────────────────────────────────────────────
        elif "url" in request.form:
            url = request.form["url"].strip()
            if not url:
                return jsonify({"error": "No URL provided"}), 400

            content = knowledge_service._scrape(url)

            if not content or not content.strip():
                return jsonify({
                    "error": "Could not scrape the URL. Check the address and try again."
                }), 422

        else:
            return jsonify({"error": "Send either a 'file' (multipart) or a 'url' (form field)"}), 400

        # FIX 2: Log content length so you can verify extraction worked
        print(f"[knowledge_routes] Extracted {len(content)} characters. Sending to Gemini...")

        # ── GEMINI EXTRACTION ─────────────────────────────────────────────────
        fields = knowledge_service.extract_hospital_fields(content)

        if "error" in fields:
            print(f"[knowledge_routes] Gemini extraction error: {fields['error']}")
            return jsonify({"error": fields["error"]}), 500

        # FIX 3: Validate that Gemini actually returned meaningful data.
        # If all string fields are empty the extraction silently failed.
        top_level_str_fields = [
            "hospital_name", "city", "phone", "email",
            "website", "address", "description",
        ]
        has_data = any(fields.get(k, "").strip() for k in top_level_str_fields)

        if not has_data:
            print("[knowledge_routes] Gemini returned but all fields are empty.")
            return jsonify({
                "error": (
                    "AI extraction completed but could not find hospital data in the document. "
                    "Make sure the document contains hospital name, address, phone, etc."
                )
            }), 422

        print(f"[knowledge_routes] Extraction successful. hospital_name='{fields.get('hospital_name')}'")

        # Return fields nested under "fields" key — frontend expects res.data.fields
        return jsonify({"fields": fields}), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": f"Server error: {str(e)}"}), 500


@knowledge_bp.route("/agents/<agent_id>/knowledge", methods=["POST"])
def upload_knowledge(agent_id):
    """
    General knowledge upload endpoint (used by the KnowledgePanel tab).
    Supports file upload, URL scrape, and plain description text.
    """
    try:
        if "file" in request.files:
            file = request.files["file"]
            result = knowledge_service.process_file(agent_id, file)

        elif "url" in request.form:
            url = request.form["url"].strip()
            result = knowledge_service.scrape_url(agent_id, url)

        elif "description" in request.form:
            description = request.form["description"].strip()
            result = knowledge_service.add_description(agent_id, description)

        else:
            return jsonify({"error": "Send a 'file', 'url', or 'description' field"}), 400

        if "error" in result:
            return jsonify(result), 422

        return jsonify(result), 200

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@knowledge_bp.route("/agents/<agent_id>/knowledge", methods=["GET"])
def get_knowledge_summary(agent_id):
    """Return a summary of all knowledge files stored for an agent."""
    try:
        summary = knowledge_service.get_knowledge_summary(agent_id)
        if not summary:
            return jsonify({"agentId": agent_id, "filesCount": 0, "files": [], "totalSize": 0}), 200
        return jsonify(summary), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@knowledge_bp.route("/agents/<agent_id>/hospital-fields", methods=["GET"])
def get_hospital_fields(agent_id):
    """
    Return previously extracted and saved hospital fields for an agent.
    The frontend can call this on page load to restore last-scanned data.
    """
    try:
        fields = knowledge_service.get_hospital_fields(agent_id)
        if not fields:
            return jsonify({}), 200
        return jsonify({"fields": fields}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500