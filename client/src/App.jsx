import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import NotificationCenter from './components/NotificationCenter';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ScheduleMaker from './pages/ScheduleMaker';
import Volunteers from './pages/Volunteers';
import TimeProgress from './pages/TimeProgress';
import Attendance from './pages/Attendance';
import Branches from './pages/Branches';
import DataRetention from './pages/DataRetention';

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center font-semibold text-sm">
        Loading Volunteer HR & Schedule Operations Hub...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onToggleNotifications={() => setShowNotifications(!showNotifications)} />
        <main className="flex-1 p-6 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/schedules" element={<ScheduleMaker />} />
            <Route path="/volunteers" element={<Volunteers />} />
            <Route path="/progress" element={<TimeProgress />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/branches" element={<Branches />} />
            <Route path="/retention-audit" element={<DataRetention />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <NotificationCenter
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<ProtectedLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
