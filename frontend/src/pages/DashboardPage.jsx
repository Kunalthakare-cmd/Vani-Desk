import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
    Upload, FileText, Globe, Trash2, Plus, Save, RefreshCw,
    ScanLine, Loader2, CheckCircle, Database, X, AlertCircle
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const HOURS = Array.from({ length: 24 }, (_, i) => {
    const h = i.toString().padStart(2, '0');
    return { value: `${h}:00`, label: `${h}:00` };
});

const SPECIALTIES = [
    'General Physician', 'Cardiologist', 'Neurologist', 'Orthopedic', 'Pediatrician',
    'Gynecologist', 'Dermatologist', 'ENT Specialist', 'Ophthalmologist', 'Psychiatrist',
    'Oncologist', 'Urologist', 'Gastroenterologist', 'Pulmonologist', 'Radiologist', 'Other',
];

const API = 'http://localhost:5000/api';
const token = () => localStorage.getItem('token');

// FIX: city is NOT pre-filled from localStorage here anymore.
// Previously city showed as "Pune" even before scanning because
// localStorage.getItem('userCity') was injected into EMPTY_PROFILE.
// This made it look like the scan worked when it hadn't.
// We store userCity separately and only use it as a fallback AFTER scan.
const EMPTY_PROFILE = {
    hospital_name: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    registration_no: '',
    established_year: '',
    total_beds: '',
    emergency_contact: '',
    description: '',
    city: '',
};

const EMPTY_BEDS = [
    { type: 'ICU',       available: 0, total: 0, price: 0 },
    { type: 'General',   available: 0, total: 0, price: 0 },
    { type: 'Private',   available: 0, total: 0, price: 0 },
    { type: 'Emergency', available: 0, total: 0, price: 0 },
];

const EMPTY_OPD = {
    status: 'Open',
    start_time: '09:00',
    end_time: '17:00',
    current_queue: 0,
    date: new Date().toISOString().split('T')[0],
};

// ─── Reusable Section wrapper ─────────────────────────────────────────────────

const Section = ({ title, children, action }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl font-bold text-gray-800">{title}</h2>
            {action}
        </div>
        {children}
    </div>
);

// ─── Knowledge Scan Panel ─────────────────────────────────────────────────────

