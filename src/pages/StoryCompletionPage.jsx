/**
 * StoryCompletionPage Component
 * Displays congratulations message after completing a story
 */

import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button, Card } from '../components';
import './StoryCompletionPage.css';

const StoryCompletionPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Get story name from location state
  const storyName = location.state?.storyName || 'the story';

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="story-completion-page">
      <div className="completion-container">
        <Card className="completion-card">
          <div className="completion-content">
            {/* Success Icon */}
            <div className="completion-icon">
              🎉
            </div>

            {/* Title */}
            <h1 className="completion-title">Congratulations!</h1>

            {/* Message */}
            <p className="completion-message">
              You have successfully completed
            </p>
            <h2 className="story-name">"{storyName}"</h2>

            {/* Decorative elements */}
            <div className="completion-decoration">
              <span className="star">⭐</span>
              <span className="star">⭐</span>
              <span className="star">⭐</span>
            </div>

            <p className="completion-subtitle">
              This is the end of the story. Thank you for playing!
            </p>

            {/* Action Button */}
            <div className="completion-actions">
              <Button
                variant="primary"
                size="large"
                onClick={handleGoHome}
                fullWidth
              >
                Back to Homepage
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StoryCompletionPage;
