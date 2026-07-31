import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAnalytics } from '../store/analyticsSlice';
import { fetchComplaints } from '../store/complaintsSlice';
import { 
  AlertOctagon, 
  CheckCircle2, 
  Copy, 
  ShieldAlert, 
  Activity, 
  TrendingUp, 
  ArrowRight,
  FileCheck,
  Zap
} from 'lucide-react';

export default function ExecutiveDashboard({ setActiveTab, onSelectComplaint }) {
  const dispatch = useDispatch();
  const { metrics } = useSelector((state) => state.analytics);
  const { list: complaints } = useSelector((state) => state.complaints);

  useEffect(() => {
    dispatch(fetchAnalytics());
    dispatch(fetchComplaints());
  }, [dispatch]);

  const recentCritical = complaints.filter(c => c.risk_level === 'Critical' || c.priority?.includes('P1')).slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header Banner */}
      <div className="glass-card" style={{ padding: '2rem', background: 'linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(168,85,247,0.1) 100%)', borderColor: 'rgba(99,102,241,0.3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(99,102,241,0.2)', color: '#818cf8', padding: '0.2rem 0.65rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.75rem' }}>
              <Zap size={14} /> AI AGENT ORCHESTRATION ACTIVE
            </div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.4rem' }}>
              Customer Complaint Intelligence Hub
            </h1>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '650px', fontSize: '0.92rem' }}>
              Automated LangGraph workflows for real-time completeness evaluation, semantic duplicate detection, failure mode 5-Whys root cause analysis, and ISO-compliant CAPA recommendation.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary" onClick={() => setActiveTab('wizard')}>
              <Zap size={16} /> New AI Complaint Intake
            </button>
            <button className="btn btn-secondary" onClick={() => setActiveTab('complaints')}>
              View All Complaints
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div className="stat-header">
            <span>Total Complaints</span>
            <Activity size={18} color="var(--accent-primary)" />
          </div>
          <div className="stat-value">{metrics?.total_complaints ?? '--'}</div>
          <div className="stat-sub">Across all product categories</div>
        </div>

        <div className="glass-card stat-card" style={{ borderColor: 'rgba(239, 68, 68, 0.3)' }}>
          <div className="stat-header">
            <span>Critical Risk Alerts</span>
            <AlertOctagon size={18} color="var(--danger)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>
            {metrics?.critical_risk_count ?? '--'}
          </div>
          <div className="stat-sub">{metrics?.regulatory_count ?? 0} Regulatory MDR Reportable</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <span>Avg AI Completeness</span>
            <FileCheck size={18} color="var(--success)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {metrics?.avg_completeness ? `${metrics.avg_completeness}%` : '--'}
          </div>
          <div className="stat-sub">Automated completeness check</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <span>Duplicate Rate</span>
            <Copy size={18} color="var(--warning)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {metrics?.duplicate_rate ? `${metrics.duplicate_rate}%` : '--'}
          </div>
          <div className="stat-sub">Semantic cosine vector clusters</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-header">
            <span>Active CAPAs</span>
            <CheckCircle2 size={18} color="var(--info)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>
            {metrics?.active_capas ?? '--'}
          </div>
          <div className="stat-sub">Proposed or In-Progress actions</div>
        </div>
      </div>

      {/* Middle Grid: Risk Distribution & Recent Critical Complaints */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* Risk Distribution Breakdown */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldAlert size={18} color="var(--accent-primary)" />
            AI Risk Level Classification
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { level: 'Critical', count: metrics?.risk_distribution?.Critical || 0, color: 'var(--danger)' },
              { level: 'High', count: metrics?.risk_distribution?.High || 0, color: 'var(--warning)' },
              { level: 'Medium', count: metrics?.risk_distribution?.Medium || 0, color: 'var(--info)' },
              { level: 'Low', count: metrics?.risk_distribution?.Low || 0, color: 'var(--success)' },
            ].map((item) => {
              const total = metrics?.total_complaints || 1;
              const pct = Math.round((item.count / total) * 100);
              return (
                <div key={item.level} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                    <span style={{ color: item.color }}>{item.level} Risk</span>
                    <span>{item.count} complaints ({pct}%)</span>
                  </div>
                  <div style={{ height: '8px', width: '100%', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: item.color, borderRadius: '4px', transition: 'width 0.6s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Urgent Complaints Stream */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="var(--danger)" />
              Urgent Priority Queue
            </h3>
            <button className="btn btn-outline" style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }} onClick={() => setActiveTab('complaints')}>
              View All
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {recentCritical.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No urgent complaints requiring attention.</p>
            ) : (
              recentCritical.map((comp) => (
                <div 
                  key={comp.id}
                  onClick={() => onSelectComplaint(comp.id)}
                  style={{
                    padding: '0.85rem 1rem',
                    background: 'var(--bg-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'var(--transition)'
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-primary)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border-color)'; }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', maxWidth: '80%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--accent-primary)' }}>{comp.ticket_id}</strong>
                      <span className={`badge badge-${comp.risk_level.toLowerCase()}`}>{comp.risk_level}</span>
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {comp.title}
                    </span>
                  </div>

                  <ArrowRight size={16} color="var(--text-muted)" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