const KnowledgeScanPanel = ({ onScanComplete, scanDone }) => {
    const [uploadMode, setUploadMode]   = useState('file');
    const [selectedFile, setSelectedFile] = useState(null);
    const [urlInput, setUrlInput]       = useState('');
    const [scanning, setScanning]       = useState(false);
    const [scanError, setScanError]     = useState('');
    const fileRef = useRef();

    const handleScan = async () => {
        if (uploadMode === 'file' && !selectedFile) {
            setScanError('Please select a file first.');
            return;
        }
        if (uploadMode === 'url' && !urlInput.trim()) {
            setScanError('Please enter a URL first.');
            return;
        }

        setScanning(true);
        setScanError('');

        try {
            const fd = new FormData();
            if (uploadMode === 'file') fd.append('file', selectedFile);
            else fd.append('url', urlInput.trim());

            const res = await axios.post(
                `${API}/knowledge/extract-hospital-fields`,
                fd,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );

            // FIX: Backend returns { fields: {...} }
            // Use nullish coalescing so both shapes work
            const fields = res.data?.fields ?? res.data ?? {};

            if (!fields || Object.keys(fields).length === 0) {
                setScanError('No data extracted. Check your document and try again.');
                return;
            }

            // FIX: Validate at least one meaningful field was returned
            const hasData = fields.hospital_name || fields.phone || fields.email || fields.address;
            if (!hasData) {
                setScanError(
                    'AI scan completed but could not find hospital data in the document. ' +
                    'Make sure the document contains hospital name, phone, address, etc.'
                );
                return;
            }

            onScanComplete(fields);

        } catch (e) {
            console.error('[KnowledgeScanPanel] Scan error:', e);
            const msg =
                e.response?.data?.error ||
                e.response?.data?.message ||
                e.message ||
                'Scan failed.';
            setScanError(`${msg} — You can still fill fields manually.`);
        } finally {
            setScanning(false);
        }
    };

    return (
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 mb-6 shadow-lg">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Database size={20} className="text-white" />
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-blue-200 uppercase tracking-widest">
                            Step 1 — Do this first
                        </span>
                        {scanDone && (
                            <span className="flex items-center gap-1 text-xs text-green-300 font-semibold bg-green-900/30 border border-green-400/30 px-2 py-0.5 rounded-full">
                                <CheckCircle size={10} /> Auto-filled
                            </span>
                        )}
                    </div>
                    <h2 className="text-lg font-bold text-white">Knowledge Base</h2>
                </div>
            </div>

            <p className="text-blue-100 text-sm mb-5">
                Upload your hospital document or paste your website URL. Our AI will scan it and{' '}
                <strong className="text-white">automatically fill all hospital fields below</strong>.
            </p>

            {/* Mode toggle */}
            <div className="flex gap-2 mb-4">
                {[
                    { id: 'file', icon: <FileText size={14} />, label: 'Upload File' },
                    { id: 'url',  icon: <Globe size={14} />,    label: 'Website URL' },
                ].map(m => (
                    <button
                        key={m.id}
                        onClick={() => { setUploadMode(m.id); setScanError(''); }}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all
                            ${uploadMode === m.id
                                ? 'border-white bg-white text-blue-700'
                                : 'border-blue-400/50 text-blue-100 hover:border-white/70'}`}
                    >
                        {m.icon} {m.label}
                    </button>
                ))}
            </div>

            {/* File drop zone */}
            {uploadMode === 'file' && (
                <div
                    onClick={() => fileRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all
                        ${selectedFile
                            ? 'border-white/60 bg-white/10'
                            : 'border-blue-400/40 hover:border-white/60 hover:bg-white/5'}`}
                >
                    <Upload className="mx-auto mb-2 text-white/70" size={26} />
                    {selectedFile ? (
                        <>
                            <p className="font-semibold text-white text-sm">{selectedFile.name}</p>
                            <p className="text-xs text-blue-200 mt-0.5">
                                {(selectedFile.size / 1024).toFixed(1)} KB — click to change
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="font-medium text-white text-sm">Click to select PDF, DOCX, or TXT</p>
                            <p className="text-xs text-blue-200 mt-0.5">Max 10 MB</p>
                        </>
                    )}
                    <input
                        ref={fileRef}
                        type="file"
                        accept=".pdf,.docx,.txt"
                        className="hidden"
                        onChange={e => {
                            setSelectedFile(e.target.files?.[0] || null);
                            setScanError('');
                        }}
                    />
                </div>
            )}

            {/* URL input */}
            {uploadMode === 'url' && (
                <input
                    type="url"
                    value={urlInput}
                    onChange={e => { setUrlInput(e.target.value); setScanError(''); }}
                    placeholder="https://yourhospital.com"
                    className="w-full bg-white/10 border-2 border-blue-400/40 rounded-xl px-4 py-3 text-white placeholder-blue-300 text-sm focus:border-white/60 focus:outline-none"
                />
            )}

            {/* Error */}
            {scanError && (
                <div className="mt-3 flex items-start gap-2 text-sm text-amber-200 bg-amber-900/30 border border-amber-400/30 rounded-xl px-4 py-3">
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <span>{scanError}</span>
                </div>
            )}

            {/* Scan button */}
            <button
                onClick={handleScan}
                disabled={scanning || (uploadMode === 'file' ? !selectedFile : !urlInput.trim())}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-white hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed text-blue-700 font-bold py-3.5 rounded-xl transition-all shadow-md text-sm"
            >
                {scanning ? (
                    <><Loader2 size={18} className="animate-spin" /> Scanning & Extracting All Fields...</>
                ) : scanDone ? (
                    <><CheckCircle size={18} className="text-green-600" /> Re-Scan Document</>
                ) : (
                    <><ScanLine size={18} /> Scan & Auto-Fill All Fields Below</>
                )}
            </button>

            {/* Success message */}
            {scanDone && !scanning && (
                <p className="mt-3 text-center text-sm text-green-300 font-medium flex items-center justify-center gap-1">
                    <CheckCircle size={14} />
                    Fields auto-filled! Review and edit anything before saving.
                </p>
            )}
        </div>
    );
};

// ─── Knowledge upload tab (used in Bot Config tab) ────────────────────────────

