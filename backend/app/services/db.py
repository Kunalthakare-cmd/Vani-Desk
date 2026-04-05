import os
from datetime import datetime
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.environ.get('MONGO_URI', 'mongodb+srv://admin:Hospital@hospital.btfscfy.mongodb.net/?appName=Hospital')

client = MongoClient(MONGO_URI)
db = client.hospital_db

users_collection               = db.users
businesses_collection          = db.businesses
beds_collection                = db.beds
doctors_collection             = db.doctors
opd_collection                 = db.opd
bookings_collection            = db.bookings
extracted_knowledge_collection = db.extracted_knowledge
hospital_profile_collection    = db.hospital_profile
business_configs_collection    = db.business_configs   # custom prompts + rules per business


def get_business_config(business_id: str) -> dict:
    """Return the custom config (system_prompt, business_rules, voice settings) for a business."""
    if not business_id:
        return {}
    cfg = business_configs_collection.find_one({'business_id': business_id}, {'_id': 0})
    return cfg or {}


def save_business_config(business_id: str, config: dict):
    """Upsert custom config for a business."""
    config['business_id'] = business_id
    config['updated_at'] = datetime.now().isoformat()
    business_configs_collection.update_one(
        {'business_id': business_id},
        {'$set': config},
        upsert=True
    )


def get_hospitals_by_city(city: str) -> list:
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


def get_hospital_status_for(hospital: dict) -> str:
    """Build a real-time status string for one hospital profile dict."""
    name        = hospital.get('hospital_name', 'This Hospital')
    beds        = hospital.get('beds')         or list(beds_collection.find({}, {'_id': 0}))
    all_doctors = hospital.get('doctors')      or list(doctors_collection.find({}, {'_id': 0}))
    opd         = hospital.get('opd')          or opd_collection.find_one({}, {'_id': 0}) or {}
    custom      = hospital.get('customFields') or []

    lines = [f"=== {name} ==="]
    for key, label in [('address', 'Address'), ('phone', 'Phone'),
                       ('emergency_contact', 'Emergency'), ('description', 'About')]:
        if hospital.get(key):
            lines.append(f"{label}: {hospital[key]}")

    lines.append("\nBed Availability:")
    for b in beds:
        price = (f" | Rs.{b['price']}/night") if b.get('price') else ''
        lines.append(f"  - {b['type']}: {b.get('available', 0)} available / {b.get('total', 0)} total{price}")

    avail   = [d for d in all_doctors if d.get('available')]
    unavail = [d for d in all_doctors if not d.get('available')]

    lines.append("\nAvailable Doctors:")
    if avail:
        for d in avail:
            t  = f" | {d.get('start_time','?')}-{d.get('end_time','?')}"
            dt = (f" on {d['available_date']}") if d.get('available_date') else ''
            lines.append(f"  - {d['name']} ({d.get('specialty','General')}){t}{dt}")
    else:
        lines.append("  - No doctors currently available")

    if unavail:
        lines.append("Unavailable:")
        for d in unavail:
            lines.append(f"  - {d['name']} ({d.get('specialty','')})")

    lines.append(
        f"\nOPD: {opd.get('status','Unknown')} | "
        f"{opd.get('start_time','?')}-{opd.get('end_time','?')}"
        + (f" on {opd['date']}" if opd.get('date') else '')
        + f" | Queue: {opd.get('current_queue', 0)}"
    )

    for f in custom:
        if f.get('label') and f.get('value'):
            lines.append(f"  {f['label']}: {f['value']}")

    return "\n".join(lines)


def get_hospital_status() -> str:
    profile = hospital_profile_collection.find_one({}, {'_id': 0}) or {}
    if profile:
        return get_hospital_status_for(profile)
    beds        = list(beds_collection.find({}, {'_id': 0}))
    all_doctors = list(doctors_collection.find({}, {'_id': 0}))
    opd         = opd_collection.find_one({}, {'_id': 0}) or {}
    lines = ["Hospital Status:"]
    for b in beds:
        lines.append(f"  - {b['type']}: {b.get('available',0)}/{b.get('total',0)}")
    for d in [x for x in all_doctors if x.get('available')]:
        lines.append(f"  - {d['name']} ({d.get('specialty','')})")
    lines.append(f"OPD: {opd.get('status','?')} | Queue: {opd.get('current_queue',0)}")
    return "\n".join(lines)


