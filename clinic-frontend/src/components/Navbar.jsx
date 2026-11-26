import React from 'react';
import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="navbar-container">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '800', color: '#ffffff', boxShadow: '0 0 12px rgba(2, 132, 199, 0.4)' }}>
          🩺
        </div>
        <div>
          <div style={{ fontSize: '16px', fontWeight: '800', color: '#ffffff', letterSpacing: '-0.02em' }}>Clinic Intelligence</div>
          <div style={{ fontSize: '10px', color: '#38bdf8', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Enterprise Operations</div>
        </div>
      </div>

      <nav style={{ display: 'flex', gap: '8px' }}>
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
          Dashboard
        </NavLink>
        <NavLink to="/patients" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
          Patients
        </NavLink>
        <NavLink to="/appointments" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
          Appointments
        </NavLink>
      </nav>
    </header>
  );
}