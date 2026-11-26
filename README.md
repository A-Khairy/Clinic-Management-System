# Clinic Management System

![Python 3.12](https://img.shields.io/badge/Python-3.12-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791)
![React](https://img.shields.io/badge/React-Vite-61DAFB)

A full-stack clinical operations and patient registry application built with **FastAPI**, **SQLAlchemy**, **PostgreSQL**, and **React (Vite)**. Designed to manage patient records, appointments, and clinic workflows through a RESTful API and a dark enterprise UI.

## Core Technical Features

- **RESTful Backend API:** FastAPI endpoints backed by SQLAlchemy ORM models, Pydantic validation, and PostgreSQL persistence.
- **Patient & Appointment Workflows:** Dedicated views for dashboard overview, patient registry management, and appointment scheduling.
- **Monorepo Structure:** Organized into `clinic_backend/` (FastAPI service, `app/`, and `requirements.txt`) and `clinic-frontend/` (React + Vite client).
- **Environment Isolation:** Uses `.env` for local configuration and `.gitignore` to keep virtual environments, build artifacts, and secrets out of version control.

## Getting Started

### 1. Clone & Set Up Backend Virtual Environment

```powershell
git clone [https://github.com/A-Khairy/Clinic-Management-System.git](https://github.com/A-Khairy/Clinic-Management-System.git)
cd Clinic-Management-System/clinic_backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (PowerShell):**

```powershell
.\venv\Scripts\Activate.ps1
```

- **macOS / Linux:**

```bash
source venv/bin/activate
```

Install backend dependencies:

```powershell
pip install -r requirements.txt
```

### 2. Configure Environment & Run Backend

Create a `.env` file inside `clinic_backend/` with your PostgreSQL connection settings, then start the FastAPI server from `clinic_backend/`:

```powershell
uvicorn app.main:app --reload
```

### 3. Set Up & Run Frontend

Open a new terminal from the repository root (`Clinic-Management-System`):

```powershell
cd clinic-frontend
npm install
npm run dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://127.0.0.1:8000`