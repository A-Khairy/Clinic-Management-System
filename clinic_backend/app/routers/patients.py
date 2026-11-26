from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.domain_models import Patient
from app.schemas.pydantic_schemas import PatientCreate, PatientResponse

router = APIRouter()

@router.post("/", response_model=PatientResponse, status_code=status.HTTP_201_CREATED)
def create_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    # Check if a patient with this phone number already exists
    existing_patient = db.query(Patient).filter(Patient.phone == patient.phone).first()
    if existing_patient:
        raise HTTPException(status_code=400, detail="A patient with this phone number is already registered.")
    
    db_patient = Patient(**patient.model_dump())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@router.get("/", response_model=List[PatientResponse])
def get_patients(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    patients = db.query(Patient).offset(skip).limit(limit).all()
    return patients