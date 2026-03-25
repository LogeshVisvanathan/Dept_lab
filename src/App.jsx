import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Overview from './pages/Overview';
import LabPage from './pages/LabPage';
import Sessions from './pages/Sessions';
import Analytics from './pages/Analytics';
import Login from './pages/Login';
import { useRealTime } from './hooks/useRealTime';

const Layout = ({ children }) => {
  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8 relative">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

function App() {
  const { connected } = useRealTime();

  // Basic Auth Check (to be improved)
  const isAuthenticated = localStorage.getItem('mca_token');

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <Layout>
                <Routes>
                  <Route path="/" element={<Overview />} />
                  <Route path="/lab/:labId" element={<LabPage />} />
                  <Route path="/sessions" element={<Sessions />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
      
      {/* Connection Indicator */}
      <div className={`fixed bottom-4 right-4 w-3 h-3 rounded-full ${connected ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]'} transition-all duration-300 z-50`} title={connected ? 'Connected' : 'Disconnected'} />
    </Router>
  );
}

export default App;
