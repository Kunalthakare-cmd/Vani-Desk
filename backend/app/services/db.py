import os
import json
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

def init_mock_data():
    if beds_collection.count_documents({}) == 0:
        beds_collection.insert_many([
            {'type': 'ICU', 'total': 10, 'available': 3, 'price': 5000},
            {'type': 'General', 'total': 50, 'available': 15, 'price': 1000},
            {'type': 'Private', 'total': 20, 'available': 5, 'price': 2500}
        ])
    if doctors_collection.count_documents({}) == 0:
        doctors_collection.insert_many([
            {'name': 'Dr. Smith', 'specialty': 'Cardiologist', 'available': True},
            {'name': 'Dr. Doe', 'specialty': 'Neurologist', 'available': False},
            {'name': 'Dr. House', 'specialty': 'General Physician', 'available': True}
        ])
    if opd_collection.count_documents({}) == 0:
        opd_collection.insert_one({
            'status': 'Open',
            'timings': '9:00 AM - 5:00 PM',
            'current_queue': 12
        })

# Initialize mock data
init_mock_data()

def get_hospital_status():
    """Retrieve summarized hospital availability"""
    beds = list(beds_collection.find({}, {'_id': 0}))
    doctors = list(doctors_collection.find({'available': True}, {'_id': 0}))
    opd = opd_collection.find_one({}, {'_id': 0})
    
    status = "Hospital Current Status:\n"
    status += "Beds Available:\n"
    for b in beds:
        status += f"- {b['type']}: {b['available']} out of {b['total']} available.\n"
    
    status += "\nAvailable Doctors:\n"
    for d in doctors:
        status += f"- {d['name']} ({d['specialty']})\n"
        
    if opd:
        status += f"\nOPD Status: {opd.get('status')} | Timings: {opd.get('timings')} | Wait Queue: {opd.get('current_queue')}\n"
        
    return status

def book_bed(patient_name, bed_type, booking_time):
    """Book a bed for a patient"""
    bed = beds_collection.find_one({'type': bed_type})
    if not bed or bed['available'] <= 0:
        return f"Sorry, no beds of type {bed_type} are available right now."
        
    # Book the bed
    beds_collection.update_one({'type': bed_type}, {'$inc': {'available': -1}})
    
    # Create booking record
    booking = {
        'patient_name': patient_name,
        'booking_type': 'Bed',
        'resource_detail': bed_type,
        'time': booking_time,
        'created_at': datetime.now().isoformat()
    }
    bookings_collection.insert_one(booking)
    
    return f"Successfully booked a {bed_type} bed for {patient_name} at {booking_time}."

def book_checkup(patient_name, doctor_name, booking_time):
    """Book a checkup with a doctor"""
    # Create booking record
    booking = {
        'patient_name': patient_name,
        'booking_type': 'Checkup',
        'resource_detail': doctor_name,
        'time': booking_time,
        'created_at': datetime.now().isoformat()
    }
    bookings_collection.insert_one(booking)
    
    return f"Successfully booked a checkup for {patient_name} with {doctor_name} at {booking_time}."
