/**
 * StoryPanelPage Component (M-8)
 * View story panels and solve riddles
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth, useApi, useStory, useNotification } from '../hooks';
import { panelApi, answerApi, hintApi } from '../api';
import { Button, Card, Input, Modal, Loader } from '../components';
import './StoryPanelPage.css';

const StoryPanelPage = () => {
  const { storyId } = useParams();
  const { user } = useAuth();
  const { currentStory, currentPanel, goToPanel, incrementAttempts } = useStory();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  const [panels, setPanels] = useState([]);
  const [currentPanelIndex, setCurrentPanelIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showHintModal, setShowHintModal] = useState(false);
  const [currentHint, setCurrentHint] = useState(null);
  const [storyTitle, setStoryTitle] = useState('');

  const { loading, execute } = useApi();

  useEffect(() => {
    loadPanels();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyId]);

  const loadPanels = async () => {
    try {
      const data = await execute(() => panelApi.getAllPanels(user.id, storyId));
      setPanels(data || []);
      if (data && data.length > 0) {
        goToPanel(data[0]);
        // Get story title from first panel or currentStory
        setStoryTitle(data[0]?.story_title || currentStory?.title || currentStory?.name || 'the story');
      }
    } catch (error) {
      console.error('Failed to load panels:', error);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      showError('Please enter an answer');
      return;
    }

    try {
      const riddleId = currentPanel?.riddle_id || 1;
      await execute(() =>
        answerApi.submitAnswer(user.id, storyId, riddleId, {
          answerText: answer,
          attemptNumber: 1
        })
      );

      showSuccess('Correct! Moving to next panel...');
      incrementAttempts();
      setAnswer('');

      // Move to next panel
      if (currentPanelIndex < panels.length - 1) {
        const nextIndex = currentPanelIndex + 1;
        setCurrentPanelIndex(nextIndex);
        goToPanel(panels[nextIndex]);
      } else {
        // This is the last panel - navigate to completion page
        showSuccess('Story completed!');
        navigate('/story-completion', {
          state: { storyName: storyTitle || currentStory?.title || currentStory?.name || 'the story' }
        });
      }
    } catch (error) {
      showError('Incorrect answer. Try again!');
      incrementAttempts();
    }
  };

  const handleRequestHint = async () => {
    try {
      const riddleId = currentPanel?.riddle_id || 1;
      const data = await execute(() => hintApi.getHint(user.id, storyId, riddleId, 1));
      setCurrentHint(data);
      setShowHintModal(true);
    } catch (error) {
      showError('Failed to get hint');
    }
  };

  const handleNextPanel = () => {
    if (currentPanelIndex < panels.length - 1) {
      const nextIndex = currentPanelIndex + 1;
      setCurrentPanelIndex(nextIndex);
      goToPanel(panels[nextIndex]);
    }
  };

  const handlePreviousPanel = () => {
    if (currentPanelIndex > 0) {
      const prevIndex = currentPanelIndex - 1;
      setCurrentPanelIndex(prevIndex);
      goToPanel(panels[prevIndex]);
    }
  };

  if (loading && panels.length === 0) {
    return <Loader fullScreen text="Loading story..." />;
  }

  const panel = panels[currentPanelIndex];

  return (
    <div className="story-panel-page">
      <div className="story-header">
        <Button variant="ghost" onClick={() => navigate(`/story/${storyId}`)}>
          ← Back to Story Info
        </Button>
        <span className="panel-indicator">
          Panel {currentPanelIndex + 1} of {panels.length}
        </span>
      </div>

      {panel && (
        <Card className="story-panel">
          <h2>{panel.title || `Panel ${panel.order}`}</h2>
          <div className="panel-content">
            <p>{panel.content}</p>
          </div>

          {panel.hasRiddle && (
            <div className="riddle-section">
              <h3>🧩 Riddle</h3>
              <p className="riddle-text">{panel.riddleContent || 'Solve this riddle to continue...'}</p>

              <div className="answer-section">
                <Input
                  label="Your Answer"
                  name="answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Enter your answer..."
                />
                <div className="answer-actions">
                  <Button variant="primary" onClick={handleSubmitAnswer}>
                    Submit Answer
                  </Button>
                  <Button variant="secondary" onClick={handleRequestHint}>
                    💡 Get Hint
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="panel-navigation">
            <Button
              variant="ghost"
              onClick={handlePreviousPanel}
              disabled={currentPanelIndex === 0}
            >
              ← Previous
            </Button>
            {currentPanelIndex === panels.length - 1 ? (
              <Button
                variant="primary"
                onClick={() => navigate('/story-completion', {
                  state: { storyName: storyTitle || currentStory?.title || currentStory?.name || 'the story' }
                })}
              >
                🎉 Complete Story
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleNextPanel}
              >
                Next →
              </Button>
            )}
          </div>
        </Card>
      )}

      <Modal
        isOpen={showHintModal}
        onClose={() => setShowHintModal(false)}
        title="💡 Hint"
      >
        <p>{currentHint?.hintContent || 'Here\'s a hint to help you...'}</p>
        <Button variant="primary" onClick={() => setShowHintModal(false)} fullWidth>
          Got it!
        </Button>
      </Modal>
    </div>
  );
};

export default StoryPanelPage;
