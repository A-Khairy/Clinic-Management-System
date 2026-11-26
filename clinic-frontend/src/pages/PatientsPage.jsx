import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selected Patient for Full Details / Edit Modal
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  // New Patient Form State
  const [patientForm, setPatientForm] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: 'Male',
    phone: '',
    email: '',
    address: ''
  });

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patients/`);
      setPatients(response.data);
    } catch (error) {
      console.error('Failed to load patients:', error);
    }
  };

  const calculateAge = (dob) => {
    const birthValue = dob || selectedPatient?.date_of_birth || selectedPatient?.dateOfBirth;
    if (!birthValue) return 'N/A';
    const birthDate = new Date(birthValue);
    if (isNaN(birthDate.getTime())) return 'N/A';
    
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} yrs`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPatientForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        first_name: patientForm.first_name,
        last_name: patientForm.last_name,
        date_of_birth: patientForm.date_of_birth || null,
        gender: patientForm.gender || null,
        phone: patientForm.phone || null,
        email: patientForm.email || null,
        address: patientForm.address || null,
      };

      await axios.post(`${API_BASE_URL}/patients/`, payload);
      setPatientForm({
        first_name: '',
        last_name: '',
        date_of_birth: '',
        gender: 'Male',
        phone: '',
        email: '',
        address: ''
      });
      loadPatients();
    } catch (error) {
      console.error('Failed to register patient:', error);
      alert('Error registering patient.');
    }
  };

  const handleOpenDetails = (patient) => {
    setSelectedPatient(patient);
    setEditForm(patient);
    setIsEditing(false);
  };

  const handleUpdatePatient = async (e) => {
    e.preventDefault();
    try {
      const pId = editForm.patient_id ?? editForm.id;
      
      const payload = {
        first_name: editForm.first_name,
        last_name: editForm.last_name,
        date_of_birth: editForm.date_of_birth || null,
        gender: editForm.gender || null,
        phone: editForm.phone || null,
        email: editForm.email || null,
        address: editForm.address || null,
      };

      await axios.put(`${API_BASE_URL}/patients/${pId}`, payload);
      setIsEditing(false);
      loadPatients();
      setSelectedPatient(editForm);
    } catch (error) {
      console.error('Failed to update patient:', error);
      alert('Error updating patient details.');
    }
  };

  const filteredPatients = patients.filter(p => {
    const fullName = `${p.first_name} ${p.last_name}`.toLowerCase();
    const phone = (p.phone || '').toLowerCase();
    const email = (p.email || '').toLowerCase();
    return fullName.includes(searchTerm.toLowerCase()) || phone.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
  });

  const maleCount = patients.filter(p => p.gender === 'Male').length;
  const femaleCount = patients.filter(p => p.gender === 'Female').length;

  return (
    <div className="app-viewport">
      
      {/* Header & Overview Stats */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span className="live-dot" />
              <span style={{ color: '#94a3b8', fontSize: '11px', fontWeight: '800', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                Enterprise Clinical Intelligence Platform
              </span>
            </div>
            <h1 style={{ margin: '0 0 4px', fontSize: '24px', fontWeight: '800', letterSpacing: '-0.03em', color: '#ffffff' }}>
              Patient Registry Directory
            </h1>
            <p style={{ margin: 0, color: '#94a3b8', fontSize: '12px', fontWeight: '500' }}>
              Real-time electronic health records, demography tracking, and automated patient intake.
            </p>
          </div>

          <div className="breathing-badge" style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ fontSize: '10px', fontWeight: '700', color: '#cbd5e1', textTransform: 'uppercase' }}>System Status</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '800', color: '#38bdf8' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#38bdf8' }} /> Operational
            </div>
          </div>
        </div>

        {/* Quick KPI Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          <div className="enterprise-card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Active Patients</div>
              <div style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a', marginTop: '2px' }}>{patients.length}</div>
            </div>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '800' }}>
              👥
            </div>
          </div>

          <div className="enterprise-card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Demographics Split</div>
              <div style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a', marginTop: '4px', display: 'flex', gap: '10px' }}>
                <span style={{ color: '#0284c7' }}>Male: {maleCount}</span>
                <span style={{ color: '#ec4899' }}>Female: {femaleCount}</span>
              </div>
            </div>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '800' }}>
              📊
            </div>
          </div>

          <div className="enterprise-card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '10px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Database Health</div>
              <div style={{ fontSize: '13px', fontWeight: '800', color: '#16a34a', marginTop: '4px' }}>PostgreSQL Connected</div>
            </div>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: '800' }}>
              ⚡
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gap: '20px', width: '100%' }}>
        
        {/* Register Patient Form Card */}
        <div className="enterprise-card" style={{ padding: '20px', height: 'fit-content' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', paddingBottom: '10px', borderBottom: '1px solid #e2e8f0' }}>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '15px', fontWeight: '800' }}>New Patient Intake</h2>
            <span style={{ fontSize: '10px', backgroundColor: '#e0f2fe', color: '#0284c7', padding: '3px 8px', borderRadius: '6px', fontWeight: '700' }}>Fast Onboarding</span>
          </div>
          
          <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <label style={{ fontSize: '10px', fontWeight: '700', color: '#475569' }}>First Name *</label>
                <input
                  className="custom-input"
                  type="text"
                  name="first_name"
                  required
                  placeholder="John"
                  value={patientForm.first_name}
                  onChange={handleInputChange}
                  style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#f8fafc', color: '#0f172a', boxSizing: 'border-box', width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <label style={{ fontSize: '10px', fontWeight: '700', color: '#475569' }}>Last Name *</label>
                <input
                  className="custom-input"
                  type="text"
                  name="last_name"
                  required
                  placeholder="Doe"
                  value={patientForm.last_name}
                  onChange={handleInputChange}
                  style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#f8fafc', color: '#0f172a', boxSizing: 'border-box', width: '100%' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <label style={{ fontSize: '10px', fontWeight: '700', color: '#475569' }}>Date of Birth</label>
                <input
                  className="custom-input"
                  type="date"
                  name="date_of_birth"
                  value={patientForm.date_of_birth}
                  onChange={handleInputChange}
                  style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#f8fafc', color: '#0f172a', boxSizing: 'border-box', width: '100%' }}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <label style={{ fontSize: '10px', fontWeight: '700', color: '#475569' }}>Gender</label>
                <select
                  className="custom-input"
                  name="gender"
                  value={patientForm.gender}
                  onChange={handleInputChange}
                  style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#f8fafc', color: '#0f172a', boxSizing: 'border-box', width: '100%' }}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <label style={{ fontSize: '10px', fontWeight: '700', color: '#475569' }}>Phone Number</label>
              <input
                className="custom-input"
                type="text"
                name="phone"
                placeholder="+20 100 000 0000"
                value={patientForm.phone}
                onChange={handleInputChange}
                style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#f8fafc', color: '#0f172a', boxSizing: 'border-box', width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <label style={{ fontSize: '10px', fontWeight: '700', color: '#475569' }}>Email Address</label>
              <input
                className="custom-input"
                type="email"
                name="email"
                placeholder="patient@example.com"
                value={patientForm.email}
                onChange={handleInputChange}
                style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#f8fafc', color: '#0f172a', boxSizing: 'border-box', width: '100%' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <label style={{ fontSize: '10px', fontWeight: '700', color: '#475569' }}>Address</label>
              <textarea
                className="custom-input"
                name="address"
                rows="2"
                placeholder="Street address, City, District"
                value={patientForm.address}
                onChange={handleInputChange}
                style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#f8fafc', color: '#0f172a', fontFamily: 'inherit', boxSizing: 'border-box', width: '100%' }}
              />
            </div>

            <button
              className="enterprise-card"
              type="submit"
              style={{
                backgroundColor: '#0284c7',
                color: '#ffffff',
                border: 'none',
                padding: '10px',
                borderRadius: '10px',
                cursor: 'pointer',
                fontWeight: '800',
                fontSize: '12px',
                marginTop: '4px',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.35)'
              }}
            >
              + Register Patient Profile
            </button>
          </form>
        </div>

        {/* Patients Table Card */}
        <div className="enterprise-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', backgroundColor: '#ffffff' }}>
            <div>
              <h2 style={{ margin: '0 0 2px', color: '#0f172a', fontSize: '15px', fontWeight: '800' }}>Active Patient Directory</h2>
              <span style={{ fontSize: '11px', color: '#64748b' }}>Search and manage electronic health records</span>
            </div>
            
            <input
              className="custom-input"
              type="text"
              placeholder="🔍 Search name, phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '12px', width: '180px', backgroundColor: '#f8fafc', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ overflowX: 'auto', flex: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '12px 16px' }}>Patient</th>
                  <th style={{ padding: '12px 12px' }}>Age</th>
                  <th style={{ padding: '12px 12px' }}>Gender</th>
                  <th style={{ padding: '12px 12px' }}>Phone</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '12px' }}>
                      No patients match your search criteria.
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map(p => {
                    const pId = p.patient_id ?? p.id;
                    const initials = `${p.first_name[0]}${p.last_name[0]}`.toUpperCase();
                    return (
                      <tr key={pId} className="table-row-hover" style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '34px', height: '34px', borderRadius: '10px', backgroundColor: '#e0f2fe', color: '#0284c7', border: '1px solid #bae6fd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '12px', flexShrink: 0 }}>
                              {initials}
                            </div>
                            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '12px' }}>{p.first_name} {p.last_name}</div>
                              <div style={{ fontSize: '10px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.email || 'No email'}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 12px', color: '#1e293b', fontWeight: '600', fontSize: '11px' }}>
                          <span style={{ backgroundColor: '#f1f5f9', padding: '3px 6px', borderRadius: '6px', color: '#334155' }}>
                            {calculateAge(p.date_of_birth)}
                          </span>
                        </td>
                        <td style={{ padding: '12px 12px', color: '#475569', fontSize: '11px' }}>
                          {p.gender || 'N/A'}
                        </td>
                        <td style={{ padding: '12px 12px', color: '#334155', fontWeight: '500', fontSize: '11px' }}>
                          {p.phone || 'N/A'}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button
                            onClick={() => handleOpenDetails(p)}
                            style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#0284c7', fontSize: '11px', fontWeight: '800', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}
                          >
                            👁️ View
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>

      {/* Patient Profile Modal */}
      {selectedPatient && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '24px', width: '460px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)', border: '1px solid #cbd5e1' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>
                {isEditing ? 'Edit Patient Profile' : 'Patient 360° Profile'}
              </h3>
              <button onClick={() => setSelectedPatient(null)} style={{ background: '#f1f5f9', border: 'none', width: '30px', height: '30px', borderRadius: '50%', fontSize: '14px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>

            {!isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
                <div style={{ backgroundColor: '#f8fafc', padding: '14px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontWeight: '800', fontSize: '16px', color: '#0f172a', marginBottom: '2px' }}>
                    {selectedPatient.first_name} {selectedPatient.last_name}
                  </div>
                  <div style={{ color: '#0284c7', fontSize: '12px', fontWeight: '750' }}>Patient ID: #{selectedPatient.patient_id ?? selectedPatient.id}</div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', backgroundColor: '#ffffff', padding: '4px' }}>
                  <div><strong style={{ color: '#64748b' }}>Age:</strong> <div style={{ color: '#0f172a', fontWeight: '750' }}>{calculateAge(selectedPatient.date_of_birth)}</div></div>
                  <div><strong style={{ color: '#64748b' }}>Gender:</strong> <div style={{ color: '#0f172a', fontWeight: '750' }}>{selectedPatient.gender || 'N/A'}</div></div>
                  <div><strong style={{ color: '#64748b' }}>Phone:</strong> <div style={{ color: '#0f172a', fontWeight: '750' }}>{selectedPatient.phone || 'N/A'}</div></div>
                  <div><strong style={{ color: '#64748b' }}>Email:</strong> <div style={{ color: '#0f172a', fontWeight: '750' }}>{selectedPatient.email || 'N/A'}</div></div>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '10px' }}>
                  <strong style={{ color: '#64748b' }}>Address:</strong>
                  <div style={{ color: '#334155', marginTop: '4px', fontWeight: '500' }}>{selectedPatient.address || 'No address recorded.'}</div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '14px' }}>
                  <button
                    onClick={() => setIsEditing(true)}
                    style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', backgroundColor: '#0284c7', color: '#ffffff', fontSize: '12px', fontWeight: '800', cursor: 'pointer', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)' }}
                  >
                    ✏️ Edit Profile
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>First Name</label>
                    <input
                      className="custom-input"
                      type="text"
                      value={editForm.first_name || ''}
                      onChange={(e) => setEditForm({ ...editForm, first_name: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Last Name</label>
                    <input
                      className="custom-input"
                      type="text"
                      value={editForm.last_name || ''}
                      onChange={(e) => setEditForm({ ...editForm, last_name: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Date of Birth</label>
                    <input
                      className="custom-input"
                      type="date"
                      value={editForm.date_of_birth ? editForm.date_of_birth.split('T')[0] : ''}
                      onChange={(e) => setEditForm({ ...editForm, date_of_birth: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Gender</label>
                    <select
                      className="custom-input"
                      value={editForm.gender || 'Male'}
                      onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })}
                      style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#fff', boxSizing: 'border-box' }}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Phone</label>
                  <input
                    className="custom-input"
                    type="text"
                    value={editForm.phone || ''}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Email</label>
                  <input
                    className="custom-input"
                    type="email"
                    value={editForm.email || ''}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11px', fontWeight: '700', color: '#475569' }}>Address</label>
                  <textarea
                    className="custom-input"
                    rows="2"
                    value={editForm.address || ''}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '12px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    style={{ padding: '8px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ padding: '8px 14px', borderRadius: '10px', border: 'none', backgroundColor: '#0284c7', color: '#ffffff', fontSize: '12px', fontWeight: '800', cursor: 'pointer' }}
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}