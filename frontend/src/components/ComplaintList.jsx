import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchComplaints, setFilter } from '../store/complaintsSlice';
import { 
  Search, 
  Filter, 
  Copy, 
  ShieldAlert, 
  PlusCircle, 
  ChevronRight,
  FileText,
  Sparkles
} from 'lucide-react';

export default function ComplaintList({ onSelectComplaint, onOpenWizard }) {
  const dispatch = useDispatch();
  const { list: complaints, loading, filters } = useSelector((state) => state.complaints);

  useEffect(() => {
    dispatch(fetchComplaints(filters));
  }, [dispatch, filters]);

  const handleFilterChange = (key, value) => {
    dispatch(setFilter({ key, value }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header & Action Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Complaint Management Hub
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Central repository of customer complaints with AI risk classification and duplicate detection badges.
          </p>
        </div>

        <button className="btn btn-primary" onClick={onOpenWizard}>
          <PlusCircle size={16} /> New Complaint
        </button>
      </div>

      {/* Filter Controls Bar */}
      <div className="glass-card" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            placeholder="Search ticket ID, title, product, batch #..." 
            value={filters.search} 
            onChange={(e) => handleFilterChange('search', e.target.value)}
            style={{
              width: '100%',
              padding: '0.55rem 0.75rem 0.55rem 2.3rem',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontFamily: 'inherit',
              fontSize: '0.875rem'
            }}
          />
        </div>

        {/* Category Filter */}
        <select 
          value={filters.category} 
          onChange={(e) => handleFilterChange('category', e.target.value)}
          style={{
            padding: '0.55rem 0.85rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
            fontSize: '0.875rem'
          }}
        >
          <option value="">All Categories</option>
          <option value="Medical Devices">Medical Devices</option>
          <option value="Consumer Electronics">Consumer Electronics</option>
          <option value="Pharmaceuticals">Pharmaceuticals</option>
          <option value="Automotive">Automotive</option>
        </select>

        {/* Risk Filter */}
        <select 
          value={filters.risk} 
          onChange={(e) => handleFilterChange('risk', e.target.value)}
          style={{
            padding: '0.55rem 0.85rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
            fontSize: '0.875rem'
          }}
        >
          <option value="">All Risk Levels</option>
          <option value="Critical">Critical Risk</option>
          <option value="High">High Risk</option>
          <option value="Medium">Medium Risk</option>
          <option value="Low">Low Risk</option>
        </select>

        {/* Status Filter */}
        <select 
          value={filters.status} 
          onChange={(e) => handleFilterChange('status', e.target.value)}
          style={{
            padding: '0.55rem 0.85rem',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
            fontSize: '0.875rem'
          }}
        >
          <option value="">All Statuses</option>
          <option value="New">New</option>
          <option value="Under Investigation">Under Investigation</option>
          <option value="Root Cause Identified">Root Cause Identified</option>
          <option value="CAPA Pending">CAPA Pending</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Complaints Table */}
      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ticket ID</th>
              <th>Complaint Details</th>
              <th>Category & Product</th>
              <th>Completeness</th>
              <th>AI Risk</th>
              <th>Duplicates</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  Loading complaint database...
                </td>
              </tr>
            ) : complaints.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  No complaints match your filters.
                </td>
              </tr>
            ) : (
              complaints.map((comp) => (
                <tr key={comp.id} onClick={() => onSelectComplaint(comp.id)}>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <strong style={{ color: 'var(--accent-primary)', fontSize: '0.875rem' }}>{comp.ticket_id}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{comp.incident_date || 'No Date'}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', maxWidth: '300px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {comp.title}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {comp.description}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>{comp.product_name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{comp.product_category}</span>
                      {comp.batch_number && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--accent-primary)', marginTop: '2px' }}>
                          Batch: {comp.batch_number}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <div style={{ width: '45px', height: '6px', background: 'var(--bg-secondary)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${comp.completeness_score}%`, height: '100%', background: comp.completeness_score >= 80 ? 'var(--success)' : 'var(--warning)' }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{comp.completeness_score}%</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <span className={`badge badge-${comp.risk_level.toLowerCase()}`}>{comp.risk_level}</span>
                      {comp.regulatory_reportable && (
                        <span style={{ fontSize: '0.65rem', color: 'var(--danger)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '2px' }}>
                          <ShieldAlert size={10} /> MDR Flag
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    {comp.duplicate_count > 0 ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(245,158,11,0.15)', color: 'var(--warning)', padding: '0.2rem 0.5rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 600 }}>
                        <Copy size={12} /> {comp.duplicate_count} Duplicate{comp.duplicate_count > 1 ? 's' : ''}
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unique</span>
                    )}
                  </td>
                  <td>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {comp.status}
                    </span>
                  </td>
                  <td>
                    <ChevronRight size={18} color="var(--text-muted)" />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
