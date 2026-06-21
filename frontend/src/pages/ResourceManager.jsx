import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { Plus } from 'lucide-react';

const ResourceManager = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const data = await apiFetch('/resources');
        setResources(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, []);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Resource Management</h1>
          <p>Track inventory levels and monitor critical shortages.</p>
        </div>
        <button className="btn btn-primary"><Plus size={16}/> Add Resource</button>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>Name</th>
                <th>Total Qty</th>
                <th>Available Qty</th>
                <th>Unit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" style={{ textAlign: 'center' }}>Loading...</td></tr>
              ) : resources.length === 0 ? (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No resources found.</td></tr>
              ) : (
                resources.map(r => {
                  const shortage = r.available_quantity < (r.total_quantity * 0.1); // Less than 10% available
                  return (
                    <tr key={r.resource_id}>
                      <td>#{r.resource_id}</td>
                      <td>{r.category_name}</td>
                      <td><strong>{r.name}</strong></td>
                      <td>{r.total_quantity.toLocaleString()}</td>
                      <td style={{ color: shortage ? 'var(--danger)' : 'inherit', fontWeight: shortage ? '700' : 'normal' }}>
                        {r.available_quantity.toLocaleString()}
                      </td>
                      <td>{r.unit}</td>
                      <td>
                        {shortage ? <span className="badge badge-danger">Shortage</span> : <span className="badge badge-success">Healthy</span>}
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
  );
};

export default ResourceManager;
