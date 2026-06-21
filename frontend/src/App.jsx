import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout, ProtectedRoute } from './components/Layout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DisasterManager from './pages/DisasterManager';
import ResourceManager from './pages/ResourceManager';
import RequestManager from './pages/RequestManager';
import VolunteerPanel from './pages/VolunteerPanel';
import Analytics from './pages/Analytics';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<ProtectedRoute roles={['Admin', 'Viewer']}><Dashboard /></ProtectedRoute>} />
            <Route path="disasters" element={<ProtectedRoute roles={['Admin']}><DisasterManager /></ProtectedRoute>} />
            <Route path="resources" element={<ProtectedRoute roles={['Admin']}><ResourceManager /></ProtectedRoute>} />
            <Route path="requests" element={<ProtectedRoute roles={['Admin']}><RequestManager /></ProtectedRoute>} />
            <Route path="volunteers" element={<ProtectedRoute roles={['Admin', 'Volunteer']}><VolunteerPanel /></ProtectedRoute>} />
            <Route path="analytics" element={<ProtectedRoute roles={['Admin', 'Viewer']}><Analytics /></ProtectedRoute>} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
