import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import PatientsPage from './pages/PatientsPage'; // Put your patient table/form code here
import AppointmentsPage from './pages/AppointmentsPage';

function App() {
  return (
    <Router>
      <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', minHeight: '100vh', background: '#f4f7f6' }}>
        <Navbar />
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '1rem' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;