def book_bed(patient_name: str, bed_type: str, booking_time: str, hospital_name: str = None) -> str:
    """Book a bed, decrement availability, record booking."""
    # Try to find bed in the specific hospital profile first
    if hospital_name:
        profile = hospital_profile_collection.find_one(
            {'hospital_name': {'$regex': hospital_name, '$options': 'i'}}, {'_id': 0}
        )
        if profile:
            beds = profile.get('beds', [])
            bed = next((b for b in beds if b.get('type', '').lower() == bed_type.lower()), None)
            if bed:
                if bed.get('available', 0) <= 0:
                    return f"Sorry, no {bed_type} beds are available at {hospital_name} right now."
                # Decrement in the profile
                new_beds = [
                    {**b, 'available': b['available'] - 1} if b.get('type', '').lower() == bed_type.lower() else b
                    for b in beds
                ]
                hospital_profile_collection.update_one(
                    {'hospital_name': {'$regex': hospital_name, '$options': 'i'}},
                    {'$set': {'beds': new_beds}}
                )
                bookings_collection.insert_one({
                    'patient_name': patient_name, 'booking_type': 'Bed',
                    'resource_detail': bed_type, 'hospital': hospital_name,
                    'time': booking_time, 'created_at': datetime.now().isoformat(),
                })
                return f"Successfully booked a {bed_type} bed for {patient_name} at {hospital_name} at {booking_time}."

    # Fallback to global beds collection
    bed = beds_collection.find_one({'type': bed_type})
    if bed:
        if bed.get('available', 0) <= 0:
            return f"Sorry, no {bed_type} beds are available right now."
        beds_collection.update_one({'type': bed_type}, {'$inc': {'available': -1}})
    bookings_collection.insert_one({
        'patient_name': patient_name, 'booking_type': 'Bed',
        'resource_detail': bed_type, 'hospital': hospital_name or 'Unknown',
        'time': booking_time, 'created_at': datetime.now().isoformat(),
    })
    hosp = f" at {hospital_name}" if hospital_name else ''
    return f"Successfully booked a {bed_type} bed for {patient_name}{hosp} at {booking_time}."


def book_checkup(patient_name: str, doctor_name: str, booking_time: str, hospital_name: str = None) -> str:
    """Record a checkup booking."""
    bookings_collection.insert_one({
        'patient_name': patient_name, 'booking_type': 'Checkup',
        'resource_detail': doctor_name, 'hospital': hospital_name or 'Unknown',
        'time': booking_time, 'created_at': datetime.now().isoformat(),
    })
    hosp = f" at {hospital_name}" if hospital_name else ''
    return f"Successfully booked a checkup for {patient_name} with {doctor_name}{hosp} at {booking_time}."


def init_mock_data():
    """Seed only if collections are completely empty (dev convenience)."""
    if beds_collection.count_documents({}) == 0:
        beds_collection.insert_many([
            {'type': 'ICU',       'total': 10, 'available': 3,  'price': 5000},
            {'type': 'General',   'total': 50, 'available': 15, 'price': 1000},
            {'type': 'Private',   'total': 20, 'available': 5,  'price': 2500},
            {'type': 'Emergency', 'total': 8,  'available': 2,  'price': 3000},
        ])
    if doctors_collection.count_documents({}) == 0:
        doctors_collection.insert_many([
            {'name': 'Dr. Smith', 'specialty': 'Cardiologist',      'start_time': '09:00', 'end_time': '17:00', 'available_date': '', 'available': True},
            {'name': 'Dr. Doe',   'specialty': 'Neurologist',       'start_time': '10:00', 'end_time': '14:00', 'available_date': '', 'available': False},
            {'name': 'Dr. House', 'specialty': 'General Physician', 'start_time': '08:00', 'end_time': '16:00', 'available_date': '', 'available': True},
        ])
    if opd_collection.count_documents({}) == 0:
        opd_collection.insert_one({
            'status': 'Open', 'start_time': '09:00', 'end_time': '17:00',
            'timings': '09:00 - 17:00', 'current_queue': 12, 'date': '',
        })


init_mock_data()
