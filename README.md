# Clinic Management System

A full-stack clinical operations and patient registry application built with **FastAPI**, **SQLAlchemy**, **PostgreSQL**, and **React (Vite)**.

## Architecture & Tech Stack

* **Backend (`clinic_backend/`)**: Python, FastAPI, SQLAlchemy ORM, Pydantic, `python-dotenv`, and PostgreSQL (`psycopg2-binary`).
* **Frontend (`clinic-frontend/`)**: React, Vite, and JavaScript with a dark clinical enterprise interface.
* **Repository**: Monorepo housing both the REST API service and the client application (`https://github.com/A-Khairy/Clinic-Management-System.git`).

## Project Structure

```text
clinic-management-system/
├── clinic_backend/
│   ├── app/              # FastAPI application, models, schemas, routes, and DB config
│   ├── requirements.txt  # Pinned Python dependencies
│   └── .env              # Local environment variables (git-ignored)
├── clinic-frontend/
│   ├── src/
│   │   ├── components/   # Shared UI components (e.g., Navbar)
│   │   └── pages/        # Dashboard, Patients, and Appointments views
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md

Features
Patient Registry: Add patients, search/filter records, view demographics/ages, and manage clinical directory data.

Appointments & Dashboard: Navigate across dashboard metrics, patient records, and appointment scheduling pages.

Relational Persistence: SQLAlchemy models backed by PostgreSQL with environment-driven configuration.

Local Setup & Running
Prerequisites
Python 3.10+ (environment built with Python 3.12)

Node.js & npm

PostgreSQL running locally or remotely


1. Backend Setup
cd clinic_backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

Create a .env file inside clinic_backend/ with your database connection settings (for example, DATABASE_URL).

Start the FastAPI development server from clinic_backend/ (adjust the module path if your FastAPI app instance lives under a specific file inside app/, such as app.main:app):
uvicorn app.main:app --reload

2. Frontend Setup
Open a second terminal and run:

PowerShell
cd clinic-frontend
npm install
npm run dev
Frontend URL: http://localhost:5173

Backend API URL: http://127.0.0.1:8000 (interactive Swagger docs typically available at /docs)