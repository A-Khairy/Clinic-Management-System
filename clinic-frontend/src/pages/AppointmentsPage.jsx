import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Quick Add Patient Modal State
  const [showPatientModal, setShowPatientModal] = useState(false);
  const [newPatient, setNewPatient] = useState({ first_name: '', last_name: '', phone: '' });

  // Medical Records & Prescriptions Modal State
  const [selectedAptForNotes, setSelectedAptForNotes] = useState(null);
  const [currentRecordId, setCurrentRecordId] = useState(null);
  const [medicalRecordData, setMedicalRecordData] = useState({ diagnosis: '', clinical_notes: '' });
  const [prescriptions, setPrescriptions] = useState([]);
  const [newRx, setNewRx] = useState({ medication_name: '', dosage: '', frequency: '', duration: '', instructions: '' });

  const [formData, setFormData] = useState({
    patient_id: '',
    appointment_datetime: '',
    reason_for_visit: ''
  });

  useEffect(() => {
    loadPatients();
    loadAppointments();
  }, []);

  const loadPatients = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patients/`);
      setPatients(response.data);
    } catch (error) {
      console.error('Failed to load patients:', error);
    }
  };

  const loadAppointments = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/appointments/`);
      setAppointments(response.data);
    } catch (error) {
      console.error('Failed to load appointments:', error);
    }
  };

  const getPatientObj = (patientId) => {
    return patients.find(p => (p.patient_id ?? p.id) === patientId) || null;
  };

  const getPatientFullName = (patientId) => {
    const found = getPatientObj(patientId);
    return found ? `${found.first_name} ${found.last_name}` : `Patient #${patientId}`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleQuickAddPatient = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE_URL}/patients/`, newPatient);
      const createdPatient = res.data;
      await loadPatients();
      
      const newId = createdPatient.patient_id ?? createdPatient.id;
      setFormData(prev => ({ ...prev, patient_id: String(newId) }));
      
      setNewPatient({ first_name: '', last_name: '', phone: '' });
      setShowPatientModal(false);
    } catch (error) {
      console.error('Failed to add patient:', error);
      alert('Could not register patient.');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!formData.patient_id) {
      alert('Please select a patient from the dropdown list.');
      return;
    }

    try {
      let datetimeVal = formData.appointment_datetime;
      if (datetimeVal && datetimeVal.length === 16) {
        datetimeVal = `${datetimeVal}:00`;
      }

      const payload = {
        patient_id: Number(formData.patient_id),
        appointment_datetime: datetimeVal,
        reason_for_visit: formData.reason_for_visit || ''
      };

      await axios.post(`${API_BASE_URL}/appointments/`, payload);

      setFormData({ patient_id: '', appointment_datetime: '', reason_for_visit: '' });
      loadAppointments();
    } catch (error) {
      console.error('Submission error:', error.response?.data || error.message);
      alert(`Booking failed: ${JSON.stringify(error.response?.data?.detail || error.message)}`);
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await axios.patch(`${API_BASE_URL}/appointments/${appointmentId}/status`, { status: newStatus });
      loadAppointments();
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update appointment status.');
    }
  };

  // Open Notes Modal & Fetch Medical Record + Prescriptions
  const handleOpenNotesModal = async (apt) => {
    setSelectedAptForNotes(apt);
    const aptId = apt.id ?? apt.appointment_id;
    try {
      const res = await axios.get(`${API_BASE_URL}/medical-records/appointment/${aptId}`);
      if (res.data) {
        setCurrentRecordId(res.data.record_id);
        setMedicalRecordData({
          diagnosis: res.data.diagnosis || '',
          clinical_notes: res.data.clinical_notes || ''
        });
        // Fetch prescriptions linked to this record
        const rxRes = await axios.get(`${API_BASE_URL}/prescriptions/record/${res.data.record_id}`);
        setPrescriptions(rxRes.data);
      } else {
        setCurrentRecordId(null);
        setMedicalRecordData({ diagnosis: '', clinical_notes: '' });
        setPrescriptions([]);
      }
    } catch (error) {
      console.error('Failed to load medical record:', error);
      setCurrentRecordId(null);
      setMedicalRecordData({ diagnosis: '', clinical_notes: '' });
      setPrescriptions([]);
    }
  };

  // Save Medical Record (Diagnosis & Clinical Notes)
  const handleSaveMedicalRecord = async () => {
    if (!selectedAptForNotes) return;
    
    try {
      const aptId = selectedAptForNotes.id ?? selectedAptForNotes.appointment_id;
      const patientId = selectedAptForNotes.patient_id;

      const res = await axios.post(`${API_BASE_URL}/medical-records/`, {
        appointment_id: aptId,
        patient_id: patientId,
        diagnosis: medicalRecordData.diagnosis,
        clinical_notes: medicalRecordData.clinical_notes
      });

      setCurrentRecordId(res.data.record_id);
      alert('Clinical record and notes saved successfully!');
    } catch (error) {
      console.error('Failed to save medical record:', error);
      alert('Error saving clinical notes.');
    }
  };

  // Add Prescription
  const handleAddPrescription = async (e) => {
    e.preventDefault();
    if (!currentRecordId) {
      alert('Please save the clinical record (Diagnosis/Notes) first before adding prescriptions.');
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/prescriptions/`, {
        record_id: currentRecordId,
        ...newRx
      });
      setPrescriptions([...prescriptions, res.data]);
      setNewRx({ medication_name: '', dosage: '', frequency: '', duration: '', instructions: '' });
    } catch (error) {
      console.error('Failed to add prescription:', error);
      alert('Error adding prescription.');
    }
  };

  // Delete Prescription
  const handleDeletePrescription = async (rxId) => {
    try {
      await axios.delete(`${API_BASE_URL}/prescriptions/${rxId}`);
      setPrescriptions(prescriptions.filter(p => p.prescription_id !== rxId));
    } catch (error) {
      console.error('Failed to delete prescription:', error);
    }
  };

  const getStatusStyles = (status) => {
    switch (status) {
      case 'Completed':
        return { bg: '#ecfdf5', text: '#059669', border: '#a7f3d0', dot: '#10b981' };
      case 'Cancelled':
        return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca', dot: '#ef4444' };
      default:
        return { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe', dot: '#3b82f6' };
    }
  };

  const totalCount = appointments.length;
  const scheduledCount = appointments.filter(a => (a.status || 'Scheduled') === 'Scheduled').length;
  const completedCount = appointments.filter(a => a.status === 'Completed').length;
  const cancelledCount = appointments.filter(a => a.status === 'Cancelled').length;

  const scheduledPercent = totalCount > 0 ? (scheduledCount / totalCount) * 100 : 0;
  const completedPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
  const cancelledPercent = totalCount > 0 ? (cancelledCount / totalCount) * 100 : 0;

  const filteredAppointments = appointments.filter(apt => {
    const patientName = getPatientFullName(apt.patient_id).toLowerCase();
    const reason = (apt.reason_for_visit || '').toLowerCase();
    const matchesSearch = patientName.includes(searchTerm.toLowerCase()) || reason.includes(searchTerm.toLowerCase());
    
    const aptStatus = apt.status || 'Scheduled';
    const matchesStatus = statusFilter === 'All' || aptStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div style={{ padding: '24px 32px', maxWidth: '1300px', margin: '0 auto', fontFamily: "'Inter', system-ui, -apple-system, sans-serif", backgroundColor: '#cbd5e1', minHeight: '100vh', color: '#1e293b' }}>
      
      {/* Top Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '20px' }}>
        <div>
          <span style={{ backgroundColor: '#94a3b8', color: '#ffffff', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Clinical Portal</span>
          <h1 style={{ margin: '4px 0 2px', fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>Appointment Command Center</h1>
          <p style={{ margin: 0, color: '#334155', fontSize: '13px' }}>Effortlessly schedule visits, track patient timelines, and analyze real-time clinic metrics.</p>
        </div>
      </div>

      {/* Modern Summary Metric Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div style={{ backgroundColor: '#ffffff', padding: '16px 20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.03)', border: '1px solid #94a3b8', borderTop: '4px solid #0f172a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#64748b', textTransform: 'uppercase' }}>Total</span>
            <div style={{ fontSize: '22px', fontWeight: '800', color: '#0f172a' }}>{totalCount}</div>
          </div>
          <span style={{ fontSize: '18px' }}>📋</span>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '16px 20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.03)', border: '1px solid #94a3b8', borderTop: '4px solid #2563eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#2563eb', textTransform: 'uppercase' }}>Scheduled</span>
            <div style={{ fontSize: '22px', fontWeight: '800', color: '#2563eb' }}>{scheduledCount}</div>
          </div>
          <span style={{ fontSize: '18px' }}>⏳</span>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '16px 20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.03)', border: '1px solid #94a3b8', borderTop: '4px solid #10b981', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#059669', textTransform: 'uppercase' }}>Completed</span>
            <div style={{ fontSize: '22px', fontWeight: '800', color: '#059669' }}>{completedCount}</div>
          </div>
          <span style={{ fontSize: '18px' }}>✅</span>
        </div>

        <div style={{ backgroundColor: '#ffffff', padding: '16px 20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.03)', border: '1px solid #94a3b8', borderTop: '4px solid #ef4444', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#dc2626', textTransform: 'uppercase' }}>Cancelled</span>
            <div style={{ fontSize: '22px', fontWeight: '800', color: '#dc2626' }}>{cancelledCount}</div>
          </div>
          <span style={{ fontSize: '18px' }}>❌</span>
        </div>
      </div>

      {/* Visual Analytics Reporting Card */}
      <div style={{ backgroundColor: '#ffffff', padding: '16px 24px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.03)', border: '1px solid #94a3b8', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <h3 style={{ margin: 0, fontSize: '13px', fontWeight: '750', color: '#0f172a' }}>Visit Status Distribution Analytics</h3>
          <span style={{ fontSize: '11px', fontWeight: '600', color: '#475569' }}>{totalCount} Total Recorded</span>
        </div>

        <div style={{ display: 'flex', height: '8px', width: '100%', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden', gap: '2px', marginBottom: '10px' }}>
          <div style={{ width: `${scheduledPercent}%`, backgroundColor: '#3b82f6' }}></div>
          <div style={{ width: `${completedPercent}%`, backgroundColor: '#10b981' }}></div>
          <div style={{ width: `${cancelledPercent}%`, backgroundColor: '#ef4444' }}></div>
        </div>

        <div style={{ display: 'flex', gap: '20px', fontSize: '12px', fontWeight: '600', color: '#334155' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6' }}></span>Scheduled ({Math.round(scheduledPercent)}%)</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></span>Completed ({Math.round(completedPercent)}%)</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></span>Cancelled ({Math.round(cancelledPercent)}%)</div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '20px' }}>
        
        {/* Schedule Form */}
        <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.03)', border: '1px solid #94a3b8', height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '16px', fontWeight: '750' }}>Schedule Appointment</h2>
            <button
              type="button"
              onClick={() => setShowPatientModal(true)}
              style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: '12px', fontWeight: '700', cursor: 'pointer', padding: 0 }}
            >
              + Quick Add Patient
            </button>
          </div>
          
          <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>Patient Selection</label>
              <select
                name="patient_id"
                value={formData.patient_id}
                onChange={handleInputChange}
                required
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #94a3b8', fontSize: '13px', backgroundColor: '#f8fafc', color: '#0f172a', fontWeight: '500' }}
              >
                <option value="">-- Choose Patient --</option>
                {patients.map(p => {
                  const uniqueId = p.patient_id ?? p.id;
                  return (
                    <option key={uniqueId} value={String(uniqueId)}>
                      {p.first_name} {p.last_name}
                    </option>
                  );
                })}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>Date & Time</label>
              <input
                type="datetime-local"
                name="appointment_datetime"
                value={formData.appointment_datetime}
                onChange={handleInputChange}
                required
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #94a3b8', fontSize: '13px', backgroundColor: '#f8fafc', color: '#0f172a' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>Reason for Visit</label>
              <input
                type="text"
                name="reason_for_visit"
                placeholder="e.g., Routine Checkup"
                value={formData.reason_for_visit}
                onChange={handleInputChange}
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid #94a3b8', fontSize: '13px', backgroundColor: '#f8fafc', color: '#0f172a' }}
              />
            </div>

            <button
              type="submit"
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                padding: '11px 20px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '13px',
                marginTop: '4px',
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.3)'
              }}
            >
              Confirm Appointment
            </button>
          </form>
        </div>

        {/* Directory Table */}
        <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.03)', border: '1px solid #94a3b8', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '16px', fontWeight: '750' }}>Visits Directory</h2>
            
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #94a3b8', fontSize: '12px', width: '140px', backgroundColor: '#f8fafc' }}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ padding: '8px 10px', borderRadius: '8px', border: '1px solid #94a3b8', fontSize: '12px', backgroundColor: '#f8fafc', fontWeight: '600', color: '#334155' }}
              >
                <option value="All">All</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div style={{ overflowX: 'auto', flex: 1 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '11px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '12px 20px' }}>Patient</th>
                  <th style={{ padding: '12px 16px' }}>Date & Time</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 20px' }}>Reason</th>
                  <th style={{ padding: '12px 16px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                      No matching appointments found.
                    </td>
                  </tr>
                ) : (
                  filteredAppointments.map(apt => {
                    const aptId = apt.id ?? apt.appointment_id;
                    const patientObj = getPatientObj(apt.patient_id);
                    const fullName = getPatientFullName(apt.patient_id);
                    const initials = patientObj ? `${patientObj.first_name[0]}${patientObj.last_name[0]}`.toUpperCase() : 'PT';
                    const statusStyle = getStatusStyles(apt.status || 'Scheduled');

                    return (
                      <tr key={aptId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '14px 20px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e0e7ff', color: '#3730a3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '12px', flexShrink: 0 }}>
                              {initials}
                            </div>
                            <div>
                              <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '13px' }}>{fullName}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '14px 16px', color: '#334155', fontWeight: '500', fontSize: '12px' }}>
                          {new Date(apt.appointment_datetime).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 8px', borderRadius: '16px', border: `1px solid ${statusStyle.border}`, backgroundColor: statusStyle.bg }}>
                            <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: statusStyle.dot, marginRight: '6px' }}></span>
                            <select
                              value={apt.status || 'Scheduled'}
                              onChange={(e) => handleStatusChange(aptId, e.target.value)}
                              style={{ background: 'transparent', border: 'none', color: statusStyle.text, fontWeight: '700', fontSize: '11px', cursor: 'pointer', outline: 'none' }}
                            >
                              <option value="Scheduled">Scheduled</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>
                        </td>
                        <td style={{ padding: '14px 20px', color: '#475569', fontSize: '12px' }}>
                          {apt.reason_for_visit || 'N/A'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <button
                            onClick={() => handleOpenNotesModal(apt)}
                            style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#334155', fontSize: '11px', fontWeight: '600', cursor: 'pointer' }}
                          >
                            📝 Chart & Rx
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

      {/* Quick Add Patient Modal */}
      {showPatientModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '16px', width: '360px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: '750', color: '#0f172a' }}>Quick Add Patient</h3>
            <form onSubmit={handleQuickAddPatient} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input
                type="text"
                placeholder="First Name"
                required
                value={newPatient.first_name}
                onChange={(e) => setNewPatient({ ...newPatient, first_name: e.target.value })}
                style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
              <input
                type="text"
                placeholder="Last Name"
                required
                value={newPatient.last_name}
                onChange={(e) => setNewPatient({ ...newPatient, last_name: e.target.value })}
                style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
              <input
                type="text"
                placeholder="Phone Number"
                value={newPatient.phone}
                onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px' }}
              />
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowPatientModal(false)}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#2563eb', color: '#ffffff', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Save Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Comprehensive Medical Records & Prescriptions Modal */}
      {selectedAptForNotes && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, overflowY: 'auto' }}>
          <div style={{ backgroundColor: '#ffffff', padding: '28px', borderRadius: '20px', width: '560px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#0f172a' }}>Clinical Chart & Prescriptions</h3>
                <span style={{ fontSize: '12px', color: '#64748b' }}>Appointment #{selectedAptForNotes.id ?? selectedAptForNotes.appointment_id}</span>
              </div>
              <button onClick={() => setSelectedAptForNotes(null)} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#64748b' }}>✕</button>
            </div>
            
            {/* Medical Record Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '4px' }}>Diagnosis</label>
                <input
                  type="text"
                  placeholder="e.g., Acute Bronchitis"
                  value={medicalRecordData.diagnosis}
                  onChange={(e) => setMedicalRecordData({ ...medicalRecordData, diagnosis: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '4px' }}>Clinical Notes</label>
                <textarea
                  rows="3"
                  placeholder="Enter observation notes..."
                  value={medicalRecordData.clinical_notes}
                  onChange={(e) => setMedicalRecordData({ ...medicalRecordData, clinical_notes: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                />
              </div>

              <button
                type="button"
                onClick={handleSaveMedicalRecord}
                style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#ffffff', fontSize: '12px', fontWeight: '700', cursor: 'pointer', alignSelf: 'flex-start' }}
              >
                Save Clinical Notes
              </button>
            </div>

            {/* Prescriptions Section */}
            <div>
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '750', color: '#0f172a' }}>Prescribed Medications</h4>
              
              {prescriptions.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {prescriptions.map(rx => (
                    <div key={rx.prescription_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '13px' }}>
                      <div>
                        <strong style={{ color: '#0f172a' }}>{rx.medication_name}</strong> - {rx.dosage} ({rx.frequency}) for {rx.duration}
                        {rx.instructions && <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>Instructions: {rx.instructions}</div>}
                      </div>
                      <button
                        onClick={() => handleDeletePrescription(rx.prescription_id)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '14px', fontWeight: '700' }}
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '16px' }}>No prescriptions added for this visit yet.</p>
              )}

              {/* Add Prescription Mini-Form */}
              <form onSubmit={handleAddPrescription} style={{ backgroundColor: '#f1f5f9', padding: '14px', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <span style={{ fontSize: '12px', fontWeight: '700', color: '#334155' }}>Add New Prescription</span>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Medication Name"
                    required
                    value={newRx.medication_name}
                    onChange={(e) => setNewRx({ ...newRx, medication_name: e.target.value })}
                    style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#fff' }}
                  />
                  <input
                    type="text"
                    placeholder="Dosage (e.g. 500mg)"
                    value={newRx.dosage}
                    onChange={(e) => setNewRx({ ...newRx, dosage: e.target.value })}
                    style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#fff' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Frequency (e.g. Twice daily)"
                    value={newRx.frequency}
                    onChange={(e) => setNewRx({ ...newRx, frequency: e.target.value })}
                    style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#fff' }}
                  />
                  <input
                    type="text"
                    placeholder="Duration (e.g. 7 days)"
                    value={newRx.duration}
                    onChange={(e) => setNewRx({ ...newRx, duration: e.target.value })}
                    style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#fff' }}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Special Instructions (Optional)"
                  value={newRx.instructions}
                  onChange={(e) => setNewRx({ ...newRx, instructions: e.target.value })}
                  style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '12px', backgroundColor: '#fff' }}
                />
                <button
                  type="submit"
                  style={{ padding: '8px 14px', borderRadius: '6px', border: 'none', backgroundColor: '#2563eb', color: '#ffffff', fontSize: '12px', fontWeight: '700', cursor: 'pointer', alignSelf: 'flex-end' }}
                >
                  + Add Medication
                </button>
              </form>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button
                type="button"
                onClick={() => setSelectedAptForNotes(null)}
                style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
              >
                Done / Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}