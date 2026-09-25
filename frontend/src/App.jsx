import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PrototypeBanner } from './components/PrototypeBanner';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DashboardLayout } from './components/DashboardLayout';

import { ErrorBoundary } from './components/ErrorBoundary';

// Pages
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { MedicineFinderPage } from './pages/MedicineFinderPage';
import { PatientDashboard } from './pages/PatientDashboard';
import { MyMedicinesPage } from './pages/MyMedicinesPage';
import { PrescriptionsPage } from './pages/PrescriptionsPage';
import { PharmacyDashboard } from './pages/PharmacyDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth?tab=login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'pharmacy') return <Navigate to="/pharmacy/dashboard" replace />;
    if (user.role === 'patient') return <Navigate to="/patient/dashboard" replace />;
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/" replace />;
  }
  return children;
};

const PatientOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  // Pharmacy managers must not access patient medicine finder
  if (user?.role === 'pharmacy') {
    return <Navigate to="/pharmacy/dashboard" replace />;
  }
  return children;
};

// Root route handler: Redirect logged in users directly to their role-specific dashboard
const RootRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user?.role === 'pharmacy') return <Navigate to="/pharmacy/dashboard" replace />;
  if (user?.role === 'patient') return <Navigate to="/patient/dashboard" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <LandingPage />;
};

// Auth route handler: If already logged in, redirect to role dashboard
const AuthRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user?.role === 'pharmacy') return <Navigate to="/pharmacy/dashboard" replace />;
  if (user?.role === 'patient') return <Navigate to="/patient/dashboard" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <AuthPage />;
};

// Fallback catch-all route handler
const CatchAllRoute = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user?.role === 'pharmacy') return <Navigate to="/pharmacy/dashboard" replace />;
  if (user?.role === 'patient') return <Navigate to="/patient/dashboard" replace />;
  return <Navigate to="/" replace />;
};

// Public layout wrapper for Landing and Auth pages
const PublicLayout = ({ children }) => (
  <div className="flex flex-col min-h-screen bg-[#FAF7F8] font-sans antialiased text-[#263238]">
    <PrototypeBanner />
    <Navbar />
    <main className="flex-grow">{children}</main>
    <Footer />
  </div>
);

export const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicLayout><RootRoute /></PublicLayout>} />
          <Route path="/auth" element={<PublicLayout><AuthRoute /></PublicLayout>} />

          {/* Patient-only medicine discovery in DashboardLayout */}
          <Route
            path="/find-medicines"
            element={
              <PatientOnlyRoute>
                <DashboardLayout
                  pageTitle="Find Your Medicine"
                  pageSubtitle="Find nearby pharmacies based on your location with live availability."
                >
                  <ErrorBoundary>
                    <MedicineFinderPage />
                  </ErrorBoundary>
                </DashboardLayout>
              </PatientOnlyRoute>
            }
          />

          {/* Patient routes in DashboardLayout */}
          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute allowedRoles={['patient', 'admin']}>
                <DashboardLayout>
                  <PatientDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/medicines"
            element={
              <ProtectedRoute allowedRoles={['patient', 'admin']}>
                <DashboardLayout
                  pageTitle="My Medicines"
                  pageSubtitle="Manage your prescriptions, dosage intervals, reminders, and track low-stock refills."
                >
                  <MyMedicinesPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/prescriptions"
            element={
              <ProtectedRoute allowedRoles={['patient', 'admin']}>
                <DashboardLayout
                  pageTitle="Prescriptions"
                  pageSubtitle="Store digital prescriptions and calculate complete multi-medicine fulfilment."
                >
                  <PrescriptionsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Pharmacy routes in DashboardLayout */}
          <Route
            path="/pharmacy/dashboard"
            element={
              <ProtectedRoute allowedRoles={['pharmacy', 'admin']}>
                <DashboardLayout>
                  <PharmacyDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin routes in DashboardLayout */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout
                  pageTitle="Admin Portal"
                  pageSubtitle="System administration, compliance, and multi-tenant management."
                >
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<CatchAllRoute />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;

