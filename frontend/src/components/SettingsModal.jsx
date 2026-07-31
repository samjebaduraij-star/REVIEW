import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateSettings, fetchSettings } from '../store/settingsSlice';
import { X, Key, Cpu, CheckCircle2, ShieldCheck, Database } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const config = useSelector((state) => state.settings.config);

  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gemma2-9b-it');

  useEffect(() => {
    if (config) {
      setModel(config.current_model || 'gemma2-9b-it');
    }
  }, [config]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    await dispatch(updateSettings({ groq_api_key: apiKey || undefined, model_name: model }));
    await dispatch(fetchSettings());
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Cpu size={20} color="var(--accent-primary)" />
            AI & System Settings
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Groq API Key Input */}
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Groq API Key
            </label>
            <div style={{ position: 'relative' }}>
              <Key size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                placeholder={config?.has_key ? "API Key is configured (enter new key to update)" : "gsk_..."}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.75rem 0.65rem 2.3rem',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem'
                }}
              />
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem', display: 'block' }}>
              Status: <strong style={{ color: config?.has_key ? 'var(--success)' : 'var(--warning)' }}>{config?.masked_key}</strong>
            </span>
          </div>

          {/* Model Selection */}
          <div>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Selected LLM Model
            </label>
            <select 
              value={model} 
              onChange={(e) => setModel(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem 0.85rem',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontSize: '0.9rem'
              }}
            >
              <option value="gemma2-9b-it">gemma2-9b-it (High Speed Completeness & Risk Classifier)</option>
              <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Deep 5-Whys Root Cause & ISO CAPA Reasoning)</option>
            </select>
          </div>

          {/* Database Info */}
          <div style={{ padding: '1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Database size={20} color="var(--info)" />
            <div>
              <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>Database Connection Engine</strong>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                SQLAlchemy SQLite Active (`complaints.db`). Fully compatible with PostgreSQL / MySQL via `DATABASE_URL`.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
