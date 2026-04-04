import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Globe, Trash2, Plus, Save, RefreshCw } from 'lucide-react';

// 24-hour time options for dropdowns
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

// ─── Section wrapper ────────────────────────────────────────────────────────
const Section = ({ title, children, action }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex justify-between items-center mb-5">
            <h2 className="text-xl font-bold text-gray-800">{title}</h2>
            {action}
        </div>
        {children}
    </div>
);

// ─── Knowledge upload tab ────────────────────────────────────────────────────
const KnowledgePanel = ({ agentId }) => {
    const [tab, setTab] = useState('document');
    const [url, setUrl] = useState('');
    const [desc, setDesc] = useState('');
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
        { id: 'document', label: '📄 Document', hint: 'PDF, DOCX, TXT' },
        { id: 'faq', label: '❓ FAQ CSV', hint: 'Q&A pairs' },
        { id: 'url', label: '🌐 Website URL', hint: 'Scrape content' },
        { id: 'description', label: '✏️ Description', hint: 'Manual text' },
    ];

    return (
        <div>
            <div className="flex gap-2 flex-wrap mb-4">
                {tabs.map((t) => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === t.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                        {t.label}
                    </button>
                ))}
            </div>

            {(tab === 'document' || tab === 'faq') && (
                <div className="border-2 border-dashed border-blue-200 rounded-xl p-8 text-center bg-blue-50 cursor-pointer hover:border-blue-400 transition"
                    onClick={() => fileRef.current?.click()}>
                    <Upload className="mx-auto text-blue-400 mb-3" size={36} />
                    <p className="font-semibold text-gray-700">Click to upload {tab === 'faq' ? 'FAQ CSV' : 'document'}</p>
                    <p className="text-xs text-gray-400 mt-1">{tab === 'faq' ? 'CSV format: Question, Answer' : 'PDF, DOCX, TXT — max 10MB'}</p>
                    <input ref={fileRef} type="file" className="hidden"
                        accept={tab === 'faq' ? '.csv' : '.pdf,.docx,.txt'}
                        onChange={handleFile} />
                </div>
            )}

            {tab === 'url' && (
                <div className="flex gap-3">
                    <input type="url" value={url} onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://yourhospital.com"
                        className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                    <button onClick={handleUrl} className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
                        Scrape
                    </button>
                </div>
            )}

            {tab === 'description' && (
                <div>
                    <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={5}
                        placeholder="Describe your hospital — services, policies, specialties, timings…"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400" />
                    <button onClick={handleDesc} className="mt-2 bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700">
                        Save Description
                    </button>
                </div>
            )}

            {status && <p className="mt-3 text-sm font-medium text-gray-600">{status}</p>}
        </div>
    );
};

