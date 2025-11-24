/**
 * CreateRiddlesPage Component (M-18)
 * Gamemaster can create custom riddles
 */

import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotification } from '../hooks';
import { Button, Input, Card } from '../components';
import { riddleApi } from '../api';
import './CreateRiddlesPage.css';

const CreateRiddlesPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const storyId = location.state?.storyId;
  const { showSuccess, showError } = useNotification();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    answer: '',
    hint: '',
    difficulty: 'medium',
    category: '',
    image: ''
  });
  const [errors, setErrors] = useState({});

  const difficulties = ['Easy', 'Medium', 'Hard'];
  const categories = ['Logic', 'Math', 'Language', 'Science', 'History', 'General'];

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Riddle description is required';
    }

    if (!formData.answer.trim()) {
      newErrors.answer = 'Answer is required';
    }

    if (!formData.hint.trim()) {
      newErrors.hint = 'Hint is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      await riddleApi.createRiddle(formData);

      showSuccess('Riddle created successfully!');
      setTimeout(() => {
        if (storyId) {
          navigate(`/story/${storyId}`);
        } else {
          navigate('/stories');
        }
      }, 500);
    } catch (error) {
      showError(error.message || 'Failed to create riddle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-riddles-page">
      <div className="create-riddles-header">
        <Button
          variant="ghost"
          size="small"
          onClick={() => navigate(-1)}
        >
          ← Back
        </Button>
        <h1>Create a New Riddle</h1>
        <p className="create-riddles-subtitle">
          Design an engaging riddle for your story
        </p>
      </div>

      <div className="create-riddles-container">
        <Card className="create-riddles-card">
          <form onSubmit={handleSubmit} className="create-riddles-form">
            <div className="form-section">
              <h2 className="form-section-title">Riddle Details</h2>

              <Input
                label="Riddle Title"
                name="title"
                type="text"
                placeholder="Enter an engaging title for your riddle"
                value={formData.title}
                onChange={handleInputChange}
                error={errors.title}
                required
              />

              <div className="form-group">
                <label htmlFor="description" className="form-label">
                  Riddle Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  className="form-textarea"
                  placeholder="Write your riddle here. Be creative and engaging!"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="6"
                  required
                />
                {errors.description && (
                  <span className="form-error">{errors.description}</span>
                )}
              </div>

              <Input
                label="Correct Answer"
                name="answer"
                type="text"
                placeholder="What is the answer to this riddle?"
                value={formData.answer}
                onChange={handleInputChange}
                error={errors.answer}
                required
              />

              <div className="form-group">
                <label htmlFor="hint" className="form-label">
                  Hint for Solver *
                </label>
                <textarea
                  id="hint"
                  name="hint"
                  className="form-textarea"
                  placeholder="Provide a helpful hint to guide solvers"
                  value={formData.hint}
                  onChange={handleInputChange}
                  rows="3"
                  required
                />
                {errors.hint && (
                  <span className="form-error">{errors.hint}</span>
                )}
              </div>
            </div>

            <div className="form-section">
              <h2 className="form-section-title">Additional Settings</h2>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="difficulty" className="form-label">
                    Difficulty Level
                  </label>
                  <select
                    id="difficulty"
                    name="difficulty"
                    className="form-select"
                    value={formData.difficulty}
                    onChange={handleInputChange}
                  >
                    {difficulties.map(d => (
                      <option key={d} value={d.toLowerCase()}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="category" className="form-label">
                    Category
                  </label>
                  <select
                    id="category"
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="">Select a category</option>
                    {categories.map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <Input
                label="Image URL (Optional)"
                name="image"
                type="url"
                placeholder="https://example.com/image.jpg"
                value={formData.image}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-actions">
              <Button
                type="submit"
                variant="primary"
                size="large"
                fullWidth
                loading={loading}
              >
                {loading ? 'Creating Riddle...' : 'Create Riddle'}
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="large"
                fullWidth
                onClick={() => navigate(-1)}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default CreateRiddlesPage;
