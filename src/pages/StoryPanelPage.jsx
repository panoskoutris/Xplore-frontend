/**
 * StoryPanelPage Component (M-8)
 * View story panels and solve riddles
 */

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, useApi, useStory, useNotification } from '../hooks';
import { panelApi, answerApi, hintApi, riddleApi } from '../api';
import { Button, Card, Input, Modal, Loader } from '../components';
import './StoryPanelPage.css';

const StoryPanelPage = () => {
  const { storyId } = useParams();
  const { user } = useAuth();
  const { currentPanel, goToPanel, incrementAttempts } = useStory();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const hasRestoredState = useRef(false);

  const [panels, setPanels] = useState([]);
  const [riddles, setRiddles] = useState([]);
  const [currentPanelIndex, setCurrentPanelIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showHintModal, setShowHintModal] = useState(false);
  const [currentHint, setCurrentHint] = useState(null);
  const [expandedRiddleId, setExpandedRiddleId] = useState(null);
  const [failedRiddles, setFailedRiddles] = useState(new Set()); // Track failed riddles

  // Load failed riddles from localStorage on component mount
  // Clear on fresh load - users get a fresh start each time they visit the story
  useEffect(() => {
    // Clear failed riddles when story page first loads
    localStorage.removeItem(`failedRiddles_${storyId}`);
    setFailedRiddles(new Set());
  }, [storyId]);

  const { loading, execute } = useApi();

  useEffect(() => {
    loadPanels();
    loadRiddles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyId]);

  // Restore panel index from location state if returning from answer page (only once)
  useEffect(() => {
    if (!hasRestoredState.current && location.state?.currentPanelIndex !== undefined && panels.length > 0) {
      const index = location.state.currentPanelIndex;
      setCurrentPanelIndex(index);
      if (panels[index]) {
        goToPanel(panels[index]);
      }
      hasRestoredState.current = true;
      // Clear the state so it doesn't interfere with future navigation
      navigate(location.pathname, { replace: true, state: {} });
    }
    
    // Mark riddle as failed if user gave up after exhausting attempts (this can happen multiple times)
    if (location.state?.failedRiddleId) {
      setFailedRiddles(prev => {
        const updated = new Set([...prev, location.state.failedRiddleId]);
        // Persist to localStorage
        localStorage.setItem(`failedRiddles_${storyId}`, JSON.stringify([...updated]));
        return updated;
      });
    }
  }, [location.state, location.pathname, panels, goToPanel, navigate, storyId]);

  const loadPanels = async () => {
    try {
      const data = await execute(() => panelApi.getAllPanels(user.id, storyId));
      setPanels(data || []);
      if (data && data.length > 0) {
        goToPanel(data[0]);
      }
    } catch (error) {
      console.error('Failed to load panels:', error);
    }
  };

  const loadRiddles = async () => {
    try {
      const data = await execute(() => riddleApi.getStoryRiddles(user.id, storyId));
      setRiddles(data || []);
    } catch (error) {
      console.error('Failed to load riddles:', error);
    }
  };

  // Randomly assign riddles to panels
  const getPanelRiddles = (panelIndex) => {
    if (!riddles.length) return [];
    
    // Use panel index as seed for consistent random assignment
    const panelRiddles = riddles.filter((_, idx) => {
      return (idx + panelIndex) % panels.length === panelIndex % riddles.length;
    });
    
    // Return 0-2 riddles per panel randomly
    const count = (panelIndex % 3); // 0, 1, or 2 riddles
    return panelRiddles.slice(0, count);
  };

  const handleSubmitAnswer = async (riddleId, riddleAnswer) => {
    if (!answer.trim()) {
      showError('Please enter an answer');
      return;
    }

    try {
      await execute(() =>
        answerApi.submitAnswer(user.id, storyId, riddleId, {
          answerText: answer,
          attemptNumber: 1
        })
      );

      showSuccess('Correct answer!');
      incrementAttempts();
      setAnswer('');
      setExpandedRiddleId(null);
    } catch (error) {
      showError('Incorrect answer. Try again!');
      incrementAttempts();
    }
  };

  const handleRequestHint = async (riddleId) => {
    try {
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
  const panelRiddles = getPanelRiddles(currentPanelIndex);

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

          {/* Riddles Section */}
          {panelRiddles.length > 0 && (
            <div className="riddles-section">
              <h3 className="riddles-title">🧩 Riddles for this Panel</h3>
              <div className="riddles-list">
                {panelRiddles.map((riddle, index) => (
                  <div key={`${riddle.id}-${index}`} className="riddle-card">
                    <div 
                      className="riddle-header"
                      onClick={() => setExpandedRiddleId(
                        expandedRiddleId === riddle.id ? null : riddle.id
                      )}
                    >
                      <div className="riddle-preview">
                        <span className="riddle-icon">🎯</span>
                        <span className="riddle-type">{riddle.riddle_type}</span>
                        <p className="riddle-snippet">
                          {riddle.riddle_content?.substring(0, 50)}
                          {riddle.riddle_content?.length > 50 ? '...' : ''}
                        </p>
                      </div>
                      <span className="expand-icon">
                        {expandedRiddleId === riddle.id ? '▼' : '▶'}
                      </span>
                    </div>

                    {expandedRiddleId === riddle.id && (
                      <div className="riddle-expanded">
                        <div className="riddle-full-content">
                          <p>{riddle.riddle_content}</p>
                        </div>
                        
                        {riddle.image_url && (
                          <div className="riddle-image">
                            <img src={riddle.image_url} alt="Riddle" />
                          </div>
                        )}

                        <div className="riddle-answer-section">
                          <Button 
                            variant="primary" 
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/riddle/${riddle.id}/answer`, { 
                                state: { 
                                  riddle: riddle, 
                                  storyId: storyId,
                                  currentPanelIndex: currentPanelIndex,
                                  returnPath: `/story/${storyId}/panel`
                                }
                              });
                            }}
                            disabled={failedRiddles.has(String(riddle.id))}
                            title={failedRiddles.has(String(riddle.id)) ? 'You have exhausted all attempts for this riddle' : ''}
                            fullWidth
                            className="answer-riddle-btn"
                          >
                            {failedRiddles.has(String(riddle.id)) ? '❌ No More Attempts' : '🎯 Go to Answer Page'}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {panelRiddles.length === 0 && (
            <div className="no-riddles">
              <p>📖 No riddles for this panel. Continue reading!</p>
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
            <Button
              variant="primary"
              onClick={handleNextPanel}
              disabled={currentPanelIndex === panels.length - 1}
            >
              Next →
            </Button>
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
