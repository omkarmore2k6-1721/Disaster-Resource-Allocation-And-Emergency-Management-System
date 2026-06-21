import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { BarChart, Activity, Shield } from 'lucide-react';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await apiFetch('/dashboard');
        setData(result);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div>Loading analytics...</div>;
  if (!data) return <div>Error loading data.</div>;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Deep Analytics</h1>
          <p>Detailed breakdown of resource consumption and shelter usage.</p>
        </div>
      </div>

      <div className="grid-cards">
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--primary)' }}>
            <BarChart /> Resource Consumption
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.resources.slice(0, 5).map(r => (
              <li key={r.resource_name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                  <span>{r.resource_name}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{r.total_allocation_quantity} allocated</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'var(--panel-border)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min((r.total_allocation_quantity / (r.available_quantity + r.total_allocation_quantity + 1)) * 100, 100)}%`, height: '100%', background: 'var(--primary)' }}></div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--success)' }}>
            <Shield /> Shelter Usage
          </h3>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.shelters.slice(0, 5).map(s => (
              <li key={s.shelter_name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                  <span>{s.shelter_name} ({s.location})</span>
                  <span style={{ color: s.occupancy_percentage > 90 ? 'var(--danger)' : 'var(--text-muted)' }}>{s.occupancy_percentage}% Full</span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'var(--panel-border)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${s.occupancy_percentage}%`, height: '100%', background: s.occupancy_percentage > 90 ? 'var(--danger)' : 'var(--success)' }}></div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
