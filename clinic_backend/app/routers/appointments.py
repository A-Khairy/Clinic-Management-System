from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.domain_models import Appointment, Patient
from app.schemas.pydantic_schemas import AppointmentCreate, AppointmentResponse

router = APIRouter()

@router.post("/", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
def book_appointment(appointment: AppointmentCreate, db: Session = Depends(get_db)):
    # Verify that the patient exists
    patient = db.query(Patient).filter(Patient.patient_id == appointment.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found.")
    
    # Check if the datetime slot is already booked
    existing_slot = db.query(Appointment).filter(Appointment.appointment_datetime == appointment.appointment_datetime).first()
    if existing_slot:
        raise HTTPException(status_code=400, detail="This appointment time slot is already booked.")

    db_appointment = Appointment(**appointment.model_dump())
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    return db_appointment

@router.get("/", response_model=List[AppointmentResponse])
def get_appointments(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    appointments = db.query(Appointment).offset(skip).limit(limit).all()
    return appointments