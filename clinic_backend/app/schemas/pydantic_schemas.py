from pydantic import BaseModel, EmailStr
from datetime import date, datetime
from typing import Optional, List

class PatientBase(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None

class PatientCreate(PatientBase):
    pass

class PatientResponse(PatientBase):
    patient_id: int

    class Config:
        from_attributes = True

class AppointmentCreate(BaseModel):
    patient_id: int
    appointment_datetime: datetime
    reason_for_visit: Optional[str] = None

class AppointmentStatusUpdate(BaseModel):
    status: str

class AppointmentResponse(AppointmentCreate):
    appointment_id: int
    status: str

    class Config:
        from_attributes = True

class MedicalRecordCreate(BaseModel):
    appointment_id: int
    patient_id: int
    diagnosis: Optional[str] = None
    clinical_notes: Optional[str] = None

class MedicalRecordResponse(MedicalRecordCreate):
    record_id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class PrescriptionCreate(BaseModel):
    record_id: int
    medication_name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    instructions: Optional[str] = None

class PrescriptionResponse(PrescriptionCreate):
    prescription_id: int

    class Config:
        from_attributes = True