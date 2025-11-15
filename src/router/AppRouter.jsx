/**
 * App Router
 * Route configuration and protected routes
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks';
import { Navbar } from '../components';
import {
  HomePage,
  LoginPage,
  StorySelectionPage,
  StoryViewPage,
  GamemasterDashboard,
  SolverDashboard
} from '../pages';

/**
 * Protected Route Component
 */
const ProtectedRoute = ({ children, requireRole = null }) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireRole && user?.role !== requireRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

/**
 * App Router Component
 */
const AppRouter = () => {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes - All Users */}
        <Route
          path="/story-selection"
          element={
            <ProtectedRoute>
              <StorySelectionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/story/:storyId"
          element={
            <ProtectedRoute>
              <StoryViewPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Gamemaster Only */}
        <Route
          path="/gamemaster"
          element={
            <ProtectedRoute requireRole="gamemaster">
              <GamemasterDashboard />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Solver Only */}
        <Route
          path="/solver"
          element={
            <ProtectedRoute requireRole="solver">
              <SolverDashboard />
            </ProtectedRoute>
          }
        />

        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
