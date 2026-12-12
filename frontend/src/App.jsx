import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';

import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import BloodSugarPage from './pages/BloodSugarPage';
import MedicationPage from './pages/MedicationPage';
import InsulinPage from './pages/InsulinPage';
import RemindersPage from './pages/RemindersPage';
import DietPlannerPage from './pages/DietPlannerPage';
import ExercisePage from './pages/ExercisePage';
import HealthScorePage from './pages/HealthScorePage';
import ReportsPage from './pages/ReportsPage';
import TimelinePage from './pages/TimelinePage';
import ProfilePage from './pages/ProfilePage';
import NotificationCenterPage from './pages/NotificationCenterPage';
import SmartwatchDashboardPage from './pages/SmartwatchDashboardPage';




const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0F172A',
                color: '#fff',
                fontSize: '14px',
                borderRadius: '12px',
                padding: '12px 16px',
              },
            }}
          />
          <Routes>
            {/* Public Auth Routes */}
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <RegisterPage />
                </PublicRoute>
              }
            />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />

            {/* Protected Onboarding Route (Requires Auth, Profile NOT Completed) */}
            <Route
              path="/onboarding"
              element={
                <ProtectedRoute requireProfileCompleted={false}>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/smartwatch"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <SmartwatchDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/dashboard/blood-sugar"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <BloodSugarPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/medications"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <MedicationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/insulin"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <InsulinPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/reminders"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <RemindersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/notifications"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <NotificationCenterPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/profile"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />


            <Route
              path="/dashboard/diet"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <DietPlannerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/exercise"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <ExercisePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/health-score"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <HealthScorePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/reports"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/timeline"
              element={
                <ProtectedRoute requireProfileCompleted={true}>
                  <TimelinePage />
                </ProtectedRoute>
              }
            />

            {/* Default Catch-all Redirect */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
