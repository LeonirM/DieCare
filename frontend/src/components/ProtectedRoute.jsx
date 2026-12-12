import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HeartPulse } from 'lucide-react';

export const ProtectedRoute = ({ children, requireProfileCompleted = true }) => {
  const { isAuthenticated, isProfileCompleted, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50">
        <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-glow mb-4 animate-bounce">
          <HeartPulse className="w-8 h-8 animate-pulse" />
        </div>
        <p className="text-slate-600 font-medium text-sm tracking-wide">Loading DiaCare AI...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user is authenticated but profile is not completed and route requires profile completion
  if (requireProfileCompleted && !isProfileCompleted && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  // If user profile is already completed and tries to go back to onboarding
  if (isProfileCompleted && location.pathname === '/onboarding') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export const PublicRoute = ({ children }) => {
  const { isAuthenticated, isProfileCompleted, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50">
        <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-glow mb-4 animate-bounce">
          <HeartPulse className="w-8 h-8 animate-pulse" />
        </div>
        <p className="text-slate-600 font-medium text-sm tracking-wide">Loading DiaCare AI...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    if (!isProfileCompleted) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};
