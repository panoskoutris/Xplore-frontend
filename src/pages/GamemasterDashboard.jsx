/**
 * GamemasterDashboard Component
 * Dashboard for gamemasters to manage stories and riddles
 */

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, useApi, useNotification } from '../hooks';
import { riddleApi, invitationApi, storyApi } from '../api';
import { Button, Card, Modal, Input, Loader } from '../components';
import './GamemasterDashboard.css';

const GamemasterDashboard = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { loading, execute } = useApi();
  const navigate = useNavigate();

  const [stories, setStories] = useState([]);
  const [riddles, setRiddles] = useState([]);
  const [showRiddleModal, setShowRiddleModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [newRiddle, setNewRiddle] = useState({
    riddle_content: '',
    correct_answer: '',
    hints: ['']
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storiesData, riddlesData] = await Promise.all([
        execute(() => storyApi.getAllStories(user.id)),
        execute(() => riddleApi.getAllRiddles(user.id))
      ]);
      setStories(storiesData || []);
      setRiddles(riddlesData || []);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleCreateRiddle = async () => {
    try {
      await execute(() =>
        riddleApi.createCustomRiddle(user.id, 1, {
          riddle_type: 'custom',
          riddle_content: newRiddle.riddle_content,
          correct_answer: newRiddle.correct_answer,
          answered: false,
          hints: newRiddle.hints.filter((h) => h.trim())
        })
      );

      showSuccess('Custom riddle created!');
      setShowRiddleModal(false);
      setNewRiddle({ riddle_content: '', correct_answer: '', hints: [''] });
      loadData();
    } catch (error) {
      showError('Failed to create riddle');
    }
  };

  const handleSendInvitation = async (solverId) => {
    try {
      await execute(() =>
        invitationApi.createInvitation(user.id, {
          to: solverId,
          storyId: 1,
          status: 'PENDING',
          message: 'Join me in this story!'
        })
      );

      showSuccess('Invitation sent!');
      setShowInviteModal(false);
    } catch (error) {
      showError('Failed to send invitation');
    }
  };

  return (
    <div className="gamemaster-dashboard">
      <div className="dashboard-header">
        <h1>Game Master Dashboard</h1>
        <div className="dashboard-actions">
          <Button variant="primary" onClick={() => navigate('/gamemaster/riddles')}>
            + Riddle Options
          </Button>
          <Button variant="secondary" onClick={() => setShowInviteModal(true)}>
            📨 Send Invitation
          </Button>
        </div>
      </div>

      <div className="dashboard-content">
        <section className="dashboard-section">
          <h2>Your Stories</h2>
          <div className="cards-grid">
            {stories.length > 0 ? (
              stories.map((story) => (
                <Card key={story.id} title={story.title} hoverable>
                  <p>{story.description}</p>
                  <div className="story-stats">
                    <span>📖 {story.panels?.length || 0} Panels</span>
                    <span>🧩 {story.riddles?.length || 0} Riddles</span>
                  </div>
                </Card>
              ))
            ) : (
              <p>No stories yet</p>
            )}
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Your Custom Riddles</h2>
          <div className="cards-grid">
            {riddles.length > 0 ? (
              riddles.map((riddle, index) => (
                <Card key={index} title={`Riddle ${index + 1}`} hoverable>
                  <p>{riddle.riddle_content}</p>
                  <span className="riddle-type">{riddle.riddle_type}</span>
                </Card>
              ))
            ) : (
              <p>No custom riddles yet</p>
            )}
          </div>
        </section>
      </div>

      {/* Create Riddle Modal */}
      <Modal
        isOpen={showRiddleModal}
        onClose={() => setShowRiddleModal(false)}
        title="Create Custom Riddle"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowRiddleModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateRiddle}>
              Create
            </Button>
          </>
        }
      >
        <Input
          label="Riddle Content"
          name="riddle_content"
          value={newRiddle.riddle_content}
          onChange={(e) => setNewRiddle({ ...newRiddle, riddle_content: e.target.value })}
          placeholder="Enter your riddle..."
        />
        <Input
          label="Correct Answer"
          name="correct_answer"
          value={newRiddle.correct_answer}
          onChange={(e) => setNewRiddle({ ...newRiddle, correct_answer: e.target.value })}
          placeholder="Enter the correct answer..."
        />
        <Input
          label="Hint (optional)"
          name="hint"
          value={newRiddle.hints[0]}
          onChange={(e) => setNewRiddle({ ...newRiddle, hints: [e.target.value] })}
          placeholder="Enter a hint..."
        />
      </Modal>

      {/* Send Invitation Modal */}
      <Modal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        title="Send Invitation"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowInviteModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => handleSendInvitation(3)}>
              Send
            </Button>
          </>
        }
      >
        <p>Invite a solver to join your story!</p>
        <Input label="Solver ID" name="solver_id" type="number" placeholder="Enter solver ID..." />
      </Modal>
    </div>
  );
};

export default GamemasterDashboard;
