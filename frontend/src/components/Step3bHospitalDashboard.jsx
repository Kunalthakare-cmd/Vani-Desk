import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Upload, Globe, Loader2, CheckCircle, Plus, X, Sparkles,
  ScanBarcode, FileText, ChevronDown, ChevronUp
} from "lucide-react";
import { agentAPI } from "../api/client";

const EMPTY = {
  hospital_name: "", city: "", phone: "", emergency_contact: "",
  email: "", website: "", registration_no: "", established_year: "",
  address: "", description: "",
  beds: { icu: 0, general: 0, private: 0, emergency: 0 },
  doctors: [],
  services: [], diagnostics: [], facilities: [],
  timings: { open: "", close: "", emergency: "" },
  booking_rules: [], policies: [], chatbot_rules: [],
  voice_preferences: { voice_type: "", tone: "", languages: [] },
};

const STEPS = ["Knowledge Upload", "Hospital Profile", "Doctors & Beds", "Create Agent"];
const StepBar = ({ current }) => (
  <div className="flex items-center justify-center mb-8">
    {STEPS.map((label, i) => {
      const done = i < current;
      const active = i === current;
      return (
        <React.Fragment key={i}>
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all
              ${done ? "bg-green-500 border-green-500 text-white"
                : active ? "bg-blue-600 border-blue-600 text-white"
                : "bg-white border-gray-300 text-gray-400"}`}>
              {done ? <CheckCircle size={14} /> : i + 1}
            </div>
            <span className={`text-xs mt-1 font-medium whitespace-nowrap
              ${active ? "text-blue-600" : done ? "text-green-600" : "text-gray-400"}`}>
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`h-0.5 w-10 sm:w-16 mb-5 mx-1 transition-all ${done ? "bg-green-400" : "bg-gray-200"}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

const Section = ({ num, color, title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  const colors = {
    purple: "bg-purple-100 text-purple-600",
    green:  "bg-green-100 text-green-600",
    blue:   "bg-blue-100 text-blue-600",
    orange: "bg-orange-100 text-orange-600",
  };
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-5 overflow-hidden">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-3 px-6 py-4 text-left hover:bg-gray-50 transition"
      >
        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${colors[color]}`}>
          {num}
        </div>
        <span className="text-base font-bold text-gray-800 flex-1">{title}</span>
        {open ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
      </button>
      {open && <div className="px-6 pb-6">{children}</div>}
    </div>
  );
};

const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-100";
const labelCls = "block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1";
const filledCls = (val, scanned) => scanned && val ? " border-green-300 bg-green-50" : "";

const TagList = ({ items, onChange, placeholder, scanned }) => (
  <div className="flex flex-wrap gap-2 mt-1">
    {items.map((s, i) => (
      <div key={i} className={`flex items-center gap-1 border rounded-full px-3 py-1 ${scanned && s ? "border-green-300 bg-green-50" : "border-gray-200 bg-gray-50"}`}>
        <input
          value={s}
          onChange={e => { const a = [...items]; a[i] = e.target.value; onChange(a); }}
          className="bg-transparent text-sm text-gray-700 outline-none w-28"
          placeholder={placeholder}
        />
        <button onClick={() => onChange(items.filter((_, idx) => idx !== i))} className="text-gray-300 hover:text-red-500">
          <X size={11} />
        </button>
      </div>
    ))}
    <button
      onClick={() => onChange([...items, ""])}
      className="flex items-center gap-1 text-xs text-blue-600 border border-dashed border-blue-300 rounded-full px-3 py-1 hover:bg-blue-50"
    >
      <Plus size={11} /> Add
    </button>
  </div>
);

export const Step3bHospitalDashboard = ({ data, onComplete }) => {
  const [hd, setHd] = useState(EMPTY);
  const [uiStep, setUiStep] = useState(0);

  const [uploadMode, setUploadMode] = useState("file");
  const [selectedFile, setSelectedFile] = useState(null);
  const [urlInput, setUrlInput] = useState("");
  const fileRef = useRef();

  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [scanError, setScanError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    axios.get("http://localhost:5000/api/data/get-business-data")
      .then(res => {
        const d = res.data?.data;
        if (!d) return;
        setHd(prev => ({
          ...prev,
          ...(d.profile || {}),
          beds: d.beds?.length
            ? { icu: 0, general: 0, private: 0, emergency: 0,
                ...Object.fromEntries(d.beds.map(b => [b.type.toLowerCase(), b.available || 0])) }
            : prev.beds,
          doctors: d.doctors?.length ? d.doctors.map(doc => ({
            name: doc.name || "", specialization: doc.specialty || doc.specialization || "",
          })) : prev.doctors,
          timings: d.opd?.timings
            ? { open: d.opd.timings.split("-")[0]?.trim() || "", close: d.opd.timings.split("-")[1]?.trim() || "", emergency: "" }
            : prev.timings,
        }));
        if (d.profile?.hospital_name) setUiStep(1);
      })
      .catch(() => {});
  }, []);

  const set = (key, val) => setHd(prev => ({ ...prev, [key]: val }));
  const setNested = (key, subKey, val) => setHd(prev => ({ ...prev, [key]: { ...prev[key], [subKey]: val } }));

  // ── FIXED: handleScan ────────────────────────────────────────────────────
  const handleScan = async () => {
    if (uploadMode === "file" && !selectedFile) { setScanError("Please select a file first."); return; }
    if (uploadMode === "url" && !urlInput.trim()) { setScanError("Please enter a website URL first."); return; }

    setScanning(true); setScanError(""); setScanDone(false);

    try {
      const fd = new FormData();
      if (uploadMode === "file") fd.append("file", selectedFile);
      else fd.append("url", urlInput.trim());

      const res = await agentAPI.extractHospitalFields(fd);

      // ── FIX 1: Backend returns data directly, not nested under "fields" ──
      // Old (broken): const f = res.data.fields
      // New (fixed):  try both shapes so it works regardless of backend version
      const f = res.data?.fields ?? res.data ?? {};

      // ── FIX 2: Guard every field — if f is empty/null nothing crashes ──
      if (!f || Object.keys(f).length === 0) {
        setScanError("Scan completed but no data was extracted. Check your document and try again.");
        return;
      }

      setHd(prev => ({
        ...prev,
        hospital_name:     f.hospital_name     || prev.hospital_name,
        city:              f.city              || prev.city,
        phone:             f.phone             || prev.phone,
        emergency_contact: f.emergency_contact || prev.emergency_contact,
        email:             f.email             || prev.email,
        website:           f.website           || prev.website,
        registration_no:   f.registration_no   || prev.registration_no,
        established_year:  String(f.established_year || prev.established_year || ""),
        address:           f.address           || prev.address,
        description:       f.description       || prev.description,
        beds: {
          icu:       f.beds?.icu       ?? prev.beds.icu,
          general:   f.beds?.general   ?? prev.beds.general,
          private:   f.beds?.private   ?? prev.beds.private,
          emergency: f.beds?.emergency ?? prev.beds.emergency,
        },
        doctors:     f.doctors?.length     ? f.doctors     : prev.doctors,
        services:    f.services?.length    ? f.services    : prev.services,
        diagnostics: f.diagnostics?.length ? f.diagnostics : prev.diagnostics,
        facilities:  f.facilities?.length  ? f.facilities  : prev.facilities,
        timings: {
          open:      f.timings?.open      || prev.timings.open,
          close:     f.timings?.close     || prev.timings.close,
          emergency: f.timings?.emergency || prev.timings.emergency,
        },
        booking_rules: f.booking_rules?.length  ? f.booking_rules  : prev.booking_rules,
        policies:      f.policies?.length       ? f.policies       : prev.policies,
        chatbot_rules: f.chatbot_rules?.length  ? f.chatbot_rules  : prev.chatbot_rules,
        voice_preferences: {
          // ── FIX 3: Normalize voice_type to lowercase so <select> matches ──
          voice_type: (f.voice_preferences?.voice_type || prev.voice_preferences.voice_type || "").toLowerCase(),
          tone:       (f.voice_preferences?.tone       || prev.voice_preferences.tone       || "").toLowerCase(),
          languages:  f.voice_preferences?.languages?.length
                        ? f.voice_preferences.languages
                        : prev.voice_preferences.languages,
        },
      }));

      setScanDone(true);
      setTimeout(() => setUiStep(1), 500);

    } catch (e) {
      console.error("Scan error:", e);
      // ── FIX 4: Show the actual backend error message if available ──
      const msg = e.response?.data?.error || e.response?.data?.message || e.message || "Scan failed.";
      setScanError(`${msg} — You can still fill fields manually.`);
    } finally {
      setScanning(false);
    }
  };

  const handleComplete = async () => {
    setSaving(true);
    const bedsArray = [
      { type: "ICU",       available: hd.beds.icu,       total: hd.beds.icu },
      { type: "General",   available: hd.beds.general,   total: hd.beds.general },
      { type: "Private",   available: hd.beds.private,   total: hd.beds.private },
      { type: "Emergency", available: hd.beds.emergency, total: hd.beds.emergency },
    ];
    const opdPayload = {
      status: "Open",
      timings: `${hd.timings.open} - ${hd.timings.close}`.trim(),
      start_time: hd.timings.open,
      end_time: hd.timings.close,
      current_queue: 0,
    };
    const doctorsArray = hd.doctors.map(d => ({
      name: d.name, specialty: d.specialization, time_slots: "", available: true,
    }));
    const profilePayload = {
      hospital_name: hd.hospital_name, city: hd.city, phone: hd.phone,
      emergency_contact: hd.emergency_contact, email: hd.email,
      website: hd.website, registration_no: hd.registration_no,
      established_year: hd.established_year, address: hd.address,
      description: hd.description,
      services: hd.services, diagnostics: hd.diagnostics,
      facilities: hd.facilities, booking_rules: hd.booking_rules,
      policies: hd.policies, chatbot_rules: hd.chatbot_rules,
      voice_preferences: hd.voice_preferences,
    };
    try {
      await axios.post("http://localhost:5000/api/data/save-business-data",
        { beds: bedsArray, doctors: doctorsArray, opd: opdPayload, profile: profilePayload, customFields: [] },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
    } catch (e) {
      console.warn("Save warning:", e.message);
    } finally {
      setSaving(false);
      onComplete?.();
    }
  };

  const addDoctor = () => set("doctors", [...hd.doctors, { name: "", specialization: "" }]);
  const removeDoctor = i => set("doctors", hd.doctors.filter((_, idx) => idx !== i));
  const setDoctor = (i, field, val) => {
    const docs = [...hd.doctors]; docs[i] = { ...docs[i], [field]: val }; set("doctors", docs);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Hospital Setup</h1>
          <p className="text-gray-500 text-sm mt-1">
            Upload your document and click <strong>Scan</strong> — AI fills everything automatically.
          </p>
        </div>

        <StepBar current={uiStep} />

        {/* KNOWLEDGE BASE */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-5"
        >
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <Sparkles size={16} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-bold text-gray-800">Knowledge Base</h2>
              <p className="text-xs text-gray-400">Upload a document or website URL — AI auto-fills all sections below</p>
            </div>
            {scanDone && (
              <span className="flex items-center gap-1 text-xs text-green-600 font-semibold bg-green-50 border border-green-200 px-2 py-1 rounded-full">
                <CheckCircle size={12} /> Scanned
              </span>
            )}
          </div>

          <div className="flex gap-2 mb-4">
            {[
              { id: "file", icon: <FileText size={13} />, label: "Upload File" },
              { id: "url",  icon: <Globe size={13} />,    label: "Website URL" },
            ].map(({ id, icon, label }) => (
              <button key={id} onClick={() => setUploadMode(id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all
                  ${uploadMode === id ? "border-blue-500 bg-blue-50 text-blue-700" : "border-gray-200 text-gray-500 hover:border-gray-300"}`}>
                {icon} {label}
              </button>
            ))}
          </div>

          {uploadMode === "file" && (
            <div
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all
                ${selectedFile ? "border-blue-400 bg-blue-50" : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"}`}
            >
              <Upload className={`mx-auto mb-2 ${selectedFile ? "text-blue-500" : "text-gray-300"}`} size={28} />
              {selectedFile ? (
                <>
                  <p className="font-semibold text-blue-700 text-sm">{selectedFile.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{(selectedFile.size / 1024).toFixed(1)} KB — click to change</p>
                </>
              ) : (
                <>
                  <p className="font-medium text-gray-600 text-sm">Click to select PDF, DOCX, or TXT</p>
                  <p className="text-xs text-gray-400 mt-0.5">Max 10 MB</p>
                </>
              )}
              <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" className="hidden"
                onChange={e => { setSelectedFile(e.target.files?.[0] || null); setScanDone(false); setScanError(""); }} />
            </div>
          )}

          {uploadMode === "url" && (
            <input type="url" value={urlInput}
              onChange={e => { setUrlInput(e.target.value); setScanDone(false); setScanError(""); }}
              placeholder="https://yourhospital.com"
              className={inputCls} />
          )}

          {scanError && (
            <p className="mt-3 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              ⚠️ {scanError}
            </p>
          )}

          <button
            onClick={handleScan}
            disabled={scanning || (uploadMode === "file" ? !selectedFile : !urlInput.trim())}
            className="mt-4 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all shadow-sm text-sm"
          >
            {scanning
              ? <><Loader2 size={18} className="animate-spin" /> Scanning & Extracting...</>
              : scanDone
                ? <><CheckCircle size={18} /> Re-Scan Document</>
                : <><ScanBarcode size={18} /> Scan & Auto-Fill All Fields</>
            }
          </button>

          {scanDone && !scanning && (
            <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-center text-sm text-green-600 font-medium">
              ✅ All fields auto-filled below — review and edit anything before creating your agent.
            </motion.p>
          )}
        </motion.div>

        {/* SECTION 1 — HOSPITAL PROFILE */}
        <Section num="1" color="purple" title="Hospital Profile">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { k: "hospital_name",    label: "Hospital Name",      ph: "City General Hospital" },
              { k: "city",             label: "City",               ph: "Mumbai" },
              { k: "phone",            label: "Phone",              ph: "+91 98765 43210" },
              { k: "emergency_contact",label: "Emergency Contact",  ph: "108" },
              { k: "email",            label: "Email",              ph: "info@hospital.com" },
              { k: "website",          label: "Website",            ph: "https://hospital.com" },
              { k: "registration_no",  label: "Registration No.",   ph: "MH-2024-001" },
              { k: "established_year", label: "Established Year",   ph: "1995" },
            ].map(({ k, label, ph }) => (
              <div key={k}>
                <label className={labelCls}>{label}</label>
                <input type="text" value={hd[k] || ""} placeholder={ph}
                  onChange={e => set(k, e.target.value)}
                  className={inputCls + filledCls(hd[k], scanDone)} />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className={labelCls}>Address</label>
              <input type="text" value={hd.address || ""} placeholder="123 Main St, Mumbai"
                onChange={e => set("address", e.target.value)}
                className={inputCls + filledCls(hd.address, scanDone)} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>About / Description</label>
              <textarea rows={3} value={hd.description || ""} placeholder="Brief description..."
                onChange={e => set("description", e.target.value)}
                className={inputCls + " resize-none" + filledCls(hd.description, scanDone)} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {[
              { k: "open",      label: "Opens At",        ph: "09:00 AM" },
              { k: "close",     label: "Closes At",       ph: "06:00 PM" },
              { k: "emergency", label: "Emergency Hours", ph: "24/7" },
            ].map(({ k, label, ph }) => (
              <div key={k}>
                <label className={labelCls}>{label}</label>
                <input type="text" value={hd.timings[k] || ""} placeholder={ph}
                  onChange={e => setNested("timings", k, e.target.value)}
                  className={inputCls + filledCls(hd.timings[k], scanDone)} />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label className={labelCls}>Services</label>
            <TagList items={hd.services} onChange={v => set("services", v)} placeholder="Service name" scanned={scanDone} />
          </div>
          <div className="mt-4">
            <label className={labelCls}>Diagnostics</label>
            <TagList items={hd.diagnostics} onChange={v => set("diagnostics", v)} placeholder="e.g. MRI, X-Ray" scanned={scanDone} />
          </div>
          <div className="mt-4">
            <label className={labelCls}>Facilities</label>
            <TagList items={hd.facilities} onChange={v => set("facilities", v)} placeholder="e.g. ICU, Pharmacy" scanned={scanDone} />
          </div>
        </Section>

        {/* SECTION 2 — DOCTORS & BEDS */}
        <Section num="2" color="green" title="Doctors & Bed Availability">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className={labelCls}>Doctors</label>
              <button onClick={addDoctor}
                className="flex items-center gap-1 text-xs bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 font-semibold">
                <Plus size={12} /> Add Doctor
              </button>
            </div>
            <div className="space-y-2">
              {hd.doctors.map((doc, i) => (
                <div key={i} className={`grid grid-cols-3 gap-2 items-center p-3 rounded-xl border
                  ${scanDone && doc.name ? "border-green-200 bg-green-50" : "border-gray-100 bg-gray-50"}`}>
                  <input placeholder="Dr. Name" value={doc.name}
                    onChange={e => setDoctor(i, "name", e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:border-blue-400 focus:outline-none bg-white" />
                  <input placeholder="Specialization" value={doc.specialization}
                    onChange={e => setDoctor(i, "specialization", e.target.value)}
                    className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:border-blue-400 focus:outline-none bg-white" />
                  <button onClick={() => removeDoctor(i)} className="text-red-400 hover:text-red-600 justify-self-end p-1">
                    <X size={14} />
                  </button>
                </div>
              ))}
              {hd.doctors.length === 0 && (
                <p className="text-sm text-gray-400 italic py-2">
                  {scanDone ? "No doctors detected — add manually." : "Scan a document or add doctors manually."}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className={labelCls}>Bed Availability</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
              {[
                { k: "icu",       label: "ICU" },
                { k: "general",   label: "General" },
                { k: "private",   label: "Private" },
                { k: "emergency", label: "Emergency" },
              ].map(({ k, label }) => (
                <div key={k} className={`p-3 rounded-xl border text-center
                  ${scanDone && hd.beds[k] ? "border-green-200 bg-green-50" : "border-gray-100 bg-gray-50"}`}>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">{label}</label>
                  <input type="number" min="0" value={hd.beds[k] || 0}
                    onChange={e => setNested("beds", k, parseInt(e.target.value, 10) || 0)}
                    className="w-full text-center border border-gray-200 rounded-lg px-2 py-1.5 text-sm font-bold focus:border-blue-400 focus:outline-none bg-white" />
                  <span className="text-xs text-gray-400">beds</span>
                </div>
              ))}
            </div>
          </div>
        </Section>

        {/* SECTION 3 — CONFIG & RULES */}
        <Section num="3" color="orange" title="Config & Rules" defaultOpen={false}>
          <div className="space-y-4">
            <div>
              <label className={labelCls}>Booking Rules</label>
              <TagList items={hd.booking_rules} onChange={v => set("booking_rules", v)} placeholder="Rule..." scanned={scanDone} />
            </div>
            <div>
              <label className={labelCls}>Policies</label>
              <TagList items={hd.policies} onChange={v => set("policies", v)} placeholder="Policy..." scanned={scanDone} />
            </div>
            <div>
              <label className={labelCls}>Chatbot Rules</label>
              <TagList items={hd.chatbot_rules} onChange={v => set("chatbot_rules", v)} placeholder="Rule..." scanned={scanDone} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-gray-100">
              <div>
                <label className={labelCls}>Voice Type</label>
                <select value={hd.voice_preferences.voice_type}
                  onChange={e => setNested("voice_preferences", "voice_type", e.target.value)}
                  className={inputCls}>
                  <option value="">Select...</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="neutral">Neutral</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Tone</label>
                <select value={hd.voice_preferences.tone}
                  onChange={e => setNested("voice_preferences", "tone", e.target.value)}
                  className={inputCls}>
                  <option value="">Select...</option>
                  <option value="friendly">Friendly</option>
                  <option value="professional">Professional</option>
                  <option value="empathetic">Empathetic</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Languages</label>
                <TagList
                  items={hd.voice_preferences.languages}
                  onChange={v => setNested("voice_preferences", "languages", v)}
                  placeholder="e.g. Hindi"
                  scanned={scanDone}
                />
              </div>
            </div>
          </div>
        </Section>

        {/* CREATE AGENT */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="pb-10">
          <button onClick={handleComplete} disabled={saving}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-60 text-white font-bold py-4 rounded-2xl transition-all shadow-lg text-base">
            {saving
              ? <><Loader2 size={20} className="animate-spin" /> Saving & Creating Agent...</>
              : <><CheckCircle size={20} /> Create My Agent</>
            }
          </button>
          <p className="text-center text-xs text-gray-400 mt-2">
            All data is saved and your AI bot will be configured automatically.
          </p>
        </motion.div>

      </div>
    </div>
  );
};