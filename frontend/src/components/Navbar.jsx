import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleTheme } from '../store/settingsSlice';
import { 
  ShieldAlert, 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  CheckSquare, 
  Settings as SettingsIcon, 
  Sun, 
  Moon,
  Cpu
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, openSettings }) {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.settings.theme);
  const config = useSelector((state) => state.settings.config);

  const hasKey = config?.has_key;
  const currentModel = config?.current_model || 'gemma2-9b-it';

  return (
    <header className="navbar">
      <div className="brand">
        <div className="brand-icon">
          <ShieldAlert size={22} />
        </div>
        <div>
          <span>Complai</span>
          <span style={{ fontSize: '0.7rem', display: 'block', color: 'var(--accent-primary)', fontWeight: 600, marginTop: '-3px' }}>
            AI COMPLAINT AGENT ENGINE
          </span>
        </div>
      </div>

      <nav className="nav-links">
        <button 
          className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={17} />
          Executive Dashboard
        </button>

        <button 
          className={`nav-btn ${activeTab === 'complaints' ? 'active' : ''}`}
          onClick={() => setActiveTab('complaints')}
        >
          <FileText size={17} />
          Complaint Hub
        </button>

        <button 
          className={`nav-btn ${activeTab === 'wizard' ? 'active' : ''}`}
          onClick={() => setActiveTab('wizard')}
        >
          <PlusCircle size={17} />
          Intake Wizard
        </button>

        <button 
          className={`nav-btn ${activeTab === 'capa' ? 'active' : ''}`}
          onClick={() => setActiveTab('capa')}
        >
          <CheckSquare size={17} />
          CAPA Tracker
        </button>
      </nav>

      <div className="nav-actions">
        {/* Model & API Status Indicator */}
        <div 
          onClick={openSettings} 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.4rem', 
            fontSize: '0.75rem', 
            background: 'var(--bg-secondary)', 
            padding: '0.35rem 0.75rem', 
            borderRadius: 'var(--radius-full)', 
            border: '1px solid var(--border-color)',
            cursor: 'pointer' 
          }}
          title="Click to configure Groq LLM settings"
        >
          <Cpu size={14} color={hasKey ? '#10b981' : '#f59e0b'} />
          <span style={{ color: 'var(--text-secondary)' }}>Model:</span>
          <strong style={{ color: 'var(--text-primary)' }}>{currentModel}</strong>
          <span style={{ 
            width: 7, 
            height: 7, 
            borderRadius: '50%', 
            background: hasKey ? '#10b981' : '#f59e0b' 
          }}></span>
        </div>

        {/* Dark/Light Theme Toggle */}
        <button 
          onClick={() => dispatch(toggleTheme())} 
          className="btn btn-secondary" 
          style={{ padding: '0.45rem', borderRadius: '50%' }}
          title="Toggle Dark/Light Mode"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Settings Modal Button */}
        <button 
          onClick={openSettings} 
          className="btn btn-secondary"
          style={{ padding: '0.45rem', borderRadius: '50%' }}
          title="Settings"
        >
          <SettingsIcon size={18} />
        </button>
      </div>
    </header>
  );
}
