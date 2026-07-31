import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchComplaintDetail, runInvestigation, generateCapa } from '../store/complaintsSlice';
import { 
  ArrowLeft, 
  Sparkles, 
  ShieldAlert, 
  Copy, 
  HelpCircle, 
  CheckCircle2, 
  Cpu, 
  AlertTriangle, 
  FileText, 
  Activity,
  Layers,
  Zap,
  RefreshCw,
  Plus
} from 'lucide-react';

export default function ComplaintDetail({ complaintId, onBack }) {
  const dispatch = useDispatch();
  const { activeComplaint: comp, loading, agentRunning } = useSelector((state) => state.complaints);
  const [activeTab, setActiveTab] = useState('summary');

  useEffect(() => {
    if (complaintId) {
      dispatch(fetchComplaintDetail(complaintId));
    }
  }, [dispatch, complaintId]);

  if (loading || !comp || comp.id !== complaintId) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
        <RefreshCw size={32} className="spin" style={{ marginBottom: '1rem' }} />
        <p>Loading AI Complaint Workspace...</p>
      </div>
    );
  }

  const handleRunInvestigation = () => {
    dispatch(runInvestigation(comp.id));
  };

  const handleGenerateCapa = () => {
    dispatch(generateCapa(comp.id));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Header Navigation */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={onBack} style={{ padding: '0.5rem 0.75rem' }}>
            <ArrowLeft size={16} /> Back to Hub
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                {comp.ticket_id}
              </h2>
              <span className={`badge badge-${comp.risk_level.toLowerCase()}`}>{comp.risk_level} Risk</span>
              <span style={{ fontSize: '0.8rem', background: 'var(--bg-secondary)', padding: '0.2rem 0.6rem', borderRadius: '12px', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}>
                Status: {comp.status}
              </span>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
              {comp.title}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            className="btn btn-outline" 
            onClick={handleRunInvestigation} 
            disabled={agentRunning}
          >
            {agentRunning ? <RefreshCw size={16} className="spin" /> : <Sparkles size={16} />}
            AI Root Cause Analysis
          </button>

          <button 
            className="btn btn-primary" 
            onClick={handleGenerateCapa} 
            disabled={agentRunning}
          >
            {agentRunning ? <RefreshCw size={16} className="spin" /> : <Zap size={16} />}
            Generate AI CAPA Plan
          </button>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="glass-card" style={{ padding: '0 1rem' }}>
        <div className="tabs-header" style={{ marginBottom: 0 }}>
          <button className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')}>
            <FileText size={16} /> AI Summary & Details
          </button>

          <button className={`tab-btn ${activeTab === 'risk' ? 'active' : ''}`} onClick={() => setActiveTab('risk')}>
            <ShieldAlert size={16} /> Risk & Completeness ({comp.completeness_score}%)
          </button>

          <button className={`tab-btn ${activeTab === 'duplicates' ? 'active' : ''}`} onClick={() => setActiveTab('duplicates')}>
            <Copy size={16} /> Duplicate Detection ({comp.duplicates?.length || 0})
          </button>

          <button className={`tab-btn ${activeTab === 'rootcause' ? 'active' : ''}`} onClick={() => setActiveTab('rootcause')}>
            <HelpCircle size={16} /> Root Cause (5-Whys)
          </button>

          <button className={`tab-btn ${activeTab === 'capa' ? 'active' : ''}`} onClick={() => setActiveTab('capa')}>
            <CheckCircle2 size={16} /> CAPA Actions ({comp.capas?.length || 0})
          </button>

          <button className={`tab-btn ${activeTab === 'trace' ? 'active' : ''}`} onClick={() => setActiveTab('trace')}>
            <Cpu size={16} /> LangGraph Agent Trace ({comp.agent_logs?.length || 0})
          </button>
        </div>
      </div>

      {/* Tab 1: AI Summary & Details */}
      {activeTab === 'summary' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* AI Summary Box */}
            <div style={{ padding: '1.25rem', background: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(168,85,247,0.08) 100%)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99,102,241,0.25)' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={16} /> AI Synthesized Executive Summary
              </h3>
              <p style={{ fontSize: '0.9rem', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                {comp.ai_summary || "AI summary generation pending..."}
              </p>

              {comp.key_symptoms?.length > 0 && (
                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {comp.key_symptoms.map((symptom, idx) => (
                    <span key={idx} style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)', padding: '0.2rem 0.6rem', borderRadius: '12px', fontSize: '0.75rem', border: '1px solid var(--border-color)' }}>
                      #{symptom}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Original Complaint Description */}
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Full Complaint Text</h3>
              <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', fontSize: '0.9rem', whiteSpace: 'pre-line' }}>
                {comp.description}
              </div>
            </div>
          </div>

          {/* Right Sidebar Metadata */}
          <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              Incident Metadata
            </h3>

            <div style={{ fontSize: '0.875rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>PRODUCT CATEGORY</span>
                <strong>{comp.product_category}</strong>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>PRODUCT MODEL</span>
                <strong>{comp.product_name}</strong>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>BATCH / LOT NUMBER</span>
                <strong style={{ color: 'var(--accent-primary)' }}>{comp.batch_number || 'N/A'}</strong>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>INCIDENT DATE</span>
                <strong>{comp.incident_date || 'N/A'}</strong>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>REPORTER / CUSTOMER</span>
                <strong>{comp.customer_name} ({comp.customer_email})</strong>
              </div>

              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>PRIORITY SCORE</span>
                <strong>{comp.priority}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: AI Risk & Completeness */}
      {activeTab === 'risk' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Completeness Card */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>
              Complaint Completeness Analysis
            </h3>

            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                <span>Score</span>
                <span style={{ color: comp.completeness_score >= 80 ? 'var(--success)' : 'var(--warning)' }}>
                  {comp.completeness_score}%
                </span>
              </div>
              <div style={{ height: '12px', background: 'var(--bg-secondary)', borderRadius: '6px', overflow: 'hidden' }}>
                <div style={{ width: `${comp.completeness_score}%`, height: '100%', background: comp.completeness_score >= 80 ? 'var(--success)' : 'var(--warning)' }} />
              </div>
            </div>

            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.75rem' }}>Missing Fields Audit</h4>
            {comp.missing_fields?.length === 0 ? (
              <p style={{ color: 'var(--success)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={16} /> All mandatory quality compliance fields are present.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {comp.missing_fields.map((mf, idx) => (
                  <div key={idx} style={{ padding: '0.75rem 1rem', background: 'var(--warning-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(245,158,11,0.3)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.85rem', color: 'var(--warning)' }}>
                      <span>Field: {mf.field}</span>
                      <span>Importance: {mf.importance}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{mf.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Risk & Regulatory Card */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>
              AI Risk & Regulatory Classification
            </h3>

            <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', marginBottom: '1.25rem', border: '1px solid var(--border-color)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Calculated Risk Level:</span>
                <span className={`badge badge-${comp.risk_level.toLowerCase()}`}>{comp.risk_level} Risk</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Severity Level:</span>
                <strong style={{ fontSize: '0.875rem' }}>{comp.severity}</strong>
              </div>
            </div>

            <div style={{ padding: '1rem', background: comp.regulatory_reportable ? 'var(--danger-bg)' : 'var(--success-bg)', borderRadius: 'var(--radius-sm)', border: comp.regulatory_reportable ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(16,185,129,0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: comp.regulatory_reportable ? 'var(--danger)' : 'var(--success)', marginBottom: '0.5rem' }}>
                <ShieldAlert size={18} />
                {comp.regulatory_reportable ? 'MDR Regulatory Notification Required' : 'Non-Reportable Complaint Event'}
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                {comp.regulatory_reason || 'Standard non-conformance telemetry. No regulatory filing deadline triggered.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Duplicate Detection Matrix */}
      {activeTab === 'duplicates' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Copy size={18} color="var(--warning)" />
                Duplicate Complaint Detection Matrix
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Semantic cosine similarity engine scanning historical complaint corpus for batch clusters.
              </p>
            </div>
            <span style={{ fontSize: '0.85rem', background: 'var(--bg-secondary)', padding: '0.35rem 0.85rem', borderRadius: '15px', border: '1px solid var(--border-color)' }}>
              {comp.duplicates?.length || 0} Potential Match{comp.duplicates?.length !== 1 ? 'es' : ''} Found
            </span>
          </div>

          {!comp.duplicates || comp.duplicates.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <CheckCircle2 size={36} color="var(--success)" style={{ marginBottom: '0.5rem' }} />
              <p>No duplicate complaints detected for this ticket in the database.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {comp.duplicates.map((dup) => (
                <div key={dup.duplicate_group_id} style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'grid', gridTemplateColumns: '120px 1fr 180px', gap: '1.25rem', alignItems: 'center' }}>
                  <div style={{ textAlign: 'center', padding: '0.75rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--warning)' }}>
                      {dup.similarity_score}%
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Match Score</div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <strong style={{ color: 'var(--accent-primary)', fontSize: '0.95rem' }}>{dup.matched_ticket_id}</strong>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{dup.matched_title}</span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                      {dup.reasoning}
                    </p>
                  </div>

                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'right' }}>
                    <div>Product: {dup.matched_product}</div>
                    <div>Batch #: {dup.matched_batch || 'N/A'}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Root Cause Studio (5-Whys) */}
      {activeTab === 'rootcause' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <HelpCircle size={20} color="var(--accent-primary)" />
                AI Root Cause Recommendation & 5-Whys Analysis
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                LangGraph investigation agent failure mode tree and probabilistic causality.
              </p>
            </div>

            <button className="btn btn-outline" onClick={handleRunInvestigation} disabled={agentRunning}>
              {agentRunning ? <RefreshCw size={16} className="spin" /> : <Sparkles size={16} />}
              Re-run Root Cause Agent
            </button>
          </div>

          {!comp.root_cause ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <Sparkles size={36} style={{ opacity: 0.4, marginBottom: '0.5rem' }} />
              <p style={{ fontSize: '0.9rem' }}>Root cause analysis not generated yet.</p>
              <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={handleRunInvestigation} disabled={agentRunning}>
                Run AI Root Cause Agent
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Primary Conclusion Box */}
              <div style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color-highlight)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase' }}>
                    Definitive Root Cause Conclusion
                  </span>
                  <span style={{ fontSize: '0.8rem', background: 'var(--success-bg)', color: 'var(--success)', padding: '0.2rem 0.6rem', borderRadius: '10px', fontWeight: 600 }}>
                    Confidence: {Math.round(comp.root_cause_confidence * 100)}%
                  </span>
                </div>
                <p style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {comp.root_cause}
                </p>
              </div>

              {/* 5-Whys Step Tree */}
              <div>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>5-Whys Systematic Failure Breakdown</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {comp.root_cause_5whys?.map((step, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '1rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', alignItems: 'flex-start' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>
                        {idx + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '0.2rem' }}>
                          {step.why}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                          {step.answer}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: CAPA Action Center */}
      {activeTab === 'capa' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={20} color="var(--success)" />
                Corrective and Preventive Actions (CAPA)
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                ISO 9001 / ISO 13485 quality compliance containment and remediation plans.
              </p>
            </div>

            <button className="btn btn-primary" onClick={handleGenerateCapa} disabled={agentRunning}>
              {agentRunning ? <RefreshCw size={16} className="spin" /> : <Zap size={16} />}
              Generate AI CAPA Action
            </button>
          </div>

          {!comp.capas || comp.capas.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <CheckCircle2 size={36} style={{ opacity: 0.4, marginBottom: '0.5rem' }} />
              <p style={{ fontSize: '0.9rem' }}>No active CAPA action plans created for this complaint.</p>
              <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={handleGenerateCapa} disabled={agentRunning}>
                Generate ISO CAPA Plan
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {comp.capas.map((capa) => (
                <div key={capa.id} style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <strong style={{ color: 'var(--accent-primary)', fontSize: '1rem' }}>{capa.capa_code}</strong>
                        <span style={{ fontSize: '0.75rem', background: 'var(--accent-glow)', color: 'var(--accent-primary)', padding: '0.2rem 0.6rem', borderRadius: '10px', fontWeight: 600 }}>
                          {capa.capa_type} Action
                        </span>
                        {capa.ai_generated && (
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '2px' }}>
                            <Sparkles size={12} /> AI Recommended
                          </span>
                        )}
                      </div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '0.25rem' }}>{capa.title}</h4>
                    </div>

                    <span style={{ fontSize: '0.8rem', background: 'var(--bg-primary)', color: 'var(--info)', padding: '0.3rem 0.75rem', borderRadius: '15px', fontWeight: 600, border: '1px solid var(--border-color)' }}>
                      Status: {capa.status}
                    </span>
                  </div>

                  <div>
                    <h5 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Action Plan Description</h5>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-line', lineHeight: '1.5' }}>
                      {capa.action_description}
                    </p>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', background: 'var(--bg-primary)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>OWNER</span>
                      <strong style={{ fontSize: '0.85rem' }}>{capa.owner}</strong>
                    </div>

                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>TARGET COMPLETION</span>
                      <strong style={{ fontSize: '0.85rem' }}>{capa.target_date || 'N/A'}</strong>
                    </div>

                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>EFFECTIVENESS VERIFICATION</span>
                      <strong style={{ fontSize: '0.85rem', color: 'var(--success)' }}>{capa.effectiveness_criteria || 'Visual inspection audit'}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 6: LangGraph Agent Visualizer */}
      {activeTab === 'trace' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Cpu size={20} color="var(--accent-primary)" />
                LangGraph Agent Execution Trace Visualizer
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Step-by-step state transitions, node execution times, and LLM telemetry.
              </p>
            </div>
          </div>

          {!comp.agent_logs || comp.agent_logs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              <Cpu size={36} style={{ opacity: 0.4, marginBottom: '0.5rem' }} />
              <p>No agent logs captured for this complaint yet.</p>
            </div>
          ) : (
            <div className="agent-node-flow">
              {comp.agent_logs.map((log) => (
                <div key={log.id} className="agent-node-card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ padding: '0.5rem', background: 'var(--accent-glow)', borderRadius: '8px', color: 'var(--accent-primary)' }}>
                      <Activity size={20} />
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ fontSize: '0.95rem' }}>{log.workflow_name}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>→ {log.node_name}</span>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                        Output Summary: {log.output_state?.summary || 'Node completed cleanly'}
                      </p>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', fontSize: '0.8rem' }}>
                    <div style={{ color: 'var(--success)', fontWeight: 700 }}>
                      ⚡ {log.execution_time_ms} ms
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '2px' }}>
                      Model: {log.model_used}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
