import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { CrisisProvider } from './contexts/CrisisContext';

// Pages
import Onboarding from './pages/Onboarding';
import Home from './pages/Home';
import Journal from './pages/Journal';
import Roleplay from './pages/Roleplay';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import CrisisSupport from './pages/CrisisSupport';

// Components
import Navbar from './components/Navbar';
import CrisisModal from './components/CrisisModal';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CrisisProvider>
          <Router>
            <div className="min-h-screen bg-calm-50">
              <Navbar />
              <Routes>
                <Route path="/" element={<Navigate to="/onboarding" replace />} />
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/home" element={<Home />} />
                <Route path="/journal" element={<Journal />} />
                <Route path="/roleplay" element={<Roleplay />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/crisis" element={<CrisisSupport />} />
              </Routes>
              <CrisisModal />
            </div>
          </Router>
        </CrisisProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
