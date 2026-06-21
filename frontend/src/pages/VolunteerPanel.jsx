import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { Truck } from 'lucide-react';

const VolunteerPanel = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVolunteers = async () => {
    try {
      const data = await apiFetch('/volunteers');
      setVolunteers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVolunteers();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await apiFetch(`/volunteers/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      });
      fetchVolunteers();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Volunteer Panel</h1>
          <p>Track assignments, availability, and dispatch statuses.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Vol ID</th>
                <th>Username</th>
                <th>Skills</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ textAlign: 'center' }}>Loading...</td></tr>
              ) : volunteers.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No volunteers found.</td></tr>
              ) : (
                volunteers.map(v => (
                  <tr key={v.volunteer_id}>
                    <td>#{v.volunteer_id}</td>
                    <td><strong>{v.username}</strong></td>
                    <td>{v.skills}</td>
                    <td>
                      <span className={`badge badge-${v.availability_status === 'Available' ? 'success' : v.availability_status === 'Busy' ? 'warning' : 'danger'}`}>
                        {v.availability_status}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn" style={{ background: 'var(--panel-border)', color: 'white' }} onClick={() => updateStatus(v.volunteer_id, 'Available')}>Set Available</button>
                      <button className="btn" style={{ background: 'var(--panel-border)', color: 'white' }} onClick={() => updateStatus(v.volunteer_id, 'Busy')}>Set Busy</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VolunteerPanel;
