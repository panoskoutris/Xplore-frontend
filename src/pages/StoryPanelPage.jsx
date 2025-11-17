/**
 * StoryPanelPage Component (M-8)
 * Displays story information before entering the story
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Card, Loader } from '../components';
import InvitationModal from '../components/InvitationModal';
import { storyApi } from '../api';
import './StoryPanelPage.css';

const StoryPanelPage = () => {
  const { storyId } = useParams();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showInvitation, setShowInvitation] = useState(false);

  useEffect(() => {
    const fetchStory = async () => {
      try {
        setLoading(true);
        const response = await storyApi.getStory(storyId);
        setStory(response.data);
      } catch (err) {
        setError(err.message || 'Failed to load story');
      } finally {
        setLoading(false);
      }
    };

    if (storyId) {
      fetchStory();
    }
  }, [storyId]);

  const handleStartStory = () => {
    navigate(`/story/${storyId}`);
  };

  const handleInviteSolver = () => {
    setShowInvitation(true);
  };

  if (loading) {
    return (
      <div className="story-panel-loading">
        <Loader size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="story-panel-error">
        <h2>Error Loading Story</h2>
        <p>{error}</p>
        <Button onClick={() => navigate('/stories')}>Back to Stories</Button>
      </div>
    );
  }

  if (!story) {
    return (
      <div className="story-panel-error">
        <h2>Story Not Found</h2>
        <Button onClick={() => navigate('/stories')}>Back to Stories</Button>
      </div>
    );
  }

  return (
    <div className="story-panel-page">
      <div className="story-panel-header">
        <Button
          variant="ghost"
          size="small"
          onClick={() => navigate(-1)}
        >
          ← Back
        </Button>
      </div>

      <div className="story-panel-container">
        <div className="story-panel-main">
          <Card className="story-panel-card">
            <div className="story-panel-hero">
              {story.image && (
                <img src={story.image} alt={story.title} className="story-panel-image" />
              )}
            </div>

            <div className="story-panel-content">
              <h1 className="story-panel-title">{story.title}</h1>

              <p className="story-panel-description">
                {story.description}
              </p>

              <div className="story-panel-info">
                <div className="story-info-item">
                  <span className="story-info-label">Author:</span>
                  <span className="story-info-value">{story.author || 'Xplore Team'}</span>
                </div>

                <div className="story-info-item">
                  <span className="story-info-label">Difficulty:</span>
                  <span className={`story-difficulty ${story.difficulty?.toLowerCase() || 'medium'}`}>
                    {story.difficulty || 'Medium'}
                  </span>
                </div>

                {story.estimatedTime && (
                  <div className="story-info-item">
                    <span className="story-info-label">Estimated Time:</span>
                    <span className="story-info-value">~{story.estimatedTime} min</span>
                  </div>
                )}

                {story.riddleCount && (
                  <div className="story-info-item">
                    <span className="story-info-label">Riddles:</span>
                    <span className="story-info-value">{story.riddleCount}</span>
                  </div>
                )}
              </div>

              <div className="story-panel-actions">
                <Button
                  variant="primary"
                  size="large"
                  fullWidth
                  onClick={handleStartStory}
                >
                  Enter Story
                </Button>

                {story.canInvite && (
                  <Button
                    variant="secondary"
                    size="large"
                    fullWidth
                    onClick={handleInviteSolver}
                  >
                    Invite Solver
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>

        {story.content && (
          <div className="story-panel-sidebar">
            <Card>
              <h3>Story Summary</h3>
              <div className="story-summary" dangerouslySetInnerHTML={{ __html: story.content }} />
            </Card>
          </div>
        )}
      </div>

      {showInvitation && (
        <InvitationModal
          storyId={storyId}
          storyTitle={story.title}
          onClose={() => setShowInvitation(false)}
        />
      )}
    </div>
  );
};

export default StoryPanelPage;
