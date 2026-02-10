import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Home from './pages/Home';
import Login from './pages/Login';
import SetupAdmin from './pages/SetupAdmin';

import Dashboard from './pages/Dashboard/Dashboard';
import Classroom from './pages/Classroom/Classroom';
import Certificate from './pages/Certificate/Certificate';
import AdminDashboard from './pages/Admin/AdminDashboard';

// Protected Route Component
const PrivateRoute = ({ children }) => {
  return children;
};

// Admin Route Component (Simple check for now)
const AdminRoute = ({ children }) => {
  // In a real app, check userRole === 'admin' from context
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            {/* Register removed for public */}
            <Route path="/setup-admin" element={<SetupAdmin />} />

            <Route path="/dashboard/*" element={
              <PrivateRoute>
                <DashboardWrapper />
              </PrivateRoute>
            } />
            <Route path="/admin/*" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

function DashboardWrapper() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/class/:classId" element={<Classroom />} />
      <Route path="/class/:classId/certificate" element={<Certificate />} />
    </Routes>
  );
}

export default App;
