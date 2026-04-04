import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const INDIAN_CITIES = [
    'Agra', 'Ahmedabad', 'Amritsar', 'Aurangabad', 'Bangalore', 'Bhopal', 'Bhubaneswar',
    'Chandigarh', 'Chennai', 'Coimbatore', 'Delhi', 'Faridabad', 'Ghaziabad', 'Goa',
    'Gurgaon', 'Guwahati', 'Hyderabad', 'Indore', 'Jaipur', 'Jamshedpur', 'Jodhpur',
    'Kanpur', 'Kochi', 'Kolkata', 'Lucknow', 'Ludhiana', 'Madurai', 'Mangalore',
    'Mumbai', 'Mysore', 'Nagpur', 'Nashik', 'Noida', 'Patna', 'Pune', 'Raipur',
    'Rajkot', 'Ranchi', 'Surat', 'Thane', 'Thiruvananthapuram', 'Vadodara',
    'Varanasi', 'Vijayawada', 'Visakhapatnam',
];

const inputCls = 'mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';
const labelCls = 'block text-sm font-medium text-gray-700';

export const AuthPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', role: 'user', city: '',
    });
    const [cityInput, setCityInput] = useState('');
    const [citySuggestions, setCitySuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // City autocomplete
    const handleCityInput = (e) => {
        const val = e.target.value;
        setCityInput(val);
        setFormData({ ...formData, city: val });
        if (val.length >= 1) {
            const matches = INDIAN_CITIES.filter((c) =>
                c.toLowerCase().startsWith(val.toLowerCase())
            );
            setCitySuggestions(matches.slice(0, 6));
            setShowSuggestions(true);
        } else {
            setShowSuggestions(false);
        }
    };

    const selectCity = (city) => {
        setCityInput(city);
        setFormData({ ...formData, city });
        setShowSuggestions(false);
    };

    const validate = () => {
        if (!formData.city.trim()) {
            setError('Please enter your city to continue.');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!validate()) return;

        setLoading(true);
        try {
            if (isLogin) {
                const res = await axios.post('http://localhost:5000/api/auth/login', {
                    email: formData.email,
                    password: formData.password,
<<<<<<< HEAD
=======
                    city: formData.city.trim(),
>>>>>>> ba90f48 (Hospital Bot 100% done)
                });
                const user = { ...res.data.user, city: formData.city.trim() };
                localStorage.setItem('token', res.data.token);
<<<<<<< HEAD
                localStorage.setItem('user', JSON.stringify(res.data.user));
                // Always go to domain selection — never directly to dashboard or bot
                navigate('/domain-select');
            } else {
                await axios.post('http://localhost:5000/api/auth/register', formData);
                alert('Registered successfully. Please login.');
=======
                localStorage.setItem('user', JSON.stringify(user));
                localStorage.setItem('userCity', formData.city.trim());
                navigate('/domain-select');
            } else {
                await axios.post('http://localhost:5000/api/auth/register', {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role,
                    city: formData.city.trim(),
                });
                alert('Registered successfully! Please sign in.');
>>>>>>> ba90f48 (Hospital Bot 100% done)
                setIsLogin(true);
                setFormData({ ...formData, city: '' });
                setCityInput('');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Authentication failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setIsLogin(!isLogin);
        setError('');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="text-center mb-6">
                    <span className="text-5xl">🎙️</span>
                    <h1 className="mt-3 text-2xl font-bold text-gray-900">VaniDesk</h1>
                    <p className="text-sm text-gray-500 mt-1">Your AI Voice Assistant Platform</p>
                </div>
                <h2 className="text-center text-2xl font-bold text-gray-800">
                    {isLogin ? 'Welcome back' : 'Create your account'}
                </h2>
            </div>

<<<<<<< HEAD
            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    {error && (
                        <div className="mb-4 text-red-600 text-center font-medium bg-red-50 p-2 rounded">
                            {error}
                        </div>
                    )}
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input name="name" type="text" required onChange={handleChange}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email address</label>
                            <input name="email" type="email" required onChange={handleChange}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Password</label>
                            <input name="password" type="password" required onChange={handleChange}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3" />
                        </div>
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Account Type</label>
                                <select name="role" value={formData.role} onChange={handleChange}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 sm:text-sm">
                                    <option value="user">User - Voice Bot</option>
                                    <option value="business">Business Owner</option>
                                </select>
                            </div>
                        )}
                        <div>
                            <button type="submit"
                                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
                                {isLogin ? 'Sign in' : 'Register'}
                            </button>
                        </div>
=======
            <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-6 shadow-xl rounded-2xl sm:px-10">

                    {error && (
                        <div className="mb-5 flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg text-sm">
                            <span className="mt-0.5">⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <form className="space-y-5" onSubmit={handleSubmit}>

                        {/* Name — register only */}
                        {!isLogin && (
                            <div>
                                <label className={labelCls}>Full Name</label>
                                <input name="name" type="text" required value={formData.name}
                                    onChange={handleChange} placeholder="John Doe"
                                    className={inputCls} />
                            </div>
                        )}

                        {/* Email */}
                        <div>
                            <label className={labelCls}>Email address</label>
                            <input name="email" type="email" required value={formData.email}
                                onChange={handleChange} placeholder="you@example.com"
                                className={inputCls} />
                        </div>

                        {/* Password */}
                        <div>
                            <label className={labelCls}>Password</label>
                            <input name="password" type="password" required value={formData.password}
                                onChange={handleChange} placeholder="••••••••"
                                className={inputCls} />
                        </div>

                        {/* City — shown on BOTH login and register */}
                        <div className="relative">
                            <label className={labelCls}>
                                Your City <span className="text-red-500">*</span>
                            </label>
                            <p className="text-xs text-gray-400 mb-1">
                                Used to show hospitals and services near you
                            </p>
                            <input
                                type="text"
                                value={cityInput}
                                onChange={handleCityInput}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                                onFocus={() => cityInput && setShowSuggestions(true)}
                                placeholder="e.g. Pune, Mumbai, Delhi"
                                required
                                className={`${inputCls} ${!formData.city.trim() && error ? 'border-red-400 ring-1 ring-red-400' : ''}`}
                            />
                            {/* Autocomplete dropdown */}
                            {showSuggestions && citySuggestions.length > 0 && (
                                <ul className="absolute z-20 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                                    {citySuggestions.map((city) => (
                                        <li key={city}
                                            onMouseDown={() => selectCity(city)}
                                            className="px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer flex items-center gap-2">
                                            <span>📍</span> {city}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {/* Account type — register only */}
                        {!isLogin && (
                            <div>
                                <label className={labelCls}>Account Type</label>
                                <select name="role" value={formData.role} onChange={handleChange}
                                    className={inputCls}>
                                    <option value="user">👤 User — Voice Bot</option>
                                    <option value="business">🏢 Business Owner</option>
                                </select>
                            </div>
                        )}

                        <button type="submit" disabled={loading}
                            className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 transition shadow-md mt-2">
                            {loading
                                ? <span className="animate-spin">⏳</span>
                                : isLogin ? '🔐 Sign in' : '🚀 Create Account'}
                        </button>
>>>>>>> ba90f48 (Hospital Bot 100% done)
                    </form>
                    <div className="mt-6 text-center">
<<<<<<< HEAD
                        <button onClick={() => setIsLogin(!isLogin)}
                            className="text-blue-600 hover:text-blue-500 font-medium text-sm">
                            {isLogin ? "Don't have an account? Register" : 'Already have an account? Sign in'}
=======
                        <button onClick={switchMode}
                            className="text-blue-600 hover:text-blue-500 font-medium text-sm">
                            {isLogin
                                ? "Don't have an account? Register"
                                : 'Already have an account? Sign in'}
>>>>>>> ba90f48 (Hospital Bot 100% done)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
