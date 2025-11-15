/**
 * SolverDashboard Component
 * Dashboard for solvers to view and select stories
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components';
import StorySelectionPage from './StorySelectionPage.jsx';
import './SolverDashboard.css';

const SolverDashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="solver-dashboard">
      <StorySelectionPage />
    </div>
  );
};

export default SolverDashboard;

