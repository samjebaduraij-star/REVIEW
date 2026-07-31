import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCapas, updateCapaStatus } from '../store/capaSlice';
import { 
  CheckSquare, 
  Clock, 
  CheckCircle2, 
  UserCheck, 
  Calendar, 
  Zap,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function CapaTracker({ onSelectComplaint }) {
  const dispatch = useDispatch();
  const { list: capas, loading } = useSelector((state) => state.capa);

  useEffect(() => {
    dispatch(fetchCapas());
  }, [dispatch]);

  const handleStatusChange = (capaId, newStatus) => {
    dispatch(updateCapaStatus({ capaId, status: newStatus }));
  };

  const statusColumns = ['Proposed', 'In Progress', 'Verified', 'Closed'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
          Corrective & Preventive Action (CAPA) Tracker
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
          ISO 9001 / ISO 13485 quality remediation board tracking assigned action plans to completion.
        </p>
      </div>

      {/* Kanban Board Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
        {statusColumns.map((colStatus) => {
          const items = capas.filter((c) => c.status === colStatus);
          return (
            <div key={colStatus} className="glass-card" style={{ padding: '1.25rem', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: '1rem', minHeight: '500px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {colStatus}
                </h3>
                <span style={{ fontSize: '0.75rem', background: 'var(--bg-primary)', padding: '0.2rem 0.6rem', borderRadius: '10px', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  {items.length}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {items.map((capa) => (
                  <div 
                    key={capa.id} 
                    className="glass-card" 
                    style={{ 
                      padding: '1rem', 
                      background: 'var(--bg-card)', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '0.75rem',
                      borderColor: 'var(--border-color)'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <strong style={{ fontSize: '0.85rem', color: 'var(--accent-primary)' }}>{capa.capa_code}</strong>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{capa.capa_type}</span>
                      </div>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: '1.3' }}>
                        {capa.title}
                      </h4>
                    </div>

                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {capa.action_description}
                    </p>

                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <UserCheck size={12} /> {capa.owner}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={12} /> Target: {capa.target_date || 'TBD'}
                      </div>
                    </div>

                    {/* Quick Move Action */}
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <button 
                        onClick={() => onSelectComplaint(capa.complaint_id)} 
                        style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                      >
                        View Ticket →
                      </button>

                      <select 
                        value={capa.status} 
                        onChange={(e) => handleStatusChange(capa.id, e.target.value)}
                        style={{
                          fontSize: '0.7rem',
                          padding: '0.2rem 0.4rem',
                          background: 'var(--bg-secondary)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '4px'
                        }}
                      >
                        <option value="Proposed">Proposed</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Verified">Verified</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
