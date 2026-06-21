import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { Activity, Users, Package, AlertCircle, Home } from 'lucide-react';

const DataCard = ({ title, value, icon: Icon, colorClass }) => (
  <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
    <div className={`badge badge-${colorClass}`} style={{ padding: '1rem', borderRadius: 'var(--radius-lg)' }}>
      <Icon size={32} />
    </div>
    <div>
      <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{title}</h3>
      <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-main)', marginTop: '0.2rem' }}>{value}</div>
    </div>
  </div>
);

const Dashboard = () => {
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

  if (loading) return <div>Loading dashboard...</div>;
  if (!data) return <div>Error loading data.</div>;

  // Aggregate metrics
  const activeDisasters = data.disasters.length;
  const totalVictims = data.disasters.reduce((acc, curr) => acc + curr.victim_count, 0);
  const totalResourcesAvailable = data.resources.reduce((acc, curr) => acc + curr.available_quantity, 0);
  
  const totalCapacity = data.shelters.reduce((acc, curr) => acc + curr.capacity, 0);
  const totalOccupancy = data.shelters.reduce((acc, curr) => acc + curr.current_occupancy, 0);
  const occupancyRate = totalCapacity ? Math.round((totalOccupancy / totalCapacity) * 100) : 0;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Command Center</h1>
          <p>Real-time overview of active emergency operations.</p>
        </div>
      </div>

      <div className="grid-cards">
        <DataCard title="Active Disasters" value={activeDisasters} icon={Activity} colorClass="danger" />
        <DataCard title="Total Victims" value={totalVictims.toLocaleString()} icon={Users} colorClass="warning" />
        <DataCard title="Available Resources" value={totalResourcesAvailable.toLocaleString()} icon={Package} colorClass="primary" />
        <DataCard title="Shelter Occupancy" value={`${occupancyRate}%`} icon={Home} colorClass={occupancyRate > 90 ? 'danger' : 'success'} />
      </div>

      <div className="glass-panel" style={{ padding: '2rem', marginTop: '2rem' }}>
        <h2>Active Disasters Breakdown</h2>
        <div className="table-container" style={{ marginTop: '1.5rem' }}>
          <table>
            <thead>
              <tr>
                <th>Disaster</th>
                <th>Victims Affected</th>
                <th>Requests Filed</th>
                <th>Resources Consumed</th>
              </tr>
            </thead>
            <tbody>
              {data.disasters.map((d, i) => (
                <tr key={i}>
                  <td><strong>{d.disaster_name}</strong></td>
                  <td>{d.victim_count}</td>
                  <td>{d.request_count}</td>
                  <td>{d.resource_usage} items</td>
                </tr>
              ))}
              {data.disasters.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No active disasters at this time.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
