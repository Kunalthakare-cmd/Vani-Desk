import os
from datetime import datetime
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = "mongodb+srv://admin:Hospital@hospital.btfscfy.mongodb.net/?appName=Hospital"

client = MongoClient(MONGO_URI)
db = client.hospital_db

users_collection               = db.users
businesses_collection          = db.businesses
beds_collection                = db.beds
doctors_collection             = db.doctors
opd_collection                 = db.opd
bookings_collection            = db.bookings
extracted_knowledge_collection = db.extracted_knowledge
<<<<<<< HEAD
hospital_profile_collection = db.hospital_profile   # NEW
=======
hospital_profile_collection    = db.hospital_profile
>>>>>>> ba90f48 (Hospital Bot 100% done)


def init_mock_data():
    if beds_collection.count_documents({}) == 0:
        beds_collection.insert_many([
            {'type': 'ICU',     'total': 10, 'available': 3,  'price': 5000},
            {'type': 'General', 'total': 50, 'available': 15, 'price': 1000},
<<<<<<< HEAD
            {'type': 'Private', 'total': 20, 'available': 5, 'price': 2500},
        ])
    if doctors_collection.count_documents({}) == 0:
        doctors_collection.insert_many([
            {'name': 'Dr. Smith', 'specialty': 'Cardiologist', 'start_time': '09:00', 'end_time': '17:00', 'available_date': '', 'available': True},
            {'name': 'Dr. Doe', 'specialty': 'Neurologist', 'start_time': '10:00', 'end_time': '14:00', 'available_date': '', 'available': False},
=======
            {'type': 'Private', 'total': 20, 'available': 5,  'price': 2500},
        ])
    if doctors_collection.count_documents({}) == 0:
        doctors_collection.insert_many([
            {'name': 'Dr. Smith', 'specialty': 'Cardiologist',      'start_time': '09:00', 'end_time': '17:00', 'available_date': '', 'available': True},
            {'name': 'Dr. Doe',   'specialty': 'Neurologist',       'start_time': '10:00', 'end_time': '14:00', 'available_date': '', 'available': False},
>>>>>>> ba90f48 (Hospital Bot 100% done)
            {'name': 'Dr. House', 'specialty': 'General Physician', 'start_time': '08:00', 'end_time': '16:00', 'available_date': '', 'available': True},
        ])
    if opd_collection.count_documents({}) == 0:
        opd_collection.insert_one({
<<<<<<< HEAD
            'status': 'Open',
            'start_time': '09:00',
            'end_time': '17:00',
            'timings': '09:00 - 17:00',
            'current_queue': 12,
            'date': '',
=======
            'status': 'Open', 'start_time': '09:00', 'end_time': '17:00',
            'timings': '09:00 - 17:00', 'current_queue': 12, 'date': '',
>>>>>>> ba90f48 (Hospital Bot 100% done)
        })


init_mock_data()


<<<<<<< HEAD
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
=======
def get_hospitals_by_city(city):
    """Return hospital profiles matching the city (case-insensitive). Falls back to all."""
    if not city:
        return list(hospital_profile_collection.find({}, {'_id': 0}))

    hospitals = list(hospital_profile_collection.find(
        {'city': {'$regex': city.strip(), '$options': 'i'}},
        {'_id': 0}
    ))
    if not hospitals:
        hospitals = list(hospital_profile_collection.find({}, {'_id': 0}))
    return hospitals


