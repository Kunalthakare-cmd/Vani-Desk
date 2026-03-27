"""Business types and services routes"""

from flask import Blueprint, jsonify

business_bp = Blueprint('business', __name__, url_prefix='')

BUSINESS_TYPES = [
    {'id': 'healthcare', 'label': 'Healthcare', 'icon': '🏥', 'description': 'Medical & appointment services'},
    {'id': 'banking', 'label': 'Banking & Finance', 'icon': '🏦', 'description': 'Financial services & inquiries'},
    {'id': 'hotel', 'label': 'Hotel & Hospitality', 'icon': '🏨', 'description': 'Guest services & reservations'},
    {'id': 'realestate', 'label': 'Real Estate', 'icon': '🏠', 'description': 'Property inquiries & scheduling'},
    {'id': 'retail', 'label': 'Retail / Grocery', 'icon': '🛒', 'description': 'Orders & inventory'},
    {'id': 'education', 'label': 'Education / Coaching', 'icon': '📚', 'description': 'Student services & enrollment'},
    {'id': 'logistics', 'label': 'Logistics & Delivery', 'icon': '🚚', 'description': 'Tracking & logistics'},
    {'id': 'government', 'label': 'Government / Public', 'icon': '🏛️', 'description': 'Public services'},
    {'id': 'insurance', 'label': 'Insurance', 'icon': '📋', 'description': 'Policy & claim inquiries'},
    {'id': 'ecommerce', 'label': 'E-Commerce', 'icon': '💻', 'description': 'Orders & returns'},
    {'id': 'restaurants', 'label': 'Restaurants', 'icon': '🍽️', 'description': 'Orders & reservations'},
    {'id': 'telecom', 'label': 'Telecom Support', 'icon': '📱', 'description': 'Technical support'},
]

BUSINESS_SERVICES = {
    'healthcare': [
        {'id': 'appointments', 'label': 'Appointment Booking Agent', 'description': 'Schedule medical appointments'},
        {'id': 'followup', 'label': 'Patient Follow-Up Agent', 'description': 'Send reminders and follow-ups'},
        {'id': 'labquery', 'label': 'Lab Report Inquiry Agent', 'description': 'Provide lab results information'},
        {'id': 'emergency', 'label': 'Emergency Call Routing Agent', 'description': 'Route emergency calls'},
    ],
    'banking': [
        {'id': 'loan', 'label': 'Loan Inquiry Agent', 'description': 'Answer loan questions'},
        {'id': 'account', 'label': 'Account Information Agent', 'description': 'Provide account details'},
        {'id': 'emi', 'label': 'EMI & Interest Assistant', 'description': 'Calculate EMI and interest'},
        {'id': 'branch', 'label': 'Branch Information Agent', 'description': 'Provide branch info'},
    ],
    'hotel': [
        {'id': 'booking', 'label': 'Room Booking Assistant', 'description': 'Handle room reservations'},
        {'id': 'checkin', 'label': 'Check-in / Check-out Info Agent', 'description': 'Provide check-in/out details'},
        {'id': 'roomservice', 'label': 'Room Service Assistant', 'description': 'Process room service orders'},
        {'id': 'feedback', 'label': 'Guest Feedback Agent', 'description': 'Collect guest feedback'},
    ],
    'realestate': [
        {'id': 'property', 'label': 'Property Inquiry Agent', 'description': 'Answer property questions'},
        {'id': 'sitevisit', 'label': 'Site Visit Scheduler', 'description': 'Schedule property visits'},
        {'id': 'leadqual', 'label': 'Lead Qualification Agent', 'description': 'Qualify leads'},
        {'id': 'rental', 'label': 'Rental Support Agent', 'description': 'Handle rental inquiries'},
    ],
    'retail': [
        {'id': 'orderstatus', 'label': 'Order Status Agent', 'description': 'Track orders'},
        {'id': 'availability', 'label': 'Product Availability Agent', 'description': 'Check product availability'},
        {'id': 'storeinfo', 'label': 'Store Info Agent', 'description': 'Provide store information'},
        {'id': 'complaints', 'label': 'Complaint Handling Agent', 'description': 'Handle customer complaints'},
    ],
    'education': [
        {'id': 'enrollment', 'label': 'Enrollment Assistant', 'description': 'Handle course enrollment'},
        {'id': 'schedule', 'label': 'Class Schedule Agent', 'description': 'Provide class schedules'},
        {'id': 'results', 'label': 'Results & Marks Assistant', 'description': 'Share exam results'},
        {'id': 'fees', 'label': 'Fee Payment Agent', 'description': 'Handle fee inquiries'},
    ],
}

@business_bp.route('/business-types', methods=['GET'])
def get_business_types():
    """Get all business types"""
    return jsonify(BUSINESS_TYPES), 200

@business_bp.route('/business-services/<business_id>', methods=['GET'])
def get_business_services(business_id):
    """Get services for a specific business type"""
    services = BUSINESS_SERVICES.get(business_id, [])
    if not services:
        return jsonify({'error': 'Business type not found'}), 404
    return jsonify({
        'businessId': business_id,
        'services': services
    }), 200

@business_bp.route('/business-types/<business_id>', methods=['GET'])
def get_business_type(business_id):
    """Get specific business type details"""
    business = next((b for b in BUSINESS_TYPES if b['id'] == business_id), None)
    if not business:
        return jsonify({'error': 'Business type not found'}), 404
    return jsonify(business), 200
