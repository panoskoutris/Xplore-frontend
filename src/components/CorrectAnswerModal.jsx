/**
 * CorrectAnswerModal Component (M-10)
 * Displays congratulations message when riddle is answered correctly
 */

import React from 'react';
import { Button } from './index';
import './CorrectAnswerModal.css';

const CorrectAnswerModal = ({ riddleTitle, onClose }) => {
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
          <Button variant="primary" fullWidth size="large" onClick={onClose}>
            Continue →
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CorrectAnswerModal;
