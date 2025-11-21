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
    if (isAuthenticated && !hasRole()) {
      // Redirect to role selection if no role selected
      navigate('/role-selection');
    } else if (isAuthenticated && hasRole()) {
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

  return null;
};

export default HomePage;
