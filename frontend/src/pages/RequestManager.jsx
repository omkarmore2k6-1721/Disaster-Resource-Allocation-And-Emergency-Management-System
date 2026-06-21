import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { CheckCircle, XCircle, Send } from 'lucide-react';

const RequestManager = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPendingRequests = async () => {
    try {
      const data = await apiFetch('/requests/pending');
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const handleAction = async (id, actionStr) => {
    try {
      if (actionStr === 'Allocate') {
        // We will assign a dummy volunteer ID for the prototype (e.g. volunteer_id: 1)
        // In a full UI, a modal would pop up asking to select an available volunteer.
        await apiFetch('/allocation', {
          method: 'POST',
          body: JSON.stringify({ request_id: id, volunteer_id: 1 })
        });
        alert('Resources Allocated Successfully!');
      } else {
        await apiFetch(`/requests/${id}/status`, {
          method: 'PUT',
          body: JSON.stringify({ status: actionStr })
        });
        alert(`Request ${actionStr}`);
      }
      fetchPendingRequests();
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Request Management</h1>
          <p>Review victim needs, approve dispatch, and allocate resources securely.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Req ID</th>
                <th>Victim</th>
                <th>Disaster</th>
                <th>Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" style={{ textAlign: 'center' }}>Loading...</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No pending requests.</td></tr>
              ) : (
                requests.map(r => (
                  <tr key={r.request_id}>
                    <td>#{r.request_id}</td>
                    <td>{r.first_name} {r.last_name}</td>
                    <td>{r.disaster_name}</td>
                    <td>{new Date(r.requested_date).toLocaleDateString()}</td>
                    <td><span className="badge badge-warning">{r.status}</span></td>
                    <td style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button className="btn btn-primary" onClick={() => handleAction(r.request_id, 'Allocate')} title="Allocate Resources">
                        <Send size={14} /> Allocate
                      </button>
                      <button className="btn btn-success" onClick={() => handleAction(r.request_id, 'Approved')} title="Approve Only">
                        <CheckCircle size={14} />
                      </button>
                      <button className="btn btn-danger" onClick={() => handleAction(r.request_id, 'Rejected')} title="Reject">
                        <XCircle size={14} />
                      </button>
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

export default RequestManager;
