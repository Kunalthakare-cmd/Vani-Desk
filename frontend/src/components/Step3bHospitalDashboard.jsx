import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

export const Step3bHospitalDashboard = ({ data, onComplete }) => {
    const [hospitalData, setHospitalData] = useState({
        beds: [
            { type: 'ICU', available: 0, total: 0 },
            { type: 'General', available: 0, total: 0 },
            { type: 'Emergency', available: 0, total: 0 }
        ],
        doctors: [],
        opd: { status: 'Closed', timings: '', current_queue: 0 },
        customFields: []
    });
    
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const fetchInitial = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/data/get-business-data');
                if (res.data && res.data.data && res.data.data.beds) {
                    setHospitalData(res.data.data);
                }
            } catch (err) {}
        };
        fetchInitial();
    }, []);

    const handleUpdate = async () => {
        try {
            await axios.post('http://localhost:5000/api/data/save-business-data', hospitalData, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            alert('Live data saved to MongoDB! Real-time voice sync activated.');
            setSaved(true);
        } catch (err) {
            alert('Failed to update: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleBedChange = (index, field, value) => {
        const newBeds = [...hospitalData.beds];
        newBeds[index][field] = parseInt(value, 10);
        setHospitalData({ ...hospitalData, beds: newBeds });
        setSaved(false);
    };

    const handleOpdChange = (field, value) => {
        setHospitalData({ ...hospitalData, opd: { ...hospitalData.opd, [field]: value }});
        setSaved(false);
    };

    const addDoctor = () => {
        setHospitalData(prev => ({
            ...prev,
            doctors: [...(prev.doctors || []), { name: '', specialty: '', time_slots: '10:00 AM - 2:00 PM', available: true }]
        }));
        setSaved(false);
    };

    const handleDoctorChange = (index, field, value) => {
        const newDoc = [...hospitalData.doctors];
        newDoc[index][field] = value;
        setHospitalData({ ...hospitalData, doctors: newDoc });
        setSaved(false);
    };

    const removeDoctor = (index) => {
        const newDoc = [...hospitalData.doctors];
        newDoc.splice(index, 1);
        setHospitalData({ ...hospitalData, doctors: newDoc });
        setSaved(false);
    };

    const addCustomField = () => {
        setHospitalData(prev => ({
            ...prev,
            customFields: [...(prev.customFields || []), { label: '', value: '' }]
        }));
        setSaved(false);
    };

    const handleCustomFieldChange = (index, field, value) => {
        const newFields = [...hospitalData.customFields];
        newFields[index][field] = value;
        setHospitalData({ ...hospitalData, customFields: newFields });
        setSaved(false);
    };

    const removeCustomField = (index) => {
        const newFields = [...hospitalData.customFields];
        newFields.splice(index, 1);
        setHospitalData({ ...hospitalData, customFields: newFields });
        setSaved(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                    <h2 className="text-3xl font-bold text-gray-900 mb-6">Hospital Configuration Dashboard</h2>
                    <p className="text-lg text-gray-600 mb-8">Set up your real-time capacities for the voice bot to fetch dynamically.</p>
                </motion.div>

                <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                    <h3 className="text-2xl font-semibold mb-4 text-primary-600">Bed Availability</h3>
                    {hospitalData.beds.map((bed, idx) => (
                        <div key={idx} className="flex gap-4 items-end mb-4">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700">{bed.type} Type</label>
                                <input type="text" value={bed.type} readOnly className="mt-1 w-full bg-gray-100 p-2 rounded" />
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700">Available</label>
                                <input type="number" value={bed.available || 0} onChange={(e) => handleBedChange(idx, 'available', e.target.value)} className="mt-1 w-full border p-2 rounded" />
                            </div>
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-gray-700">Total Capacity</label>
                                <input type="number" value={bed.total || 0} onChange={(e) => handleBedChange(idx, 'total', e.target.value)} className="mt-1 w-full border p-2 rounded" />
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                    <h3 className="text-2xl font-semibold mb-4 text-primary-600">OPD Status</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status</label>
                            <select value={hospitalData.opd.status} onChange={(e) => handleOpdChange('status', e.target.value)} className="w-full border p-2 rounded">
                                <option>Open</option>
                                <option>Closed</option>
                                <option>Emergency Only</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Timings</label>
                            <input type="text" value={hospitalData.opd.timings} onChange={(e) => handleOpdChange('timings', e.target.value)} className="w-full border p-2 rounded" placeholder="e.g. 9:00 AM - 5:00 PM" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-2xl font-semibold text-primary-600">Doctor Management</h3>
                        <button onClick={addDoctor} className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-600 transition shadow">
                            + Add Doctor
                        </button>
                    </div>
                    <div className="space-y-4">
                        {(hospitalData.doctors || []).map((doctor, index) => (
                            <div key={index} className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 rounded border">
                                <div className="flex-1 min-w-[150px]">
                                    <input type="text" placeholder="Dr. Name" value={doctor.name} onChange={(e) => handleDoctorChange(index, 'name', e.target.value)} className="w-full border p-2 rounded" />
                                </div>
                                <div className="flex-1 min-w-[150px]">
                                    <input type="text" placeholder="Specialization" value={doctor.specialty} onChange={(e) => handleDoctorChange(index, 'specialty', e.target.value)} className="w-full border p-2 rounded" />
                                </div>
                                <div className="flex-1 min-w-[120px]">
                                    <input type="text" placeholder="Time Slots" value={doctor.time_slots} onChange={(e) => handleDoctorChange(index, 'time_slots', e.target.value)} className="w-full border p-2 rounded" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <label className="text-sm">Available:</label>
                                    <select value={doctor.available ? "true" : "false"} onChange={(e) => handleDoctorChange(index, 'available', e.target.value === "true")} className="border p-2 rounded">
                                        <option value="true">Yes</option>
                                        <option value="false">No</option>
                                    </select>
                                </div>
                                <button onClick={() => removeDoctor(index)} className="text-red-500 font-bold px-2 py-1">X</button>
                            </div>
                        ))}
                        {(!hospitalData.doctors || hospitalData.doctors.length === 0) && <p className="text-gray-500 italic">No doctors added.</p>}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-2xl font-semibold text-primary-600">Custom Dynamic Fields</h3>
                        <button onClick={addCustomField} className="bg-purple-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-purple-600 transition shadow">
                            + Add Custom Field
                        </button>
                    </div>
                    <div className="space-y-4">
                        {(hospitalData.customFields || []).map((field, index) => (
                            <div key={index} className="flex gap-4 items-center">
                                <input type="text" placeholder="Field Label (e.g. Vaccinations)" value={field.label} onChange={(e) => handleCustomFieldChange(index, 'label', e.target.value)} className="flex-1 border p-2 rounded bg-gray-50" />
                                <input type="text" placeholder="Value (e.g. In Stock)" value={field.value} onChange={(e) => handleCustomFieldChange(index, 'value', e.target.value)} className="flex-1 border p-2 rounded" />
                                <button onClick={() => removeCustomField(index)} className="text-red-500 font-bold px-2 py-1">X</button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                    <h3 className="text-2xl font-semibold mb-4 text-primary-600">Live Patient Bookings</h3>
                    {hospitalData.bookings && hospitalData.bookings.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Detail</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time Slot</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {hospitalData.bookings.map((booking, idx) => (
                                        <tr key={idx}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{booking.patient_name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.booking_type}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.resource_detail}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{booking.time}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-gray-500 italic">No bookings found yet.</p>
                    )}
                </div>

                <div className="flex justify-between items-center bg-white p-6 rounded-lg shadow-md">
                    <button onClick={handleUpdate} className="bg-blue-600 text-white font-bold py-3 px-6 rounded hover:bg-blue-700 transition">
                        Save Business Data
                    </button>
                    {saved && (
                        <button onClick={onComplete} className="bg-green-600 text-white font-bold py-3 px-6 rounded hover:bg-green-700 transition shadow-lg">
                            Create My Agent
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
