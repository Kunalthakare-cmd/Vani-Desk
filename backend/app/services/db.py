import os
from datetime import datetime
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = "mongodb+srv://admin:Hospital@hospital.btfscfy.mongodb.net/?appName=Hospital"

client = MongoClient(MONGO_URI)
db = client.hospital_db

# Collections
users_collection = db.users
businesses_collection = db.businesses
beds_collection = db.beds
doctors_collection = db.doctors
opd_collection = db.opd
bookings_collection = db.bookings
extracted_knowledge_collection = db.extracted_knowledge
hospital_profile_collection = db.hospital_profile   # NEW


def init_mock_data():
    if beds_collection.count_documents({}) == 0:
        beds_collection.insert_many([
            {'type': 'ICU', 'total': 10, 'available': 3, 'price': 5000},
            {'type': 'General', 'total': 50, 'available': 15, 'price': 1000},
            {'type': 'Private', 'total': 20, 'available': 5, 'price': 2500},
        ])
    if doctors_collection.count_documents({}) == 0:
        doctors_collection.insert_many([
            {'name': 'Dr. Smith', 'specialty': 'Cardiologist', 'start_time': '09:00', 'end_time': '17:00', 'available_date': '', 'available': True},
            {'name': 'Dr. Doe', 'specialty': 'Neurologist', 'start_time': '10:00', 'end_time': '14:00', 'available_date': '', 'available': False},
            {'name': 'Dr. House', 'specialty': 'General Physician', 'start_time': '08:00', 'end_time': '16:00', 'available_date': '', 'available': True},
        ])
    if opd_collection.count_documents({}) == 0:
        opd_collection.insert_one({
            'status': 'Open',
            'start_time': '09:00',
            'end_time': '17:00',
            'timings': '09:00 - 17:00',
            'current_queue': 12,
            'date': '',
        })


init_mock_data()


def get_hospital_status():
    """Build a rich real-time status string for the voice bot."""
    beds = list(beds_collection.find({}, {'_id': 0}))
    all_doctors = list(doctors_collection.find({}, {'_id': 0}))
    opd = opd_collection.find_one({}, {'_id': 0}) or {}
    profile = hospital_profile_collection.find_one({}, {'_id': 0}) or {}

    lines = []

    # Profile
    if profile.get('hospital_name'):
        lines.append(f"Hospital: {profile['hospital_name']}")
    if profile.get('address'):
        lines.append(f"Address: {profile['address']}")
    if profile.get('phone'):
        lines.append(f"Phone: {profile['phone']}")
    if profile.get('emergency_contact'):
        lines.append(f"Emergency: {profile['emergency_contact']}")
    if profile.get('description'):
        lines.append(f"About: {profile['description']}")

    # Beds
    lines.append("\nBed Availability:")
    for b in beds:
        price_str = f" | ₹{b['price']}/night" if b.get('price') else ''
        lines.append(f"  - {b['type']}: {b['available']} available out of {b['total']} total{price_str}")

    # Doctors
    available_docs = [d for d in all_doctors if d.get('available')]
    unavailable_docs = [d for d in all_doctors if not d.get('available')]

    lines.append("\nAvailable Doctors:")
    if available_docs:
        for d in available_docs:
            time_str = f" | {d.get('start_time','?')} - {d.get('end_time','?')}"
            date_str = f" on {d['available_date']}" if d.get('available_date') else ''
            lines.append(f"  - {d['name']} ({d.get('specialty','General')}){time_str}{date_str}")
    else:
        lines.append("  - No doctors currently available")

    if unavailable_docs:
        lines.append("Unavailable Doctors:")
        for d in unavailable_docs:
            lines.append(f"  - {d['name']} ({d.get('specialty','General')}) — not available today")

    # OPD
    lines.append(f"\nOPD Status: {opd.get('status','Unknown')}")
    lines.append(f"OPD Timings: {opd.get('start_time','?')} - {opd.get('end_time','?')}")
    if opd.get('date'):
        lines.append(f"OPD Date: {opd['date']}")
    lines.append(f"Current Queue: {opd.get('current_queue', 0)} patients waiting")

    # Custom fields
    custom = profile.get('customFields', [])
    if custom:
        lines.append("\nAdditional Info:")
        for f in custom:
            if f.get('label') and f.get('value'):
                lines.append(f"  - {f['label']}: {f['value']}")

    return "\n".join(lines)


def book_bed(patient_name, bed_type, booking_time):
    bed = beds_collection.find_one({'type': bed_type})
    if not bed or bed['available'] <= 0:
        return f"Sorry, no {bed_type} beds are available right now."
    beds_collection.update_one({'type': bed_type}, {'$inc': {'available': -1}})
    bookings_collection.insert_one({
        'patient_name': patient_name,
        'booking_type': 'Bed',
        'resource_detail': bed_type,
        'time': booking_time,
        'created_at': datetime.now().isoformat(),
    })
    return f"Successfully booked a {bed_type} bed for {patient_name} at {booking_time}."


def book_checkup(patient_name, doctor_name, booking_time):
    bookings_collection.insert_one({
        'patient_name': patient_name,
        'booking_type': 'Checkup',
        'resource_detail': doctor_name,
        'time': booking_time,
        'created_at': datetime.now().isoformat(),
    })
    return f"Successfully booked a checkup for {patient_name} with {doctor_name} at {booking_time}."
