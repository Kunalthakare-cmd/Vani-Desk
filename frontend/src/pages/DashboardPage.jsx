import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export const DashboardPage = () => {
    const navigate = useNavigate();
    const [data, setData] = useState({
        beds: [
            { type: 'ICU', available: 0, total: 0 },
            { type: 'General', available: 0, total: 0 },
            { type: 'Emergency', available: 0, total: 0 }
        ],
        doctors: [
            { name: '', specialty: '', available: false }
        ],
        opd: { status: 'Closed', timings: '', current_queue: 0 }
    });
    
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== 'business') {
            navigate('/auth');
            return;
        }

        const fetchData = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/data/get-business-data');
                if (res.data && res.data.data) {
                    setData(prev => ({
                        ...prev,
                        ...res.data.data
                    }));
                }
            } catch (err) {}
        };
        fetchData();
    }, [navigate]);

    const handleUpdate = async () => {
        try {
            await axios.post('http://localhost:5000/api/data/save-business-data', data, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            alert('Live data updated successfully! Voice bot will now use this real-time data.');
        } catch (err) {
            alert('Failed to update: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleBedChange = (index, field, value) => {
        const newBeds = [...data.beds];
        newBeds[index][field] = parseInt(value, 10);
        setData({ ...data, beds: newBeds });
    };

    const handleOpdChange = (field, value) => {
        setData({ ...data, opd: { ...data.opd, [field]: value }});
    };

    const addDoctor = () => {
        setData(prev => ({
            ...prev,
            doctors: [...(prev.doctors || []), { name: '', specialty: '', time_slots: '10:00 AM - 2:00 PM', available: true }]
        }));
    };

    const handleDoctorChange = (index, field, value) => {
        const newDoc = [...data.doctors];
        newDoc[index][field] = value;
        setData({ ...data, doctors: newDoc });
    };

    const removeDoctor = (index) => {
        const newDoc = [...data.doctors];
        newDoc.splice(index, 1);
        setData({ ...data, doctors: newDoc });
    };

    const addCustomField = () => {
        setData(prev => ({
            ...prev,
            customFields: [...(prev.customFields || []), { label: '', value: '' }]
        }));
    };

    const handleCustomFieldChange = (index, field, value) => {
        const newFields = [...data.customFields];
        newFields[index][field] = value;
        setData({ ...data, customFields: newFields });
    };

    const removeCustomField = (index) => {
        const newFields = [...data.customFields];
        newFields.splice(index, 1);
        setData({ ...data, customFields: newFields });
    };

    return (
        <div className="max-w-7xl mx-auto py-10 px-4">
            <div className="flex justify-between items-center mb-10">
                <h1 className="text-4xl font-bold text-gray-900">Hospital Business Dashboard</h1>
                <button onClick={() => { localStorage.clear(); navigate('/auth'); }} className="text-red-600 font-bold hover:underline">Logout</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Beds Management */}
                <div className="bg-white p-6 shadow rounded-lg border">
                    <h2 className="text-2xl font-semibold mb-4 text-primary">Bed Availability</h2>
                    {data.beds.map((bed, idx) => (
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

                {/* OPD & Generics Management */}
                <div className="bg-white p-6 shadow rounded-lg border">
                    <h2 className="text-2xl font-semibold mb-4 text-primary">OPD & Hospital Status</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status</label>
                            <select value={data.opd.status} onChange={(e) => handleOpdChange('status', e.target.value)} className="w-full border p-2 rounded">
                                <option>Open</option>
                                <option>Closed</option>
                                <option>Emergency Only</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Timings</label>
                            <input type="text" value={data.opd.timings} onChange={(e) => handleOpdChange('timings', e.target.value)} className="w-full border p-2 rounded" placeholder="e.g. 9:00 AM - 5:00 PM" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Current Queue Size</label>
                            <input type="number" value={data.opd.current_queue || 0} onChange={(e) => handleOpdChange('current_queue', parseInt(e.target.value, 10))} className="w-full border p-2 rounded" />
                        </div>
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
                    {(data.doctors || []).map((doctor, index) => (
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
                    {(!data.doctors || data.doctors.length === 0) && <p className="text-gray-500 italic">No doctors added.</p>}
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
                    {(data.customFields || []).map((field, index) => (
                        <div key={index} className="flex gap-4 items-center">
                            <input type="text" placeholder="Field Label (e.g. Vaccinations)" value={field.label} onChange={(e) => handleCustomFieldChange(index, 'label', e.target.value)} className="flex-1 border p-2 rounded bg-gray-50" />
                            <input type="text" placeholder="Value (e.g. In Stock)" value={field.value} onChange={(e) => handleCustomFieldChange(index, 'value', e.target.value)} className="flex-1 border p-2 rounded" />
                            <button onClick={() => removeCustomField(index)} className="text-red-500 font-bold px-2 py-1">X</button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Live Bookings Table */}
            <div className="mt-8 bg-white p-6 shadow rounded-lg border">
                <h2 className="text-2xl font-semibold mb-4 text-primary">Live Bookings & Reservations</h2>
                {data.bookings && data.bookings.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resource Detail</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time Slot</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {data.bookings.map((booking, idx) => (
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

            <div className="mt-10 flex justify-center">
                <button onClick={handleUpdate} className="px-10 py-4 bg-primary text-white text-xl font-bold rounded-lg shadow-lg hover:bg-blue-700">
                    Save Updates to Live Database
                </button>
            </div>
        </div>
    );
};
