/**
 * HomePage Component
 * Landing page with role selection or redirect to dashboard
 */

import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks';
import { Button, Card } from '../components';
import './HomePage.css';

const HomePage = () => {
  const { isAuthenticated, user, hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && hasRole()) {
      // Redirect to appropriate dashboard based on role
      if (user.role === 'gamemaster') {
        navigate('/gamemaster');
      } else if (user.role === 'solver') {
        navigate('/solver');
      }
    }
  }, [isAuthenticated, hasRole, user, navigate]);

  if (!isAuthenticated) {
    return (
      <div className="homepage">
        <div className="homepage-hero">
          <h1 className="homepage-title">Welcome to Xplore</h1>
          <p className="homepage-subtitle">
            Educational storytelling web application. Making education fun through interactive learning.
          </p>
          <div className="homepage-actions">
            <Button variant="primary" size="large" onClick={() => navigate('/login')}>
              Get Started
            </Button>
            <Button variant="ghost" size="large" onClick={() => navigate('/register')}>
              Sign Up
            </Button>
          </div>
        </div>

        <div className="homepage-features">
          <Card title="📚 Interactive Stories" hoverable>
            <p>Engage with captivating educational stories that make learning fun and memorable.</p>
          </Card>
          <Card title="🧩 Challenging Riddles" hoverable>
            <p>Solve intriguing riddles and puzzles while progressing through the story.</p>
          </Card>
          <Card title="💡 Helpful Hints" hoverable>
            <p>Get hints when you need them to keep the learning experience smooth.</p>
          </Card>
        </div>
      </div>
    );
  }

  // If authenticated but no role, show role selection
  return (
    <div className="homepage">
      <div className="role-selection">
        <h2>Choose Your Role</h2>
        <p>Select how you want to experience Xplore</p>
        <div className="role-cards">
          <Card 
            title="🎮 Game Master" 
            clickable 
            hoverable
            onClick={() => navigate('/role-selection?role=gamemaster')}
          >
            <p>Create and manage stories with custom riddles. Invite solvers to your stories.</p>
          </Card>
          <Card 
            title="🧠 Solver" 
            clickable 
            hoverable
            onClick={() => navigate('/role-selection?role=solver')}
          >
            <p>Solve riddles and progress through engaging educational stories.</p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
