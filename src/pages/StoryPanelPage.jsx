/**
 * StoryPanelPage Component (M-8)
 * View story panels and solve riddles
 * Maintains session-level riddle locking state that persists across panel navigation
 */

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth, useApi, useStory, useNotification } from '../hooks';
import { useStorySession } from '../context/StorySessionContext';
import { panelApi, answerApi, hintApi, riddleApi } from '../api';
import { Button, Card, Modal, Loader } from '../components';
import './StoryPanelPage.css';

const StoryPanelPage = () => {
  const { storyId } = useParams();
  const { user } = useAuth();
  const { currentStory, goToPanel, incrementAttempts } = useStory();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const hasRestoredState = useRef(false);
  
  // Get session-level riddle locking state from context
  const { solvedRiddles, failedRiddles, initializeSession } = useStorySession();

  // Panels and riddles data
  const [panels, setPanels] = useState([]);
  const [riddles, setRiddles] = useState([]);
  const [currentPanelIndex, setCurrentPanelIndex] = useState(0);
  const [storyTitle, setStoryTitle] = useState('');
  
  // UI state
  const [answer, setAnswer] = useState('');
  const [showHintModal, setShowHintModal] = useState(false);
  const [currentHint, setCurrentHint] = useState(null);
  const [expandedRiddleId, setExpandedRiddleId] = useState(null);

  const { loading, execute } = useApi();

  // Initialize session when story changes
  useEffect(() => {
    initializeSession(storyId);
    loadPanels();
    loadRiddles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyId]);

  // Restore panel index from location state if returning from answer page (only once)
  useEffect(() => {
    if (!hasRestoredState.current && location.state?.currentPanelIndex !== undefined && panels.length > 0) {
      const index = Math.max(0, Math.min(location.state.currentPanelIndex, panels.length - 1));
      setCurrentPanelIndex(index);
      if (panels[index]) {
        goToPanel(panels[index]);
      }
      hasRestoredState.current = true;
    }
  }, [location.state?.currentPanelIndex, panels, goToPanel]);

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

  const loadRiddles = async () => {
    try {
      const data = await execute(() => riddleApi.getStoryRiddles(user.id, storyId));
      setRiddles(data || []);
    } catch (error) {
      console.error('Failed to load riddles:', error);
    }
  };

  // Navigate to answer page
  const goToAnswerPage = (riddle) => {
    if (solvedRiddles.has(String(riddle.id))) {
      showError('You already solved this riddle! Keep doing amazing! 🎉');
      return;
    }
    if (failedRiddles.has(String(riddle.id))) {
      showError('You have exhausted all attempts for this riddle.');
      return;
    }
    
    navigate(`/riddle/${riddle.id}/answer`, { 
      state: { 
        riddle: riddle, 
        storyId: storyId,
        currentPanelIndex: currentPanelIndex,
        returnPath: `/story/${storyId}/panel`
      }
    });
  };

  // Randomly assign riddles to panels
  const getPanelRiddles = (panelIndex) => {
    if (!riddles.length || !panels.length) return [];
    
    // Distribute riddles evenly across panels - each riddle appears in only one panel
    const riddlesPerPanel = Math.ceil(riddles.length / panels.length);
    const startIdx = panelIndex * riddlesPerPanel;
    const endIdx = Math.min(startIdx + riddlesPerPanel, riddles.length);
    
    const result = riddles.slice(startIdx, endIdx);
    return result;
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
                              goToAnswerPage(riddle);
                            }}
                            disabled={failedRiddles.has(String(riddle.id)) || solvedRiddles.has(String(riddle.id))}
                            title={
                              failedRiddles.has(String(riddle.id)) 
                                ? 'You have exhausted all attempts for this riddle'
                                : solvedRiddles.has(String(riddle.id))
                                ? 'You have already solved this riddle'
                                : ''
                            }
                            fullWidth
                            className="answer-riddle-btn"
                          >
                            {failedRiddles.has(String(riddle.id)) 
                              ? '❌ No More Attempts' 
                              : solvedRiddles.has(String(riddle.id))
                              ? '✅ Already Solved'
                              : '🎯 Go to Answer Page'}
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
