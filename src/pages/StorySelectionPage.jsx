/**
 * StorySelectionPage Component
 * Choose and start a story
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useApi, useStory } from '../hooks';
import { storyApi } from '../api';
import { Button, Card, Loader } from '../components';
import { mockStories } from '../utils/mockData.js';
import './StorySelectionPage.css';

const StorySelectionPage = () => {
  const [stories, setStories] = useState([]);
  const { user, isGamemaster } = useAuth();
  const { loading, execute } = useApi();
  const { startStory } = useStory();
  const navigate = useNavigate();

  const loadStories = async () => {
    try {
      // Check if user exists before making API call
      if (!user || !user.id) {
        console.log('No user found, loading mock stories');
        setStories(mockStories);
        return;
      }

      console.log('Loading stories for user:', user.id);
      const data = await execute(() => storyApi.getAllStories(user.id));
      console.log('Stories loaded:', data);
      setStories(data || mockStories);
    } catch (error) {
      console.error('Failed to load stories:', error);
      console.log('Using mock stories as fallback');
      setStories(mockStories);
    }
  };

  useEffect(() => {
    loadStories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleSelectStory = (story) => {
    console.log('Selected story:', story);
    startStory(story);
    navigate(`/story/${story.id}`);
  };

  if (loading) {
    return <Loader fullScreen text="Loading stories..." />;
  }

  return (
    <div className="story-selection-page">
      <div className="page-header">
        <h1>Choose Your Story</h1>
        <p>Select a story to begin your learning adventure</p>
      </div>

      <div className="stories-grid">
        {stories.length > 0 ? (
          <>
            {stories.map((story) => (
              <Card
                key={story.id}
                title={story.title}
                subtitle={`Difficulty: ${story.difficulty || 'Medium'}`}
                hoverable
                clickable
                onClick={() => handleSelectStory(story)}
                footer={
                  <Button variant="primary" fullWidth>
                    Start Story
                  </Button>
                }
              >
                <p>{story.description || 'An exciting educational adventure awaits!'}</p>
                <div className="story-meta">
                  <span>Panels: {story.panels?.length || story.totalPanels || 0}</span>
                  <span>Riddles: {story.riddles?.length || story.totalRiddles || 0}</span>
                </div>
              </Card>
            ))}
            {isGamemaster() && (
              <div className="riddle-button-container">
                <Button variant="primary" onClick={() => navigate('/gamemaster/riddles')}>
                  + Riddle Options
                </Button>
              </div>
            )}
          </>
        ) : (
          <>
          <div className="no-stories">
            <p>No stories available at the moment.</p>
            <Button onClick={loadStories}>Refresh</Button>
          </div>
          {isGamemaster() && (
              <div className="riddle-button-container">
                <Button variant="primary" onClick={() => navigate('/gamemaster/riddles')}>
                  + Riddle Options
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default StorySelectionPage;
