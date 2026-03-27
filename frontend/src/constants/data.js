// Business types and their services
export const BUSINESS_TYPES = [
    { id: 'healthcare', label: 'Healthcare', icon: '🏥', description: 'Medical & appointment services' },
    { id: 'banking', label: 'Banking & Finance', icon: '🏦', description: 'Financial services & inquiries' },
    { id: 'hotel', label: 'Hotel & Hospitality', icon: '🏨', description: 'Guest services & reservations' },
    { id: 'realestate', label: 'Real Estate', icon: '🏠', description: 'Property inquiries & scheduling' },
    { id: 'retail', label: 'Retail / Grocery', icon: '🛒', description: 'Orders & inventory' },
    { id: 'education', label: 'Education / Coaching', icon: '📚', description: 'Student services & enrollment' },
    { id: 'logistics', label: 'Logistics & Delivery', icon: '🚚', description: 'Tracking & logistics' },
    { id: 'government', label: 'Government / Public', icon: '🏛️', description: 'Public services' },
    { id: 'insurance', label: 'Insurance', icon: '📋', description: 'Policy & claim inquiries' },
    { id: 'ecommerce', label: 'E-Commerce', icon: '💻', description: 'Orders & returns' },
    { id: 'restaurants', label: 'Restaurants', icon: '🍽️', description: 'Orders & reservations' },
    { id: 'telecom', label: 'Telecom Support', icon: '📱', description: 'Technical support' },
];

export const BUSINESS_SERVICES = {
    healthcare: [
        { id: 'appointments', label: 'Appointment Booking Agent', description: 'Schedule medical appointments' },
        { id: 'followup', label: 'Patient Follow-Up Agent', description: 'Send reminders and follow-ups' },
        { id: 'labquery', label: 'Lab Report Inquiry Agent', description: 'Provide lab results information' },
        { id: 'emergency', label: 'Emergency Call Routing Agent', description: 'Route emergency calls' },
    ],
    hotel: [
        { id: 'booking', label: 'Room Booking Assistant', description: 'Handle room reservations' },
        { id: 'checkin', label: 'Check-in / Check-out Info Agent', description: 'Provide check-in/out details' },
        { id: 'roomservice', label: 'Room Service Assistant', description: 'Process room service orders' },
        { id: 'feedback', label: 'Guest Feedback Agent', description: 'Collect guest feedback' },
    ],
    banking: [
        { id: 'loan', label: 'Loan Inquiry Agent', description: 'Answer loan questions' },
        { id: 'account', label: 'Account Information Agent', description: 'Provide account details' },
        { id: 'emi', label: 'EMI & Interest Assistant', description: 'Calculate EMI and interest' },
        { id: 'branch', label: 'Branch Information Agent', description: 'Provide branch info' },
    ],
    realestate: [
        { id: 'property', label: 'Property Inquiry Agent', description: 'Answer property questions' },
        { id: 'sitevisit', label: 'Site Visit Scheduler', description: 'Schedule property visits' },
        { id: 'leadqual', label: 'Lead Qualification Agent', description: 'Qualify leads' },
        { id: 'rental', label: 'Rental Support Agent', description: 'Handle rental inquiries' },
    ],
    retail: [
        { id: 'orderstatus', label: 'Order Status Agent', description: 'Track orders' },
        { id: 'availability', label: 'Product Availability Agent', description: 'Check product availability' },
        { id: 'storeinfo', label: 'Store Info Agent', description: 'Provide store information' },
        { id: 'complaints', label: 'Complaint Handling Agent', description: 'Handle customer complaints' },
    ],
    education: [
        { id: 'enrollment', label: 'Enrollment Assistant', description: 'Handle course enrollment' },
        { id: 'schedule', label: 'Class Schedule Agent', description: 'Provide class schedules' },
        { id: 'results', label: 'Results & Marks Assistant', description: 'Share exam results' },
        { id: 'fees', label: 'Fee Payment Agent', description: 'Handle fee inquiries' },
    ],
    logistics: [
        { id: 'tracking', label: 'Shipment Tracking Agent', description: 'Track shipments' },
        { id: 'delivery', label: 'Delivery Status Agent', description: 'Provide delivery updates' },
        { id: 'pickup', label: 'Pickup Scheduling Agent', description: 'Schedule pickups' },
        { id: 'claims', label: 'Claims Handler Agent', description: 'Handle damage claims' },
    ],
    government: [
        { id: 'permits', label: 'Permit Application Agent', description: 'Handle permit applications' },
        { id: 'services', label: 'Public Services Agent', description: 'Provide public services info' },
        { id: 'payments', label: 'Payment Processing Agent', description: 'Process payments' },
        { id: 'support', label: 'Citizen Support Agent', description: 'Support citizens' },
    ],
};

export const VOICES = [
    { id: 'voice1', name: 'Sarah', gender: 'Female', language: 'English', accent: 'American' },
    { id: 'voice2', name: 'James', gender: 'Male', language: 'English', accent: 'British' },
    { id: 'voice3', name: 'Priya', gender: 'Female', language: 'Hindi', accent: 'Indian' },
    { id: 'voice4', name: 'Rajesh', gender: 'Male', language: 'English', accent: 'Indian' },
];

export const LANGUAGES = [
    { id: 'en', label: 'English', icon: '🇺🇸' },
    { id: 'hi', label: 'Hindi', icon: '🇮🇳' },
    { id: 'mr', label: 'Marathi', icon: '🇮🇳' },
    { id: 'mix', label: 'Mixed (Hinglish)', icon: '🌐' },
];

export const PERSONALITIES = [
    { id: 'friendly', label: 'Friendly', description: 'Warm and approachable' },
    { id: 'professional', label: 'Professional', description: 'Business-like and formal' },
    { id: 'formal', label: 'Formal', description: 'Strictly professional' },
    { id: 'casual', label: 'Casual', description: 'Relaxed and conversational' },
];

export const PROMPT_TEMPLATES = {
    healthcare: "You are a polite healthcare receptionist who books appointments and answers patient queries. Be empathetic and helpful.",
    hotel: "You are a friendly hotel concierge. Help guests with reservations, room service, and general inquiries. Be warm and professional.",
    retail: "You are a helpful retail assistant. Assist customers with orders, product information, and complaints. Be patient and courteous.",
    banking: "You are a professional banking assistant. Answer questions about accounts, loans, and financial products. Be clear and accurate.",
};

export const USE_CASES = [
    {
        id: 'healthcare',
        title: 'Healthcare',
        description: 'Appointment booking, patient follow-ups, lab report inquiries',
        icon: '🏥',
    },
    {
        id: 'banking',
        title: 'Banking',
        description: 'Loan inquiries, account information, EMI calculations',
        icon: '🏦',
    },
    {
        id: 'hotels',
        title: 'Hotels',
        description: 'Room bookings, check-in assistance, guest feedback',
        icon: '🏨',
    },
    {
        id: 'retail',
        title: 'Retail',
        description: 'Order tracking, inventory checks, complaint handling',
        icon: '🛒',
    },
    {
        id: 'realestate',
        title: 'Real Estate',
        description: 'Property inquiries, site visit scheduling, lead qualification',
        icon: '🏠',
    },
    {
        id: 'education',
        title: 'Education',
        description: 'Enrollment, schedules, results, fee payments',
        icon: '📚',
    },
    {
        id: 'government',
        title: 'Government',
        description: 'Permit applications, public services, payments',
        icon: '🏛️',
    },
    {
        id: 'personal',
        title: 'Personal Assistant',
        description: 'Daily tasks, reminders, scheduling, information lookup',
        icon: '👤',
    },
];