// ─── Main Dashboard ──────────────────────────────────────────────────────────
export const DashboardPage = () => {
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState('');

    const [profile, setProfile] = useState({
        hospital_name: '', address: '', phone: '', email: '',
        website: '', registration_no: '', established_year: '',
        total_beds: '', emergency_contact: '', description: '',
<<<<<<< HEAD
=======
        city: localStorage.getItem('userCity') || '',
>>>>>>> ba90f48 (Hospital Bot 100% done)
    });

    const [beds, setBeds] = useState([
        { type: 'ICU', available: 0, total: 0, price: 0 },
        { type: 'General', available: 0, total: 0, price: 0 },
        { type: 'Private', available: 0, total: 0, price: 0 },
        { type: 'Emergency', available: 0, total: 0, price: 0 },
    ]);

    const [doctors, setDoctors] = useState([]);
    const [opd, setOpd] = useState({ status: 'Open', start_time: '09:00', end_time: '17:00', current_queue: 0, date: new Date().toISOString().split('T')[0] });
    const [customFields, setCustomFields] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [agentId] = useState('test'); // healthcare bot always uses 'test'

    // ── Auth guard ──────────────────────────────────────────────────────────
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        const domain = localStorage.getItem('selectedDomain');
        if (!user || user.role !== 'business') { navigate('/auth'); return; }
        if (domain !== 'healthcare') { navigate('/domain-select'); return; }
        fetchAll();
    }, [navigate]);

    const fetchAll = async () => {
        try {
            const res = await axios.get(`${API}/data/get-business-data`);
            const d = res.data?.data || {};
            if (d.beds?.length) setBeds(d.beds);
            if (d.doctors?.length) setDoctors(d.doctors);
            if (d.opd) setOpd({ start_time: '09:00', end_time: '17:00', date: new Date().toISOString().split('T')[0], ...d.opd });
            if (d.customFields?.length) setCustomFields(d.customFields);
            if (d.bookings?.length) setBookings(d.bookings);
            if (d.profile) setProfile((p) => ({ ...p, ...d.profile }));
        } catch (_) {}
    };

    // ── Save all to MongoDB ─────────────────────────────────────────────────
    const handleSave = async () => {
        setSaving(true); setSaveMsg('');
        try {
            await axios.post(`${API}/data/save-business-data`,
                { beds, doctors, opd, customFields, profile },
                { headers: { Authorization: `Bearer ${token()}` } }
            );
            setSaveMsg('✅ All data saved! Voice bot is now using real-time data.');
            fetchAll(); // refresh bookings
        } catch (e) {
            setSaveMsg('❌ Save failed: ' + (e.response?.data?.error || e.message));
        } finally {
            setSaving(false);
        }
    };

    // ── Doctor helpers ──────────────────────────────────────────────────────
    const addDoctor = () => setDoctors((prev) => [...prev, {
        name: '', specialty: 'General Physician',
        start_time: '09:00', end_time: '17:00',
        available_date: new Date().toISOString().split('T')[0],
        available: true,
    }]);

    const updateDoctor = (i, field, val) => {
        const d = [...doctors]; d[i] = { ...d[i], [field]: val }; setDoctors(d);
    };
    const removeDoctor = (i) => setDoctors(doctors.filter((_, idx) => idx !== i));

    // ── Bed helpers ─────────────────────────────────────────────────────────
    const updateBed = (i, field, val) => {
        const b = [...beds]; b[i] = { ...b[i], [field]: field === 'type' ? val : Number(val) }; setBeds(b);
    };
    const addBed = () => setBeds((prev) => [...prev, { type: '', available: 0, total: 0, price: 0 }]);
    const removeBed = (i) => setBeds(beds.filter((_, idx) => idx !== i));

    // ── Custom field helpers ────────────────────────────────────────────────
    const addField = () => setCustomFields((prev) => [...prev, { label: '', value: '' }]);
    const updateField = (i, k, v) => { const f = [...customFields]; f[i][k] = v; setCustomFields(f); };
    const removeField = (i) => setCustomFields(customFields.filter((_, idx) => idx !== i));

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top nav */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">🏥 Hospital Dashboard</h1>
                        <p className="text-xs text-gray-400">All changes sync to voice bot in real-time</p>
                    </div>
                    <div className="flex gap-3 items-center">
                        <button onClick={fetchAll} title="Refresh" className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
                            <RefreshCw size={18} />
                        </button>
                        <button onClick={() => navigate('/domain-select')} className="text-blue-500 text-sm font-semibold hover:underline">
                            Change Domain
                        </button>
                        <button onClick={() => { localStorage.clear(); navigate('/auth'); }} className="text-red-500 text-sm font-bold hover:underline">
                            Logout
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8">

                {/* ── Hospital Profile ─────────────────────────────────────── */}
                <Section title="🏥 Hospital Profile">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { key: 'hospital_name', label: 'Hospital Name', placeholder: 'City General Hospital' },
<<<<<<< HEAD
=======
                            { key: 'city', label: 'City', placeholder: 'e.g. Pune, Mumbai' },
