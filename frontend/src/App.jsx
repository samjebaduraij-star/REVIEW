import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Navbar from './components/Navbar';
import ExecutiveDashboard from './components/ExecutiveDashboard';
import ComplaintList from './components/ComplaintList';
import IntakeWizard from './components/IntakeWizard';
import ComplaintDetail from './components/ComplaintDetail';
import CapaTracker from './components/CapaTracker';
import SettingsModal from './components/SettingsModal';
import { fetchSettings } from './store/settingsSlice';

export default function App() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.settings.theme);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleSelectComplaint = (id) => {
    setSelectedComplaintId(id);
    setActiveTab('detail');
  };

  const handleSubmittedIntake = (newId) => {
    setSelectedComplaintId(newId);
    setActiveTab('detail');
  };

  return (
    <div className="app-container">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'detail') setSelectedComplaintId(null);
        }}
        openSettings={() => setIsSettingsOpen(true)}
      />

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <ExecutiveDashboard 
            setActiveTab={setActiveTab} 
            onSelectComplaint={handleSelectComplaint} 
          />
        )}

        {activeTab === 'complaints' && (
          <ComplaintList 
            onSelectComplaint={handleSelectComplaint} 
            onOpenWizard={() => setActiveTab('wizard')}
          />
        )}

        {activeTab === 'wizard' && (
          <IntakeWizard 
            onSubmitted={handleSubmittedIntake} 
            onCancel={() => setActiveTab('complaints')}
          />
        )}

        {activeTab === 'detail' && selectedComplaintId && (
          <ComplaintDetail 
            complaintId={selectedComplaintId} 
            onBack={() => setActiveTab('complaints')}
          />
        )}

        {activeTab === 'capa' && (
          <CapaTracker 
            onSelectComplaint={handleSelectComplaint}
          />
        )}
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
