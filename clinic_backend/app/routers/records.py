from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.domain_models import MedicalRecord, Prescription, Appointment, Patient
from app.schemas.pydantic_schemas import MedicalRecordCreate, MedicalRecordResponse

router = APIRouter()

@router.post("/", response_model=MedicalRecordResponse, status_code=status.HTTP_201_CREATED)
def create_medical_record(record_data: MedicalRecordCreate, db: Session = Depends(get_db)):
    # Verify appointment exists
    appointment = db.query(Appointment).filter(Appointment.appointment_id == record_data.appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found.")
    
    # Verify patient exists
    patient = db.query(Patient).filter(Patient.patient_id == record_data.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")

    # Check if a medical record already exists for this appointment
    existing_record = db.query(MedicalRecord).filter(MedicalRecord.appointment_id == record_data.appointment_id).first()
    if existing_record:
        raise HTTPException(status_code=400, detail="A medical record for this appointment already exists.")

    # Create the Medical Record entry
    db_record = MedicalRecord(
        appointment_id=record_data.appointment_id,
        patient_id=record_data.patient_id,
        diagnosis=record_data.diagnosis,
        clinical_notes=record_data.clinical_notes
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)

    # Add any associated prescriptions
    if record_data.prescriptions:
        for presc in record_data.prescriptions:
            db_presc = Prescription(
                record_id=db_record.record_id,
                medication_name=presc.medication_name,
                dosage=presc.dosage,
                frequency=presc.frequency,
                duration=presc.duration,
                instructions=presc.instructions
            )
            db.add(db_presc)
        db.commit()
        db.refresh(db_record)

    return db_record

@router.get("/patient/{patient_id}", response_model=List[MedicalRecordResponse])
def get_patient_medical_history(patient_id: int, db: Session = Depends(get_db)):
    records = db.query(MedicalRecord).filter(MedicalRecord.patient_id == patient_id).all()
    return records