>>>>>>> ba90f48 (Hospital Bot 100% done)
                            { key: 'phone', label: 'Phone', placeholder: '+91 98765 43210' },
                            { key: 'email', label: 'Email', placeholder: 'info@hospital.com' },
                            { key: 'website', label: 'Website', placeholder: 'https://hospital.com' },
                            { key: 'registration_no', label: 'Registration No.', placeholder: 'MH-2024-001' },
                            { key: 'established_year', label: 'Established Year', placeholder: '1995' },
                            { key: 'total_beds', label: 'Total Beds', placeholder: '200' },
                            { key: 'emergency_contact', label: 'Emergency Contact', placeholder: '108' },
                        ].map(({ key, label, placeholder }) => (
                            <div key={key}>
                                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">{label}</label>
                                <input type="text" value={profile[key]} placeholder={placeholder}
                                    onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                            </div>
                        ))}
                        <div className="sm:col-span-2 lg:col-span-3">
                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Address</label>
                            <input type="text" value={profile.address} placeholder="123 Medical Lane, Mumbai, Maharashtra"
                                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-3">
                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">About / Description</label>
                            <textarea value={profile.description} rows={3} placeholder="Brief description of your hospital, specialties, and services…"
                                onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-400" />
                        </div>
                    </div>
                </Section>

                {/* ── Bed Availability ─────────────────────────────────────── */}
                <Section title="🛏️ Bed Availability"
                    action={<button onClick={addBed} className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-blue-700"><Plus size={14} /> Add Bed Type</button>}>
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
                                    <tr key={i} className="border-b border-gray-50">
                                        <td className="py-2 pr-4">
                                            <input value={bed.type} onChange={(e) => updateBed(i, 'type', e.target.value)}
                                                className="border border-gray-200 rounded px-2 py-1 w-28 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                        </td>
                                        <td className="py-2 pr-4">
                                            <input type="number" min="0" value={bed.available} onChange={(e) => updateBed(i, 'available', e.target.value)}
                                                className="border border-gray-200 rounded px-2 py-1 w-20 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                        </td>
                                        <td className="py-2 pr-4">
                                            <input type="number" min="0" value={bed.total} onChange={(e) => updateBed(i, 'total', e.target.value)}
                                                className="border border-gray-200 rounded px-2 py-1 w-20 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                        </td>
                                        <td className="py-2 pr-4">
                                            <input type="number" min="0" value={bed.price || 0} onChange={(e) => updateBed(i, 'price', e.target.value)}
                                                className="border border-gray-200 rounded px-2 py-1 w-24 focus:outline-none focus:ring-1 focus:ring-blue-400" />
                                        </td>
                                        <td className="py-2">
                                            <button onClick={() => removeBed(i)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Section>

                {/* ── OPD Status ───────────────────────────────────────────── */}
                <Section title="🏨 OPD & Hospital Status">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Status</label>
                            <select value={opd.status} onChange={(e) => setOpd({ ...opd, status: e.target.value })}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                <option>Open</option><option>Closed</option><option>Emergency Only</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Opens At</label>
                            <select value={opd.start_time} onChange={(e) => setOpd({ ...opd, start_time: e.target.value })}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                {HOURS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Closes At</label>
                            <select value={opd.end_time} onChange={(e) => setOpd({ ...opd, end_time: e.target.value })}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                {HOURS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Date</label>
                            <input type="date" value={opd.date} onChange={(e) => setOpd({ ...opd, date: e.target.value })}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Queue Size</label>
                            <input type="number" min="0" value={opd.current_queue} onChange={(e) => setOpd({ ...opd, current_queue: Number(e.target.value) })}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                        </div>
                    </div>
                </Section>

                {/* ── Doctor Management ────────────────────────────────────── */}
                <Section title="👨‍⚕️ Doctor Management"
                    action={<button onClick={addDoctor} className="flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-green-700"><Plus size={14} /> Add Doctor</button>}>
                    {doctors.length === 0 && <p className="text-gray-400 text-sm italic">No doctors added yet.</p>}
                    <div className="space-y-3">
                        {doctors.map((doc, i) => (
                            <div key={i} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 items-end bg-gray-50 p-4 rounded-xl border border-gray-100">
                                {/* Name */}
                                <div className="lg:col-span-2">
                                    <label className="block text-xs text-gray-400 mb-1">Doctor Name</label>
                                    <input value={doc.name} placeholder="Dr. Sharma"
                                        onChange={(e) => updateDoctor(i, 'name', e.target.value)}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                {/* Specialty */}
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Specialty</label>
                                    <select value={doc.specialty} onChange={(e) => updateDoctor(i, 'specialty', e.target.value)}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                        {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
                                    </select>
                                </div>
                                {/* Start time */}
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Start Time</label>
                                    <select value={doc.start_time || '09:00'} onChange={(e) => updateDoctor(i, 'start_time', e.target.value)}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                        {HOURS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
                                    </select>
                                </div>
                                {/* End time */}
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">End Time</label>
                                    <select value={doc.end_time || '17:00'} onChange={(e) => updateDoctor(i, 'end_time', e.target.value)}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                        {HOURS.map((h) => <option key={h.value} value={h.value}>{h.label}</option>)}
                                    </select>
                                </div>
                                {/* Date */}
                                <div>
                                    <label className="block text-xs text-gray-400 mb-1">Available Date</label>
                                    <input type="date" value={doc.available_date || new Date().toISOString().split('T')[0]}
                                        onChange={(e) => updateDoctor(i, 'available_date', e.target.value)}
                                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400" />
                                </div>
                                {/* Available + delete */}
                                <div className="flex items-end gap-2">
                                    <div className="flex-1">
                                        <label className="block text-xs text-gray-400 mb-1">Available</label>
                                        <select value={doc.available ? 'true' : 'false'} onChange={(e) => updateDoctor(i, 'available', e.target.value === 'true')}
                                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                                            <option value="true">Yes</option>
                                            <option value="false">No</option>
                                        </select>
                                    </div>
                                    <button onClick={() => removeDoctor(i)} className="text-red-400 hover:text-red-600 pb-2"><Trash2 size={18} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </Section>

                {/* ── Custom Dynamic Fields ────────────────────────────────── */}
                <Section title="⚙️ Custom Dynamic Fields"
                    action={<button onClick={addField} className="flex items-center gap-1 bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-purple-700"><Plus size={14} /> Add Field</button>}>
                    <p className="text-xs text-gray-400 mb-4">Add any extra info the voice bot should know — e.g. Vaccination Status, Parking, Cafeteria hours.</p>
                    {customFields.length === 0 && <p className="text-gray-400 text-sm italic">No custom fields added.</p>}
                    <div className="space-y-3">
                        {customFields.map((f, i) => (
                            <div key={i} className="flex gap-3 items-center">
                                <input value={f.label} placeholder="Field name (e.g. Vaccination)" onChange={(e) => updateField(i, 'label', e.target.value)}
                                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                                <input value={f.value} placeholder="Value (e.g. Available)" onChange={(e) => updateField(i, 'value', e.target.value)}
                                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400" />
                                <button onClick={() => removeField(i)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
                            </div>
                        ))}
                    </div>
                </Section>

                {/* ── Knowledge Base ───────────────────────────────────────── */}
                <Section title="📚 Knowledge Base">
                    <p className="text-xs text-gray-400 mb-4">Upload documents, FAQs, website content, or descriptions to train the voice bot.</p>
                    <KnowledgePanel agentId={agentId} />
                </Section>

                {/* ── Live Bookings ────────────────────────────────────────── */}
                <Section title="📋 Live Bookings & Reservations"
                    action={<button onClick={fetchAll} className="flex items-center gap-1 text-blue-500 text-sm font-semibold hover:underline"><RefreshCw size={14} /> Refresh</button>}>
                    {bookings.length === 0
                        ? <p className="text-gray-400 text-sm italic">No bookings yet. They appear here after patients book via the voice bot.</p>
                        : (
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
                                                <td className="py-2 pr-4"><span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${b.booking_type === 'Bed' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{b.booking_type}</span></td>
                                                <td className="py-2 pr-4 text-gray-600">{b.resource_detail}</td>
                                                <td className="py-2 pr-4 text-gray-600">{b.time}</td>
                                                <td className="py-2 text-gray-400 text-xs">{b.created_at ? new Date(b.created_at).toLocaleString() : '—'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                </Section>

                {/* ── Save Button ──────────────────────────────────────────── */}
                <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-4 flex items-center justify-between">
                    {saveMsg && <p className="text-sm font-medium text-gray-600">{saveMsg}</p>}
                    <div className="ml-auto">
                        <button onClick={handleSave} disabled={saving}
                            className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-xl font-bold text-base hover:bg-blue-700 disabled:opacity-60 shadow-lg transition">
                            <Save size={18} />
                            {saving ? 'Saving…' : 'Save All to Live Database'}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};
