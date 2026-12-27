import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/auth';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import RaiseComplaint from './pages/RaiseComplaint';
import FacultyFeedback from './pages/FacultyFeedback';
import ChangePasswordPage from './pages/ChangePasswordPage';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) => {
  const { user, token } = useAuthStore();
  const location = useLocation();
  
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  
  if (user.isDefaultPassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }

  if (!user.isDefaultPassword && location.pathname === '/change-password') {
    return <Navigate to="/dashboard" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        
        <Route 
          path="/change-password" 
          element={
            <ProtectedRoute>
              <ChangePasswordPage />
            </ProtectedRoute>
          } 
        />

        <Route element={<MainLayout />}>
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/raise-complaint" 
            element={
              <ProtectedRoute allowedRoles={['student', 'faculty', 'hod']}>
                <RaiseComplaint />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/faculty-feedback" 
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <FacultyFeedback />
              </ProtectedRoute>
            } 
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
