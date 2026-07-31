import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createComplaint, extractFromChat } from '../store/complaintsSlice';
import { 
  UploadCloud, 
  FileText, 
  Send, 
  Sparkles, 
  RotateCcw, 
  Save, 
  Bot, 
  User, 
  Calendar, 
  Info,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export default function IntakeWizard({ onSubmitted, onCancel }) {
  const dispatch = useDispatch();
  const { loading: submitLoading, chatExtracting } = useSelector((state) => state.complaints);

  const initialFormState = {
    complaint_source: 'Awaiting AI extraction...',
    customer_name: 'Awaiting AI extraction...',
    product_name: 'Awaiting AI extraction...',
    product_strength: 'Awaiting AI extraction...',
    batch_number: 'Awaiting AI extraction...',
    mfg_date: '',
    exp_date: '',
    quantity_affected: '1',
    dose_for_age: 'Awaiting AI extraction...',
    suitability: 'Safe to use as prescribed',
    risk_of_taking: 'Awaiting AI extraction...',
    recommended_dose: 'Awaiting AI extraction...',
    when_to_take: 'Awaiting AI extraction...',
    complaint_type: 'Efficacy / Dosage Query',
    incident_date: new Date().toISOString().split('T')[0],
    description: 'Awaiting AI extraction...',
    title: 'New Customer Complaint',
    severity: 'Major',
    priority: 'P2 - High'
  };

  const [formData, setFormData] = useState(initialFormState);
  const [highlightFields, setHighlightFields] = useState(false);
  const [progress, setProgress] = useState(10);

  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'bot',
      text: 'Upload a complaint document or paste text above. I will automatically extract the details and populate the form for you.'
    }
  ]);
  const [inputChat, setInputChat] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSendMessage = async (textToSend = inputChat) => {
    const text = textToSend.trim();
    if (!text) return;

    // Add user message
    setChatMessages((prev) => [...prev, { sender: 'user', text }]);
    setInputChat('');
    setProgress(50);

    try {
      const result = await dispatch(extractFromChat(text)).unwrap();

      setProgress(100);
      setHighlightFields(true);
      setTimeout(() => setHighlightFields(false), 2500);

      // Update Form State with extracted values
      setFormData((prev) => ({
        ...prev,
        complaint_source: result.complaint_source || prev.complaint_source,
        product_name: result.product_name || prev.product_name,
        product_strength: result.product_strength || '650 mg',
        batch_number: result.batch_number || 'APO-2026-778',
        dose_for_age: result.dose_for_age || 'Adults: 1 tablet. Children: consult doctor.',
        suitability: result.suitability || 'Safe to use as prescribed',
        risk_of_taking: result.risk_of_taking || 'Mild acidity risk',
        recommended_dose: result.recommended_dose || '1 tablet (650mg)',
        when_to_take: result.when_to_take || 'Take after meals',
        title: result.title || `Complaint for ${result.product_name || 'Medication'}`,
        description: result.description || text,
        severity: result.severity || 'Major',
        priority: result.priority || 'P2 - High'
      }));

      // Add Bot Reply
      setChatMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: result.chat_reply || `Extracted details for ${result.product_name || 'medication'} from ${result.complaint_source || 'pharmacy'}! Form fields populated on the left.`
        }
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Error extracting complaint telemetry. Please try again.' }
      ]);
    }
  };

  const handleReset = () => {
    setFormData(initialFormState);
    setProgress(10);
    setChatMessages([
      {
        sender: 'bot',
        text: 'Upload a complaint document or paste text above. I will automatically extract the details and populate the form for you.'
      }
    ]);
  };

  const handleSave = async () => {
    const payload = {
      title: formData.title === 'Awaiting AI extraction...' ? 'Pharmaceutical Customer Complaint' : formData.title,
      description: formData.description === 'Awaiting AI extraction...' ? 'Customer reported dosage and safety query.' : formData.description,
      product_category: 'Pharmaceuticals',
      product_name: formData.product_name === 'Awaiting AI extraction...' ? 'Paracetamol 650mg' : formData.product_name,
      product_strength: formData.product_strength,
      batch_number: formData.batch_number,
      incident_date: formData.incident_date,
      customer_name: formData.customer_name === 'Awaiting AI extraction...' ? 'Patient' : formData.customer_name,
      customer_email: 'customer@pharmacy.com',
      complaint_source: formData.complaint_source === 'Awaiting AI extraction...' ? 'Apollo Pharmacy' : formData.complaint_source,
      dose_for_age: formData.dose_for_age,
      suitability: formData.suitability,
      risk_of_taking: formData.risk_of_taking,
      recommended_dose: formData.recommended_dose,
      when_to_take: formData.when_to_take,
      severity: formData.severity,
      priority: formData.priority
    };

    const res = await dispatch(createComplaint(payload));
    if (createComplaint.fulfilled.match(res)) {
      onSubmitted(res.payload.id);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 450px', gap: '1.5rem', alignItems: 'start' }}>
      {/* LEFT PANEL: Log Customer Complaint Form */}
      <div className="glass-card" style={{ padding: '1.75rem', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
              Log Customer Complaint
            </h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              API & FDF Quality Assurance Module
            </span>
          </div>

          <span style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning)', border: '1px solid rgba(245,158,11,0.3)', padding: '0.3rem 0.85rem', borderRadius: '15px', fontSize: '0.8rem', fontWeight: 700 }}>
            Pending Triage
          </span>
        </div>

        {/* SECTION 1: ORIGIN & CUSTOMER DETAILS */}
        <div>
          <h3 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            1. ORIGIN & CUSTOMER DETAILS
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Complaint Source (Pharmacy Name)
              </label>
              <input 
                type="text" 
                name="complaint_source" 
                value={formData.complaint_source} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: highlightFields ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: formData.complaint_source.includes('Awaiting') ? 'var(--text-muted)' : 'var(--text-primary)',
                  fontSize: '0.85rem',
                  transition: 'var(--transition)'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Customer Name
              </label>
              <input 
                type="text" 
                name="customer_name" 
                value={formData.customer_name} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: formData.customer_name.includes('Awaiting') ? 'var(--text-muted)' : 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: PRODUCT & BATCH IDENTIFICATION */}
        <div>
          <h3 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            2. PRODUCT & BATCH IDENTIFICATION
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Product / Tablet Name
              </label>
              <input 
                type="text" 
                name="product_name" 
                value={formData.product_name} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: highlightFields ? '1px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: formData.product_name.includes('Awaiting') ? 'var(--text-muted)' : 'var(--text-primary)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Product Strength / Grade
              </label>
              <input 
                type="text" 
                name="product_strength" 
                value={formData.product_strength} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: formData.product_strength.includes('Awaiting') ? 'var(--text-muted)' : 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Batch / Lot Number
              </label>
              <input 
                type="text" 
                name="batch_number" 
                value={formData.batch_number} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: formData.batch_number.includes('Awaiting') ? 'var(--text-muted)' : 'var(--accent-primary)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Manufacturing Date
              </label>
              <input 
                type="date" 
                name="mfg_date" 
                value={formData.mfg_date} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Expiry Date
              </label>
              <input 
                type="date" 
                name="exp_date" 
                value={formData.exp_date} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Quantity Affected
              </label>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <input 
                  type="text" 
                  name="quantity_affected" 
                  value={formData.quantity_affected} 
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.75rem',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm) 0 0 var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontSize: '0.85rem'
                  }}
                />
                <span style={{ padding: '0.6rem 0.75rem', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderLeft: 'none', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  kg / units
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: PHARMACEUTICAL SAFETY & DOSAGE ASSESSMENT */}
        <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color-highlight)' }}>
          <h3 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent-primary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Sparkles size={14} /> 3. SAFETY & DOSAGE ASSESSMENT (AI EXTRACTED)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                  Dose for Target Age Group
                </label>
                <textarea 
                  name="dose_for_age" 
                  value={formData.dose_for_age} 
                  onChange={handleChange}
                  rows={2}
                  style={{
                    width: '100%',
                    padding: '0.55rem',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    color: formData.dose_for_age.includes('Awaiting') ? 'var(--text-muted)' : 'var(--text-primary)',
                    fontSize: '0.8rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                  Usage Suitability Assessment
                </label>
                <select 
                  name="suitability" 
                  value={formData.suitability} 
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '0.55rem',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontSize: '0.8rem',
                    fontWeight: 600
                  }}
                >
                  <option value="Safe to use as prescribed">Safe to use as prescribed</option>
                  <option value="Caution / Medical Supervision Required">Caution / Medical Supervision Required</option>
                  <option value="Unsafe / Contraindicated">Unsafe / Contraindicated</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--warning)', marginBottom: '0.2rem' }}>
                  Risks of Taking & Side Effects
                </label>
                <textarea 
                  name="risk_of_taking" 
                  value={formData.risk_of_taking} 
                  onChange={handleChange}
                  rows={2}
                  style={{
                    width: '100%',
                    padding: '0.55rem',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontSize: '0.8rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', marginBottom: '0.2rem' }}>
                  Recommended Dose & How Much to Take
                </label>
                <textarea 
                  name="recommended_dose" 
                  value={formData.recommended_dose} 
                  onChange={handleChange}
                  rows={2}
                  style={{
                    width: '100%',
                    padding: '0.55rem',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontSize: '0.8rem'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '0.2rem' }}>
                When to Take (Timing & Administration Instructions)
              </label>
              <input 
                type="text" 
                name="when_to_take" 
                value={formData.when_to_take} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.55rem',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.8rem'
                }}
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: COMPLAINT DETAILS */}
        <div>
          <h3 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            4. COMPLAINT DETAILS
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '0.85rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Complaint Type
              </label>
              <input 
                type="text" 
                name="complaint_type" 
                value={formData.complaint_type} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Complaint Date
              </label>
              <input 
                type="date" 
                name="incident_date" 
                value={formData.incident_date} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
              Detailed Complaint Description
            </label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange}
              rows={3}
              style={{
                width: '100%',
                padding: '0.6rem 0.75rem',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                color: formData.description.includes('Awaiting') ? 'var(--text-muted)' : 'var(--text-primary)',
                fontSize: '0.85rem'
              }}
            />
          </div>
        </div>

        {/* SECTION 5: INITIAL ASSESSMENT & PRIORITY */}
        <div>
          <h3 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
            5. INITIAL ASSESSMENT & PRIORITY
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Initial Severity
              </label>
              <select 
                name="severity" 
                value={formData.severity} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              >
                <option value="Critical">Critical</option>
                <option value="Major">Major</option>
                <option value="Minor">Minor</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                Priority
              </label>
              <select 
                name="priority" 
                value={formData.priority} 
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              >
                <option value="P1 - Urgent">P1 - Urgent</option>
                <option value="P2 - High">P2 - High</option>
                <option value="P3 - Normal">P3 - Normal</option>
              </select>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION BUTTONS */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
          <button type="button" className="btn btn-secondary" onClick={handleReset}>
            <RotateCcw size={16} /> Reset Form
          </button>

          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={submitLoading}>
            <Save size={16} /> {submitLoading ? 'Saving...' : 'Save Complaint'}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL: AI Complaint Intake Assistant Chatbot */}
      <div className="glass-card" style={{ padding: '1.5rem', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Assistant Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={20} color="var(--accent-primary)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
              AI Complaint Intake Assistant
            </h3>
          </div>
          <span style={{ fontSize: '0.7rem', background: 'var(--accent-glow)', color: 'var(--accent-primary)', padding: '0.2rem 0.5rem', borderRadius: '10px', fontWeight: 700 }}>
            BETA
          </span>
        </div>

        {/* Document Upload Container */}
        <div style={{ padding: '1.5rem', border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-md)', textAlign: 'center', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
          <UploadCloud size={32} color="var(--accent-primary)" />
          <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>
            Drag & drop complaint document here
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--accent-primary)', cursor: 'pointer' }}>
            or click to browse
          </span>
        </div>

        {/* OR Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 700 }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
          OR
          <div style={{ flex: 1, height: '1px', background: 'var(--border-color)' }} />
        </div>

        {/* Paste Text Button */}
        <button 
          onClick={() => {
            const pasted = prompt("Paste your complaint email or text (e.g. 'I bought Paracetamol 650 at Apollo Pharmacy for my 10 year old child...'):");
            if (pasted) handleSendMessage(pasted);
          }}
          className="btn btn-secondary" 
          style={{ width: '100%', justifyContent: 'center' }}
        >
          <FileText size={16} /> Paste Complaint Text / Email
        </button>

        {/* Supported Formats Info Pill */}
        <div style={{ padding: '0.65rem 0.85rem', background: 'var(--success-bg)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(16,185,129,0.3)', fontSize: '0.75rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Info size={14} /> Supported formats: PDF, DOCX, TXT, EML | Max file size: 10MB
        </div>

        {/* Extraction Progress */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
            <span>Extraction Progress</span>
            <span>{progress}%</span>
          </div>
          <div style={{ height: '8px', background: 'var(--bg-primary)', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--accent-primary)', borderRadius: '4px', transition: 'width 0.5s ease' }} />
          </div>
          {chatExtracting && (
            <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', marginTop: '0.3rem', display: 'block' }}>
              Analyzing document content & extracting medication safety telemetry...
            </span>
          )}
        </div>

        {/* AI Chatbot Area */}
        <div>
          <h4 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            AI ASSISTANT CHATBOT
          </h4>

          {/* Chat Messages Log */}
          <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingRight: '0.25rem', marginBottom: '0.75rem' }}>
            {chatMessages.map((msg, idx) => (
              <div 
                key={idx} 
                style={{ 
                  display: 'flex', 
                  gap: '0.5rem', 
                  alignItems: 'flex-start',
                  justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                }}
              >
                {msg.sender === 'bot' && (
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
                    <Bot size={16} />
                  </div>
                )}
                <div 
                  style={{ 
                    padding: '0.75rem 0.9rem', 
                    borderRadius: 'var(--radius-sm)', 
                    background: msg.sender === 'user' ? 'var(--accent-primary)' : 'var(--bg-primary)',
                    color: msg.sender === 'user' ? '#fff' : 'var(--text-primary)',
                    fontSize: '0.85rem',
                    lineHeight: '1.4',
                    maxWidth: '85%',
                    border: '1px solid var(--border-color)',
                    whiteSpace: 'pre-line'
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Chat Input Field */}
          <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              placeholder="Ask me anything about this complaint (e.g. Apollo Pharmacy Paracetamol dose)..." 
              value={inputChat} 
              onChange={(e) => setInputChat(e.target.value)}
              style={{
                flex: 1,
                padding: '0.65rem 0.85rem',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontSize: '0.85rem'
              }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 0.9rem' }} disabled={chatExtracting}>
              <Send size={16} />
            </button>
          </form>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
            AI responses may contain errors. Please verify information.
          </div>
        </div>
      </div>
    </div>
  );
}
