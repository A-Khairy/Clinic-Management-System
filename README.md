# Clinic Management System

Full-stack clinic operations and patient registry app built with **FastAPI**, **SQLAlchemy**, **PostgreSQL**, and **React (Vite)**.

## Tech Stack

- **Backend:** FastAPI, SQLAlchemy, Pydantic, `psycopg2-binary`, PostgreSQL
- **Frontend:** React, Vite, JavaScript[cite: 12]

## Structure

- `clinic_backend/` — FastAPI app, SQLAlchemy models, DB config, and `requirements.txt`[cite: 12]
- `clinic-frontend/` — React + Vite UI (`Dashboard`, `Patients`, `Appointments`, `Navbar`)[cite: 12]

## Run Locally

### Backend

```powershell
cd clinic_backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload

Frontend : 
PowerShell
cd clinic-frontend
npm install
npm run dev

