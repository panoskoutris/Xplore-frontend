/**
 * StorySelectionPage Component
 * Choose and start a story
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useApi, useStory } from '../hooks';
import { storyApi } from '../api';
import { Button, Card, Loader } from '../components';
import './StorySelectionPage.css';

const StorySelectionPage = () => {
  const [stories, setStories] = useState([]);
  const { user, isGamemaster } = useAuth();
  const { loading, execute } = useApi();
  const { startStory } = useStory();
  const navigate = useNavigate();

  const loadStories = async () => {
    try {
      console.log('📚 Loading stories for user:', user?.id);
      const data = await execute(() => storyApi.getAllStories(user.id));
      console.log('✅ Stories loaded:', data);
      setStories(data || []);
    } catch (error) {
      console.error('❌ Failed to load stories:', error);
      
      // Fallback mock data for testing until backend is ready
      console.log('⚠️ Using mock stories as fallback');
      const mockStories = [
        {
          id: 1,
          title: 'The Mystery of the Ancient Temple',
          description: 'Explore an ancient temple filled with riddles and secrets. Test your problem-solving skills!',
          difficulty: 'Medium',
          panels: [
            { id: 1, content: 'You stand before an ancient temple...', order: 1 },
            { id: 2, content: 'The door opens to reveal...', order: 2 }
          ],
          riddles: [
            { id: 1, riddle_content: 'What has keys but no locks?' }
          ]
        },
        {
          id: 2,
          title: 'Adventures in Mathematics',
          description: 'A journey through the world of numbers, equations, and mathematical thinking.',
          difficulty: 'Easy',
          panels: [
            { id: 3, content: 'Welcome to the land of numbers...', order: 1 }
          ],
          riddles: [
            { id: 2, riddle_content: 'What is 2 + 2?' }
          ]
        },
        {
          id: 3,
          title: 'The Science Quest',
          description: 'Discover the wonders of science through interactive experiments and challenges.',
          difficulty: 'Hard',
          panels: [
            { id: 4, content: 'In the laboratory...', order: 1 }
          ],
          riddles: []
        }
      ];
      setStories(mockStories);
    }
  };

  useEffect(() => {
    loadStories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectStory = (story) => {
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
                  <span>📖 {story.panels?.length || 0} Panels</span>
                  <span>🧩 {story.riddles?.length || 0} Riddles</span>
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
