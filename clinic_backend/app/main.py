from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import Optional, List
from pydantic import BaseModel
from pydantic import ValidationError
from datetime import datetime, date
from app.database import engine, SessionLocal, Base
from app import models
from app.schemas.pydantic_schemas import (
    PatientCreate, PatientResponse,
    AppointmentCreate, AppointmentStatusUpdate, AppointmentResponse,
    MedicalRecordCreate, MedicalRecordResponse,
    PrescriptionCreate, PrescriptionResponse
)

# Create tables if they don't exist
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Clinic Management API", version="2.0")

# --- CORS SETUP ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --- PATIENT ENDPOINTS ---

@app.get("/patients/", response_model=List[PatientResponse])
def get_patients(db: Session = Depends(get_db)):
    patients = db.query(models.PatientModel).all()
    return patients

@app.post("/patients/", response_model=PatientResponse)
def create_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    new_patient = models.PatientModel(**patient.dict())
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)
    return new_patient

@app.put("/patients/{patient_id}", response_model=PatientResponse)
def update_patient(patient_id: int, patient_update: PatientCreate, db: Session = Depends(get_db)):
    db_patient = db.query(models.PatientModel).filter(models.PatientModel.patient_id == patient_id).first()
    if not db_patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    for key, value in patient_update.dict().items():
        setattr(db_patient, key, value)
    db.commit()
    db.refresh(db_patient)
    return db_patient

# --- APPOINTMENT ENDPOINTS ---

@app.get("/appointments/", response_model=List[AppointmentResponse])
def get_appointments(db: Session = Depends(get_db)):
    return db.query(models.AppointmentModel).all()

@app.post("/appointments/", response_model=AppointmentResponse)
def create_appointment(appointment: AppointmentCreate, db: Session = Depends(get_db)):
    new_apt = models.AppointmentModel(
        patient_id=appointment.patient_id,
        appointment_datetime=appointment.appointment_datetime,
        reason_for_visit=appointment.reason_for_visit,
        status="Scheduled"
    )
    db.add(new_apt)
    db.commit()
    db.refresh(new_apt)
    return new_apt

@app.patch("/appointments/{appointment_id}/status", response_model=AppointmentResponse)
def update_appointment_status(appointment_id: int, status_update: AppointmentStatusUpdate, db: Session = Depends(get_db)):
    apt = db.query(models.AppointmentModel).filter(models.AppointmentModel.appointment_id == appointment_id).first()
    if not apt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    apt.status = status_update.status
    db.commit()
    db.refresh(apt)
    return apt


# --- MEDICAL RECORDS ENDPOINTS ---

@app.get("/medical-records/appointment/{appointment_id}", response_model=Optional[MedicalRecordResponse])
def get_medical_record_by_appointment(appointment_id: int, db: Session = Depends(get_db)):
    record = db.query(models.MedicalRecordModel).filter(
        models.MedicalRecordModel.appointment_id == appointment_id
    ).first()
    return record

@app.post("/medical-records/", response_model=MedicalRecordResponse)
def save_medical_record(record_data: MedicalRecordCreate, db: Session = Depends(get_db)):
    existing_record = db.query(models.MedicalRecordModel).filter(
        models.MedicalRecordModel.appointment_id == record_data.appointment_id
    ).first()

    if existing_record:
        existing_record.diagnosis = record_data.diagnosis
        existing_record.clinical_notes = record_data.clinical_notes
        db.commit()
        db.refresh(existing_record)
        return existing_record
    else:
        new_record = models.MedicalRecordModel(
            appointment_id=record_data.appointment_id,
            patient_id=record_data.patient_id,
            diagnosis=record_data.diagnosis,
            clinical_notes=record_data.clinical_notes,
            created_at=datetime.utcnow()
        )
        db.add(new_record)
        db.commit()
        db.refresh(new_record)
        return new_record


# --- PRESCRIPTIONS ENDPOINTS ---

@app.get("/prescriptions/record/{record_id}", response_model=List[PrescriptionResponse])
def get_prescriptions_by_record(record_id: int, db: Session = Depends(get_db)):
    return db.query(models.PrescriptionModel).filter(
        models.PrescriptionModel.record_id == record_id
    ).all()

@app.post("/prescriptions/", response_model=PrescriptionResponse)
def create_prescription(prescription: PrescriptionCreate, db: Session = Depends(get_db)):
    new_rx = models.PrescriptionModel(**prescription.dict())
    db.add(new_rx)
    db.commit()
    db.refresh(new_rx)
    return new_rx

@app.delete("/prescriptions/{prescription_id}")
def delete_prescription(prescription_id: int, db: Session = Depends(get_db)):
    rx = db.query(models.PrescriptionModel).filter(
        models.PrescriptionModel.prescription_id == prescription_id
    ).first()
    if not rx:
        raise HTTPException(status_code=404, detail="Prescription not found")
    db.delete(rx)
    db.commit()
    return {"message": "Prescription deleted successfully"}