/**
 * AnswerRiddlePage Component (M-9)
 * Displays a riddle and allows user to submit an answer
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotification } from '../hooks';
import { Button, Input, Card, Loader } from '../components';
import HintModal from '../components/HintModal';
import CorrectAnswerModal from '../components/CorrectAnswerModal';
import IncorrectAnswerModal from '../components/IncorrectAnswerModal';
import { riddleApi } from '../api';
import './AnswerRiddlePage.css';

const AnswerRiddlePage = () => {
  const { riddleId } = useParams();
  const navigate = useNavigate();
  const { showError } = useNotification();

  const [riddle, setRiddle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [maxAttempts] = useState(3);

  const [showHint, setShowHint] = useState(false);
  const [showCorrect, setShowCorrect] = useState(false);
  const [showIncorrect, setShowIncorrect] = useState(false);

  useEffect(() => {
    const fetchRiddle = async () => {
      try {
        setLoading(true);
        const response = await riddleApi.getRiddle(riddleId);
        setRiddle(response.data);
      } catch (err) {
        setError(err.message || 'Failed to load riddle');
      } finally {
        setLoading(false);
      }
    };

    if (riddleId) {
      fetchRiddle();
    }
  }, [riddleId]);

  const handleRequestHint = async () => {
    setShowHint(true);
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();

    if (!answer.trim()) {
      setError('Please enter an answer');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await riddleApi.checkAnswer(riddleId, answer.trim());

      if (response.data.isCorrect) {
        setShowCorrect(true);
      } else {
        setAttempts(attempts + 1);
        if (attempts + 1 >= maxAttempts) {
          showError('Maximum attempts reached. Try again later.');
        }
        setShowIncorrect(true);
        setAnswer('');
      }
    } catch (err) {
      setError(err.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCorrectAnswerClose = () => {
    setShowCorrect(false);
    navigate(-1);
  };

  const handleRetry = () => {
    setShowIncorrect(false);
  };

  if (loading) {
    return (
      <div className="answer-riddle-loading">
        <Loader size="large" />
      </div>
    );
  }

  if (!riddle) {
    return (
      <div className="answer-riddle-error">
        <h2>Riddle Not Found</h2>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  const canAttemptMore = attempts < maxAttempts;

  return (
    <div className="answer-riddle-page">
      <div className="answer-riddle-container">
        {/* Left Side - Riddle Description */}
        <div className="riddle-description-section">
          <Card className="riddle-card">
            <h1 className="riddle-title">{riddle.title}</h1>

            <div className="riddle-content">
              <p className="riddle-text">{riddle.description}</p>

              {riddle.hint && (
                <div className="riddle-hint-box">
                  <p><strong>💡 Hint:</strong> Click the Hint button below for guidance</p>
                </div>
              )}
            </div>

            <div className="riddle-progress">
              <div className="progress-label">
                Attempts: <strong>{attempts} / {maxAttempts}</strong>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${(attempts / maxAttempts) * 100}%` }}
                />
              </div>
            </div>

            <div className="riddle-actions">
              <Button
                variant="secondary"
                size="large"
                fullWidth
                onClick={handleRequestHint}
              >
                💡 Get Hint
              </Button>
              <Button
                variant="ghost"
                size="large"
                fullWidth
                onClick={() => navigate(-1)}
              >
                ← Go Back
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Side - Image and Answer Form */}
        <div className="riddle-answer-section">
          {riddle.image && (
            <Card className="riddle-image-card">
              <img src={riddle.image} alt={riddle.title} className="riddle-image" />
            </Card>
          )}

          <Card className="riddle-form-card">
            <h2 className="form-title">Submit Your Answer</h2>

            <form onSubmit={handleSubmitAnswer} className="answer-form">
              <Input
                label="Your Answer"
                name="answer"
                type="text"
                placeholder="Type your answer here..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                error={error}
                disabled={!canAttemptMore}
                required
              />

              {!canAttemptMore && (
                <div className="max-attempts-message">
                  <p>You've reached the maximum number of attempts. Try again later!</p>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="large"
                fullWidth
                loading={submitting}
                disabled={!canAttemptMore || submitting}
              >
                {submitting ? 'Checking...' : 'Submit Answer'}
              </Button>
            </form>
          </Card>
        </div>
      </div>

      {/* Modals */}
      {showHint && riddle.hint && (
        <HintModal
          hint={riddle.hint}
          onClose={() => setShowHint(false)}
        />
      )}

      {showCorrect && (
        <CorrectAnswerModal
          riddleTitle={riddle.title}
          onClose={handleCorrectAnswerClose}
        />
      )}

      {showIncorrect && (
        <IncorrectAnswerModal
          onRetry={handleRetry}
          attemptsRemaining={maxAttempts - attempts - 1}
        />
      )}
    </div>
  );
};

export default AnswerRiddlePage;