def get_hospital_status_for(hospital):
    """Build a real-time status string for one hospital profile dict."""
    name        = hospital.get('hospital_name', 'This Hospital')
    beds        = hospital.get('beds')         or list(beds_collection.find({}, {'_id': 0}))
    all_doctors = hospital.get('doctors')      or list(doctors_collection.find({}, {'_id': 0}))
    opd         = hospital.get('opd')          or opd_collection.find_one({}, {'_id': 0}) or {}
    custom      = hospital.get('customFields') or []

    lines = ["=== " + name + " ==="]
    for key, label in [('address', 'Address'), ('phone', 'Phone'),
                       ('emergency_contact', 'Emergency'), ('description', 'About')]:
        if hospital.get(key):
            lines.append(label + ": " + str(hospital[key]))

    lines.append("\nBed Availability:")
    for b in beds:
        price = (" | Rs." + str(b['price']) + "/night") if b.get('price') else ''
        lines.append("  - " + str(b['type']) + ": " + str(b.get('available', 0)) +
                     " available / " + str(b.get('total', 0)) + " total" + price)

    avail   = [d for d in all_doctors if d.get('available')]
    unavail = [d for d in all_doctors if not d.get('available')]

    lines.append("\nAvailable Doctors:")
    if avail:
        for d in avail:
            t  = " | " + d.get('start_time', '?') + "-" + d.get('end_time', '?')
            dt = (" on " + d['available_date']) if d.get('available_date') else ''
            lines.append("  - " + d['name'] + " (" + d.get('specialty', 'General') + ")" + t + dt)
    else:
        lines.append("  - No doctors currently available")

    if unavail:
        lines.append("Unavailable:")
        for d in unavail:
            lines.append("  - " + d['name'] + " (" + d.get('specialty', '') + ")")

    lines.append("\nOPD: " + opd.get('status', 'Unknown') +
                 " | " + opd.get('start_time', '?') + "-" + opd.get('end_time', '?') +
                 ((" on " + opd['date']) if opd.get('date') else '') +
                 " | Queue: " + str(opd.get('current_queue', 0)))

    for f in custom:
        if f.get('label') and f.get('value'):
            lines.append("  " + f['label'] + ": " + f['value'])

    return "\n".join(lines)


def get_hospital_status():
    profile = hospital_profile_collection.find_one({}, {'_id': 0}) or {}
    if profile:
        return get_hospital_status_for(profile)
    beds        = list(beds_collection.find({}, {'_id': 0}))
    all_doctors = list(doctors_collection.find({}, {'_id': 0}))
    opd         = opd_collection.find_one({}, {'_id': 0}) or {}
    lines = ["Hospital Status:"]
    for b in beds:
        lines.append("  - " + b['type'] + ": " + str(b['available']) + "/" + str(b['total']))
    for d in [x for x in all_doctors if x.get('available')]:
        lines.append("  - " + d['name'] + " (" + d.get('specialty', '') + ")")
    lines.append("OPD: " + opd.get('status', '?') + " | Queue: " + str(opd.get('current_queue', 0)))
    return "\n".join(lines)


def book_bed(patient_name, bed_type, booking_time, hospital_name=None):
    bed = beds_collection.find_one({'type': bed_type})
    if bed:
        if bed.get('available', 0) <= 0:
            return "Sorry, no " + str(bed_type) + " beds are available right now."
        beds_collection.update_one({'type': bed_type}, {'$inc': {'available': -1}})
    bookings_collection.insert_one({
        'patient_name':    patient_name,
        'booking_type':    'Bed',
        'resource_detail': bed_type,
        'hospital':        hospital_name or 'Unknown',
        'time':            booking_time,
        'created_at':      datetime.now().isoformat(),
    })
    hosp = (" at " + hospital_name) if hospital_name else ''
    return "Successfully booked a " + str(bed_type) + " bed for " + str(patient_name) + hosp + " at " + str(booking_time) + "."


def book_checkup(patient_name, doctor_name, booking_time, hospital_name=None):
    bookings_collection.insert_one({
        'patient_name':    patient_name,
        'booking_type':    'Checkup',
        'resource_detail': doctor_name,
        'hospital':        hospital_name or 'Unknown',
        'time':            booking_time,
        'created_at':      datetime.now().isoformat(),
    })
    hosp = (" at " + hospital_name) if hospital_name else ''
    return "Successfully booked a checkup for " + str(patient_name) + " with " + str(doctor_name) + hosp + " at " + str(booking_time) + "."
>>>>>>> ba90f48 (Hospital Bot 100% done)
