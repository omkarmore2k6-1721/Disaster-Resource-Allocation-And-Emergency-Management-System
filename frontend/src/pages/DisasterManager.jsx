import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { Plus } from 'lucide-react';

const DisasterManager = () => {
  const [disasters, setDisasters] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDisasters = async () => {
      try {
        const data = await apiFetch('/disasters');
        setDisasters(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDisasters();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Disaster Management</h1>
          <p>Create, update, and monitor disaster events.</p>
        </div>
        <button className="btn btn-primary"><Plus size={16}/> Declare Disaster</button>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Type</th>
                <th>Location</th>
                <th>Severity</th>
                <th>Start Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{ textAlign: 'center' }}>Loading...</td></tr>
              ) : disasters.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No disasters found.</td></tr>
              ) : (
                disasters.map(d => (
                  <tr key={d.disaster_id}>
                    <td>#{d.disaster_id}</td>
                    <td><strong>{d.name}</strong></td>
                    <td>{d.type}</td>
                    <td>{d.location}</td>
                    <td>
                      <span className={`badge badge-${d.severity === 'Critical' || d.severity === 'High' ? 'danger' : d.severity === 'Medium' ? 'warning' : 'success'}`}>
                        {d.severity}
                      </span>
                    </td>
                    <td>{new Date(d.start_date).toLocaleDateString()}</td>
                    <td>
                      {d.is_active ? <span className="badge badge-danger">Active</span> : <span className="badge badge-success">Resolved</span>}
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

export default DisasterManager;
