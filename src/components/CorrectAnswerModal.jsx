/**
 * CorrectAnswerModal Component (M-10)
 * Displays congratulations message when riddle is answered correctly
 */

import React from 'react';
import { Button } from './index';
import './CorrectAnswerModal.css';

const CorrectAnswerModal = ({ riddleTitle, onClose, storyId, nextPanelIndex, navigate }) => {
  const handleContinue = () => {
    if (navigate && storyId && nextPanelIndex !== undefined) {
      // Navigate back to story panel page with the next panel index
      navigate(`/story/${storyId}/panel`, {
        state: { currentPanelIndex: nextPanelIndex }
      });
    } else {
      // Fallback to onClose if navigation props not provided
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content correct-answer-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-body congratulations">
          <div className="congratulations-icon">🎉</div>
          <h2>Congratulations!</h2>
          <p className="congratulations-message">
            You've successfully solved the riddle!
          </p>
          {riddleTitle && (
            <p className="riddle-name">"{riddleTitle}"</p>
          )}
          <p className="success-text">Great job! Keep solving to complete the story.</p>
        </div>

        <div className="modal-footer">
          <Button variant="primary" fullWidth size="large" onClick={handleContinue}>
            Continue →
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CorrectAnswerModal;