const KnowledgePanel = ({ agentId }) => {
    const [tab, setTab]     = useState('document');
    const [url, setUrl]     = useState('');
    const [desc, setDesc]   = useState('');
    const [status, setStatus] = useState('');
    const fileRef = useRef();

    const upload = async (formData) => {
        try {
            setStatus('Uploading…');
            await axios.post(`${API}/agents/${agentId || 'test'}/knowledge`, formData, {
                headers: { Authorization: `Bearer ${token()}` },
            });
            setStatus('✅ Uploaded successfully!');
        } catch (e) {
            setStatus('❌ Upload failed: ' + (e.response?.data?.error || e.message));
        }
    };

    const handleFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fd = new FormData();
        fd.append('file', file);
        upload(fd);
    };

    const handleUrl = () => {
        if (!url.trim()) return;
        const fd = new FormData();
        fd.append('url', url.trim());
        upload(fd);
    };

    const handleDesc = () => {
        if (!desc.trim()) return;
        const fd = new FormData();
        fd.append('description', desc.trim());
        upload(fd);
    };

    const tabs = [
        { id: 'document',    label: '📄 Document',    hint: 'PDF, DOCX, TXT' },
        { id: 'faq',         label: '❓ FAQ CSV',      hint: 'Q&A pairs' },
        { id: 'url',         label: '🌐 Website URL',  hint: 'Scrape content' },
        { id: 'description', label: '✏️ Description',  hint: 'Manual text' },
    ];

    return (
        <div>
            <div className="flex gap-2 flex-wrap mb-4">
                {tabs.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition
                            ${tab === t.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {(tab === 'document' || tab === 'faq') && (
                <div
                    className="border-2 border-dashed border-blue-200 rounded-xl p-8 text-center bg-blue-50 cursor-pointer hover:border-blue-400 transition"
                    onClick={() => fileRef.current?.click()}
                >
                    <Upload className="mx-auto text-blue-400 mb-3" size={36} />
                    <p className="font-semibold text-gray-700">
                        Click to upload {tab === 'faq' ? 'FAQ CSV' : 'document'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                        {tab === 'faq' ? 'CSV format: Question, Answer' : 'PDF, DOCX, TXT — max 10 MB'}
                    </p>
                    <input
                        ref={fileRef}
                        type="file"
                        className="hidden"
                        accept={tab === 'faq' ? '.csv' : '.pdf,.docx,.txt'}
                        onChange={handleFile}
                    />
                </div>
            )}

            {tab === 'url' && (
                <div className="flex gap-3">
                    <input
                        type="url"
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        placeholder="https://yourhospital.com"
                        className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <button
                        onClick={handleUrl}
                        className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700"
                    >
                        Scrape
                    </button>
                </div>
            )}

            {tab === 'description' && (
                <div>
                    <textarea
                        value={desc}
                        onChange={e => setDesc(e.target.value)}
                        rows={5}
                        placeholder="Describe your hospital — services, policies, specialties, timings…"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <button
                        onClick={handleDesc}
                        className="mt-2 bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700"
                    >
                        Save Description
                    </button>
                </div>
            )}

            {status && <p className="mt-3 text-sm font-medium text-gray-600">{status}</p>}
        </div>
    );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export const DashboardPage = () => {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState('data');
    const [scanDone, setScanDone]   = useState(false);
    const [saving, setSaving]       = useState(false);
    const [saveMsg, setSaveMsg]     = useState('');

    const [profile, setProfile]           = useState(EMPTY_PROFILE);
    const [beds, setBeds]                 = useState(EMPTY_BEDS);
    const [doctors, setDoctors]           = useState([]);
    const [opd, setOpd]                   = useState(EMPTY_OPD);
    const [customFields, setCustomFields] = useState([]);
    const [bookings, setBookings]         = useState([]);
    const [agentId]                       = useState('test');

    const [botConfig, setBotConfig] = useState({
        system_prompt:  '',
        business_rules: '',
        greeting:       'Welcome to {hospital}! How can I assist you today?',
        voice_gender:   'female',
        tone:           'friendly',
        language:       'English',
    });
    const [configSaving, setConfigSaving] = useState(false);
    const [configMsg, setConfigMsg]       = useState('');

    // ── On mount: auth check + load saved data ──────────────────────────────
    useEffect(() => {
        const user   = JSON.parse(localStorage.getItem('user') || 'null');
        const domain = localStorage.getItem('selectedDomain');
        if (!user || user.role !== 'business') { navigate('/auth'); return; }
        if (domain !== 'healthcare')           { navigate('/domain-select'); return; }
        fetchAll();
        fetchBookings();
        fetchConfig();
    }, [navigate]);

    const fetchBookings = async () => {
        try {
            const res = await axios.get(`${API}/data/get-business-data`);
            const d = res.data?.data || {};
            if (d.bookings?.length) setBookings(d.bookings);
        } catch (_) {}
    };

    const fetchAll = async () => {
        try {
            const res = await axios.get(`${API}/data/get-business-data`);
            const d = res.data?.data || {};
            if (d.beds?.length)         setBeds(d.beds);
            if (d.doctors?.length)      setDoctors(d.doctors);
            if (d.opd)                  setOpd(prev => ({ ...prev, ...d.opd }));
            if (d.customFields?.length) setCustomFields(d.customFields);
            if (d.bookings?.length)     setBookings(d.bookings);
            if (d.profile)              setProfile(prev => ({ ...prev, ...d.profile }));
        } catch (_) {}
    };

    const fetchConfig = async () => {
        try {
            const res = await axios.get(`${API}/agents/${agentId}/config`, {
                headers: { Authorization: `Bearer ${token()}` },
            });
            if (res.data && Object.keys(res.data).length) {
                setBotConfig(prev => ({ ...prev, ...res.data }));
            }
        } catch (_) {}
    };

    // ── Scan complete handler — THE MAIN FIX ───────────────────────────────
    // Previous version: city showed as filled because EMPTY_PROFILE had
    //   city: localStorage.getItem('userCity') — that value was "Pune" from
    //   domain selection and had nothing to do with the scan.
    //
    // This function now:
    //   1. Uses || fallback so existing manual edits are preserved if scan returns empty
    //   2. Falls back to localStorage userCity ONLY if scan also returns no city
    //   3. Validates beds as object (Gemini returns {icu,general,private,emergency})
    //      with array fallback for legacy responses
    //   4. Only calls setScanDone(true) when real data is present
    const handleScanComplete = (f) => {
        const userCity = localStorage.getItem('userCity') || '';

        // ── Profile ────────────────────────────────────────────────────────
        setProfile(prev => ({
            ...prev,
            hospital_name:     f.hospital_name     || prev.hospital_name,
            city:              f.city              || prev.city || userCity,
            phone:             f.phone             || prev.phone,
            email:             f.email             || prev.email,
            website:           f.website           || prev.website,
            registration_no:   f.registration_no   || prev.registration_no,
            established_year:  String(f.established_year || prev.established_year || ''),
            total_beds: String(
                f.total_beds ||
                (f.beds && typeof f.beds === 'object' && !Array.isArray(f.beds)
                    ? (f.beds.icu || 0) + (f.beds.general || 0) + (f.beds.private || 0) + (f.beds.emergency || 0)
                    : '') ||
                prev.total_beds
            ),
            emergency_contact: f.emergency_contact || prev.emergency_contact,
            address:           f.address           || prev.address,
            description:       f.description       || prev.description,
        }));

        // ── Beds — Gemini returns object {icu, general, private, emergency} ─
        if (f.beds && typeof f.beds === 'object' && !Array.isArray(f.beds)) {
            setBeds([
                { type: 'ICU',       available: f.beds.icu       || 0, total: f.beds.icu       || 0, price: 0 },
                { type: 'General',   available: f.beds.general   || 0, total: f.beds.general   || 0, price: 0 },
                { type: 'Private',   available: f.beds.private   || 0, total: f.beds.private   || 0, price: 0 },
                { type: 'Emergency', available: f.beds.emergency || 0, total: f.beds.emergency || 0, price: 0 },
            ]);
        } else if (Array.isArray(f.beds) && f.beds.length) {
            // Legacy array shape fallback
            setBeds(prev => {
                const map = {};
                prev.forEach(b => { map[b.type.toLowerCase()] = { ...b }; });
                f.beds.forEach(b => {
                    const key = (b.type || '').toLowerCase();
                    if (map[key]) {
                        if (b.total)          map[key].total     = b.total;
                        if (b.available != null) map[key].available = b.available;
                    } else if (b.type) {
                        map[key] = { type: b.type, available: b.available || 0, total: b.total || 0, price: 0 };
                    }
                });
                return Object.values(map);
            });
        }

        // ── Doctors ────────────────────────────────────────────────────────
        if (f.doctors?.length) {
            setDoctors(f.doctors.map(d => ({
                name:           d.name           || '',
                specialty:      d.specialization || d.specialty || 'General Physician',
                start_time:     d.start_time     || '09:00',
                end_time:       d.end_time       || '17:00',
                available_date: new Date().toISOString().split('T')[0],
                available:      d.available !== false,
            })));
        }

        // ── OPD timings ────────────────────────────────────────────────────
        if (f.timings?.open || f.timings?.close) {
            setOpd(prev => ({
                ...prev,
                start_time: f.timings.open  ? f.timings.open.replace(/\s?(AM|PM)/i, '').trim()  : prev.start_time,
                end_time:   f.timings.close ? f.timings.close.replace(/\s?(AM|PM)/i, '').trim() : prev.end_time,
            }));
        }

        // FIX: Only mark scan as done when real data came back.
        // Previously setScanDone(true) was called unconditionally so the
        // "Fields auto-filled!" banner showed even when f was all empty strings.
        const hasRealData =
            f.hospital_name || f.phone || f.email || f.address ||
            f.city || f.registration_no;

        if (hasRealData) {
            setScanDone(true);
        }
    };

    const handleClearAll = () => {
        setProfile(EMPTY_PROFILE);
        setBeds(EMPTY_BEDS);
        setDoctors([]);
        setOpd(EMPTY_OPD);
        setCustomFields([]);
        setScanDone(false);
        setSaveMsg('');
    };

    // ── Bot config save ──────────────────────────────────────────────────────
    const handleSaveConfig = async () => {
        setConfigSaving(true);
        setConfigMsg('');
        try {
            await axios.post(`${API}/agents/${agentId}/config`, botConfig, {
                headers: { Authorization: `Bearer ${token()}` },
            });
            setConfigMsg('✅ Bot configuration saved! Changes take effect immediately.');
        } catch (e) {
            setConfigMsg('❌ Failed: ' + (e.response?.data?.error || e.message));
        } finally {
            setConfigSaving(false);
        }
    };

    // ── Hospital data save ───────────────────────────────────────────────────
    const handleSave = async () => {
        setSaving(true);
        setSaveMsg('');
        try {
            await axios.post(
                `${API}/data/save-business-data`,
                { beds, doctors, opd, customFields, profile },
                { headers: { Authorization: `Bearer ${token()}` } }
            );
            setSaveMsg('✅ All data saved! Voice bot is now using updated data.');
            fetchBookings();
        } catch (e) {
            setSaveMsg('❌ Save failed: ' + (e.response?.data?.error || e.message));
        } finally {
            setSaving(false);
        }
    };

    // ── Doctors helpers ──────────────────────────────────────────────────────
    const addDoctor    = () => setDoctors(prev => [...prev, {
        name: '', specialty: 'General Physician',
        start_time: '09:00', end_time: '17:00',
        available_date: new Date().toISOString().split('T')[0],
        available: true,
    }]);
    const updateDoctor = (i, field, val) => {
        const d = [...doctors]; d[i] = { ...d[i], [field]: val }; setDoctors(d);
    };
    const removeDoctor = (i) => setDoctors(doctors.filter((_, idx) => idx !== i));

    // ── Beds helpers ─────────────────────────────────────────────────────────
    const addBed    = () => setBeds(prev => [...prev, { type: '', available: 0, total: 0, price: 0 }]);
    const updateBed = (i, field, val) => {
        const b = [...beds]; b[i] = { ...b[i], [field]: field === 'type' ? val : Number(val) }; setBeds(b);
    };
    const removeBed = (i) => setBeds(beds.filter((_, idx) => idx !== i));

    // ── Custom fields helpers ────────────────────────────────────────────────
    const addField    = () => setCustomFields(prev => [...prev, { label: '', value: '' }]);
    const updateField = (i, k, v) => { const f = [...customFields]; f[i][k] = v; setCustomFields(f); };
    const removeField = (i) => setCustomFields(customFields.filter((_, idx) => idx !== i));

    // ── Input class helper — green when scan filled it, blue focus otherwise ─
    const af = (val) =>
        val && scanDone
            ? 'border-green-300 bg-green-50 focus:ring-green-300'
            : 'border-gray-200 focus:ring-blue-400';

    // ─────────────────────────────────────────────────────────────────────────
    // Render
    // ─────────────────────────────────────────────────────────────────────────

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Top bar */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">🏥 Hospital Dashboard</h1>
                        <p className="text-xs text-gray-400">All changes sync to voice bot in real-time</p>
                    </div>
                    <div className="flex gap-3 items-center">
                        <button onClick={fetchAll} title="Load saved data" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
                            <RefreshCw size={18} />
                        </button>
                        <button
                            onClick={() => navigate('/domain-select')}
                            className="text-blue-500 text-sm font-semibold hover:underline"
                        >
                            Change Domain
                        </button>
                        <button
                            onClick={() => { localStorage.clear(); navigate('/auth'); }}
                            className="text-red-500 text-sm font-bold hover:underline"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8">

                {/* Tab bar */}
                <div className="flex gap-2 mb-8 border-b border-gray-200">
                    {[
                        { id: 'data',   label: '🏥 Hospital Data' },
                        { id: 'config', label: '🤖 Bot Config & Rules' },
                    ].map(t => (
                        <button
                            key={t.id}
                            onClick={() => setActiveTab(t.id)}
                            className={`px-5 py-2.5 text-sm font-semibold rounded-t-lg transition ${
                                activeTab === t.id
                                    ? 'bg-white border border-b-white border-gray-200 text-blue-600 -mb-px'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* ── BOT CONFIG TAB ─────────────────────────────────────── */}
                {activeTab === 'config' && (
                    <div className="space-y-6">
                        <Section title="🤖 Custom System Prompt">
                            <p className="text-xs text-gray-400 mb-3">
                                Override the default bot behaviour. Leave blank to use the default healthcare assistant prompt.
                            </p>
                            <textarea
                                value={botConfig.system_prompt}
                                onChange={e => setBotConfig({ ...botConfig, system_prompt: e.target.value })}
                                rows={5}
                                placeholder="e.g. You are a professional receptionist for City Hospital. Always greet warmly and confirm patient details before booking."
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                        </Section>

                        <Section title="📋 Business Rules">
                            <p className="text-xs text-gray-400 mb-3">Rules the bot must always follow. One rule per line.</p>
                            <textarea
                                value={botConfig.business_rules}
                                onChange={e => setBotConfig({ ...botConfig, business_rules: e.target.value })}
                                rows={4}
                                placeholder={"- Only book appointments for doctors listed in our system\n- Always ask for patient name and phone number\n- Do not discuss competitor hospitals"}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                        </Section>

                        <Section title="👋 Custom Greeting">
                            <p className="text-xs text-gray-400 mb-3">
                                Use <code className="bg-gray-100 px-1 rounded">{'{hospital}'}</code> as placeholder for the hospital name.
                            </p>
                            <input
                                value={botConfig.greeting}
                                onChange={e => setBotConfig({ ...botConfig, greeting: e.target.value })}
                                placeholder="Welcome to {hospital}! How can I assist you today?"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                        </Section>

                        <Section title="🎙️ Voice Personalization">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {[
                                    { label: 'Voice Gender', key: 'voice_gender', opts: ['female', 'male'] },
                                    { label: 'Tone',         key: 'tone',         opts: ['friendly', 'professional', 'empathetic'] },
                                ].map(({ label, key, opts }) => (
                                    <div key={key}>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">{label}</label>
                                        <select
                                            value={botConfig[key]}
                                            onChange={e => setBotConfig({ ...botConfig, [key]: e.target.value })}
                                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                        >
                                            {opts.map(o => (
                                                <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
                                            ))}
                                        </select>
                                    </div>
                                ))}
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Default Language</label>
                                    <select
                                        value={botConfig.language}
                                        onChange={e => setBotConfig({ ...botConfig, language: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    >
                                        {['English', 'Hindi', 'Hinglish', 'Marathi', 'Tamil', 'Telugu', 'Bengali', 'Gujarati', 'Kannada', 'Malayalam', 'Punjabi'].map(l => (
                                            <option key={l}>{l}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </Section>

                        <Section title="📚 Knowledge Base">
                            <KnowledgePanel agentId={agentId} />
                        </Section>

                        <div className="flex items-center gap-4">
                            <button
                                onClick={handleSaveConfig}
                                disabled={configSaving}
                                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 disabled:opacity-60 shadow transition"
                            >
                                <Save size={16} />
                                {configSaving ? 'Saving…' : 'Save Bot Config'}
                            </button>
                            {configMsg && <p className="text-sm font-medium text-gray-600">{configMsg}</p>}
                        </div>
                    </div>
                )}

                {/* ── HOSPITAL DATA TAB ──────────────────────────────────── */}
                {activeTab === 'data' && (
                    <>
                        {/* Scan panel */}
                        <KnowledgeScanPanel onScanComplete={handleScanComplete} scanDone={scanDone} />

                        {/* Clear all */}
                        <div className="flex justify-end mb-4">
                            <button
                                onClick={handleClearAll}
                                className="flex items-center gap-1.5 text-sm text-red-500 border border-red-200 hover:bg-red-50 px-4 py-1.5 rounded-lg transition font-medium"
                            >
                                <X size={14} /> Clear All Fields
                            </button>
                        </div>

                        {/* ── Hospital Profile ───────────────────────────── */}
                        <Section title={
                            <span className="flex items-center gap-2">
                                🏥 Hospital Profile
                                {scanDone && (
                                    <span className="text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                                        <CheckCircle size={10} /> Auto-filled
                                    </span>
                                )}
                            </span>
                        }>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {[
                                    { key: 'hospital_name',    label: 'Hospital Name',    placeholder: 'City General Hospital' },
                                    { key: 'city',             label: 'City',             placeholder: 'e.g. Pune, Mumbai' },
                                    { key: 'phone',            label: 'Phone',            placeholder: '+91 98765 43210' },
                                    { key: 'email',            label: 'Email',            placeholder: 'info@hospital.com' },
                                    { key: 'website',          label: 'Website',          placeholder: 'https://hospital.com' },
                                    { key: 'registration_no',  label: 'Registration No.', placeholder: 'MH-2024-001' },
                                    { key: 'established_year', label: 'Established Year', placeholder: '1995' },
                                    { key: 'total_beds',       label: 'Total Beds',       placeholder: '200' },
                                    { key: 'emergency_contact',label: 'Emergency Contact',placeholder: '108' },
                                ].map(({ key, label, placeholder }) => (
                                    <div key={key}>
                                        <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                                            {label}
                                        </label>
                                        <input
                                            type="text"
                                            value={profile[key]}
                                            placeholder={placeholder}
                                            onChange={e => setProfile({ ...profile, [key]: e.target.value })}
                                            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-all ${af(profile[key])}`}
                                        />
                                    </div>
                                ))}

                                <div className="sm:col-span-2 lg:col-span-3">
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Address</label>
                                    <input
                                        type="text"
                                        value={profile.address}
                                        placeholder="123 Medical Lane, Mumbai, Maharashtra"
                                        onChange={e => setProfile({ ...profile, address: e.target.value })}
                                        className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-all ${af(profile.address)}`}
                                    />
                                </div>

                                <div className="sm:col-span-2 lg:col-span-3">
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">About / Description</label>
                                    <textarea
                                        value={profile.description}
                                        rows={3}
                                        placeholder="Brief description of your hospital, specialties, and services…"
                                        onChange={e => setProfile({ ...profile, description: e.target.value })}
                                        className={`w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 transition-all ${af(profile.description)}`}
                                    />
                                </div>
                            </div>
                        </Section>

                        {/* ── Bed Availability ───────────────────────────── */}
                        <Section
                            title="🛏️ Bed Availability"
                            action={
                                <button
                                    onClick={addBed}
                                    className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-blue-700"
                                >
                                    <Plus size={14} /> Add Bed Type
                                </button>
                            }
                        >
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-left text-xs text-gray-400 uppercase border-b">
                                            <th className="pb-2 pr-4">Bed Type</th>
                                            <th className="pb-2 pr-4">Available</th>
                                            <th className="pb-2 pr-4">Total Capacity</th>
                                            <th className="pb-2 pr-4">Price / Night (₹)</th>
                                            <th className="pb-2"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {beds.map((bed, i) => (
                                            <tr key={i} className={`border-b ${scanDone && bed.total ? 'bg-green-50' : 'border-gray-50'}`}>
                                                <td className="py-2 pr-4">
                                                    <input
                                                        value={bed.type}
                                                        onChange={e => updateBed(i, 'type', e.target.value)}
                                                        className="border border-gray-200 rounded px-2 py-1 w-28 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                                    />
                                                </td>
                                                <td className="py-2 pr-4">
                                                    <input
                                                        type="number" min="0"
                                                        value={bed.available}
                                                        onChange={e => updateBed(i, 'available', e.target.value)}
                                                        className="border border-gray-200 rounded px-2 py-1 w-20 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                                    />
                                                </td>
                                                <td className="py-2 pr-4">
                                                    <input
                                                        type="number" min="0"
                                                        value={bed.total}
                                                        onChange={e => updateBed(i, 'total', e.target.value)}
                                                        className="border border-gray-200 rounded px-2 py-1 w-20 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                                    />
                                                </td>
                                                <td className="py-2 pr-4">
                                                    <input
                                                        type="number" min="0"
                                                        value={bed.price || 0}
                                                        onChange={e => updateBed(i, 'price', e.target.value)}
                                                        className="border border-gray-200 rounded px-2 py-1 w-24 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                                    />
                                                </td>
                                                <td className="py-2">
                                                    <button onClick={() => removeBed(i)} className="text-red-400 hover:text-red-600">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </Section>

                        {/* ── OPD & Status ───────────────────────────────── */}
                        <Section title="🏨 OPD & Hospital Status">
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Status</label>
                                    <select
                                        value={opd.status}
                                        onChange={e => setOpd({ ...opd, status: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    >
                                        <option>Open</option>
                                        <option>Closed</option>
                                        <option>Emergency Only</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Opens At</label>
                                    <select
                                        value={opd.start_time}
                                        onChange={e => setOpd({ ...opd, start_time: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    >
                                        {HOURS.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Closes At</label>
                                    <select
                                        value={opd.end_time}
                                        onChange={e => setOpd({ ...opd, end_time: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    >
                                        {HOURS.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Date</label>
                                    <input
                                        type="date"
                                        value={opd.date}
                                        onChange={e => setOpd({ ...opd, date: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Queue Size</label>
                                    <input
                                        type="number" min="0"
                                        value={opd.current_queue}
                                        onChange={e => setOpd({ ...opd, current_queue: Number(e.target.value) })}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>
                            </div>
                        </Section>

                        {/* ── Doctor Management ──────────────────────────── */}
                        <Section
                            title={
                                <span className="flex items-center gap-2">
                                    👨‍⚕️ Doctor Management
                                    {scanDone && doctors.length > 0 && (
                                        <span className="text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                                            <CheckCircle size={10} /> Auto-filled
                                        </span>
                                    )}
                                </span>
                            }
                            action={
                                <button
                                    onClick={addDoctor}
                                    className="flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-700"
                                >
                                    <Plus size={14} /> Add Doctor
                                </button>
                            }
                        >
                            {doctors.length === 0 && (
                                <p className="text-gray-400 text-sm italic">
                                    No doctors added yet. Scan a document or add manually.
                                </p>
                            )}
                            <div className="space-y-3">
                                {doctors.map((doc, i) => (
                                    <div
                                        key={i}
                                        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 items-end bg-gray-50 p-4 rounded-xl border border-gray-100"
                                    >
                                        <div className="lg:col-span-2">
                                            <label className="block text-xs text-gray-400 mb-1">Doctor Name</label>
                                            <input
                                                value={doc.name}
                                                placeholder="Dr. Sharma"
                                                onChange={e => updateDoctor(i, 'name', e.target.value)}
                                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1">Specialty</label>
                                            <select
                                                value={doc.specialty}
                                                onChange={e => updateDoctor(i, 'specialty', e.target.value)}
                                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            >
                                                {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1">Start Time</label>
                                            <select
                                                value={doc.start_time || '09:00'}
                                                onChange={e => updateDoctor(i, 'start_time', e.target.value)}
                                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            >
                                                {HOURS.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1">End Time</label>
                                            <select
                                                value={doc.end_time || '17:00'}
                                                onChange={e => updateDoctor(i, 'end_time', e.target.value)}
                                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            >
                                                {HOURS.map(h => <option key={h.value} value={h.value}>{h.label}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-gray-400 mb-1">Available Date</label>
                                            <input
                                                type="date"
                                                value={doc.available_date || new Date().toISOString().split('T')[0]}
                                                onChange={e => updateDoctor(i, 'available_date', e.target.value)}
                                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div className="flex items-end gap-2">
                                            <div className="flex-1">
                                                <label className="block text-xs text-gray-400 mb-1">Available</label>
                                                <select
                                                    value={doc.available ? 'true' : 'false'}
                                                    onChange={e => updateDoctor(i, 'available', e.target.value === 'true')}
                                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                >
                                                    <option value="true">Yes</option>
                                                    <option value="false">No</option>
                                                </select>
                                            </div>
                                            <button onClick={() => removeDoctor(i)} className="text-red-400 hover:text-red-600 pb-2">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Section>

                        {/* ── Custom Dynamic Fields ──────────────────────── */}
                        <Section
                            title="⚙️ Custom Dynamic Fields"
                            action={
                                <button
                                    onClick={addField}
                                    className="flex items-center gap-1 bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-purple-700"
                                >
                                    <Plus size={14} /> Add Field
                                </button>
                            }
                        >
                            <p className="text-xs text-gray-400 mb-4">Add any extra info the voice bot should know.</p>
                            {customFields.length === 0 && (
                                <p className="text-gray-400 text-sm italic">No custom fields added.</p>
                            )}
                            <div className="space-y-3">
                                {customFields.map((f, i) => (
                                    <div key={i} className="flex gap-3 items-center">
                                        <input
                                            value={f.label}
                                            placeholder="Field name"
                                            onChange={e => updateField(i, 'label', e.target.value)}
                                            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                                        />
                                        <input
                                            value={f.value}
                                            placeholder="Value"
                                            onChange={e => updateField(i, 'value', e.target.value)}
                                            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                                        />
                                        <button onClick={() => removeField(i)} className="text-red-400 hover:text-red-600">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </Section>

                        {/* ── Live Bookings ──────────────────────────────── */}
                        <Section
                            title="📋 Live Bookings & Reservations"
                            action={
                                <button
                                    onClick={fetchBookings}
                                    className="flex items-center gap-1 text-blue-500 text-sm font-semibold hover:underline"
                                >
                                    <RefreshCw size={14} /> Refresh
                                </button>
                            }
                        >
                            {bookings.length === 0 ? (
                                <p className="text-gray-400 text-sm italic">No bookings yet.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-left text-xs text-gray-400 uppercase border-b">
                                                <th className="pb-2 pr-4">Patient</th>
                                                <th className="pb-2 pr-4">Type</th>
                                                <th className="pb-2 pr-4">Detail</th>
                                                <th className="pb-2 pr-4">Time</th>
                                                <th className="pb-2">Booked At</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bookings.map((b, i) => (
                                                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                                                    <td className="py-2 pr-4 font-medium">{b.patient_name}</td>
                                                    <td className="py-2 pr-4">
                                                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                                            b.booking_type === 'Bed'
                                                                ? 'bg-blue-100 text-blue-700'
                                                                : 'bg-green-100 text-green-700'
                                                        }`}>
                                                            {b.booking_type}
                                                        </span>
                                                    </td>
                                                    <td className="py-2 pr-4 text-gray-600">{b.resource_detail}</td>
                                                    <td className="py-2 pr-4 text-gray-600">{b.time}</td>
                                                    <td className="py-2 text-gray-400 text-xs">
                                                        {b.created_at ? new Date(b.created_at).toLocaleString() : '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </Section>

                        {/* ── Sticky save bar ────────────────────────────── */}
                        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-4 flex items-center justify-between">
                            {saveMsg && <p className="text-sm font-medium text-gray-600">{saveMsg}</p>}
                            <div className="ml-auto">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-xl font-bold text-base hover:bg-blue-700 disabled:opacity-60 shadow-lg transition"
                                >
                                    <Save size={18} />
                                    {saving ? 'Generating' : 'Generate Voice Agent'}
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};