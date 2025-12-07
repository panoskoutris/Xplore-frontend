/**
 * Test Utilities and Helpers
 * Common utilities for rendering components with necessary providers
 */

import React from 'react';
import { render as rtlRender } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

/**
 * Custom render function that wraps components with providers
 */
export function render(
  ui,
  {
    route = '/',
    ...renderOptions
  } = {}
) {
  window.history.pushState({}, 'Test page', route);

  function Wrapper({ children }) {
    return (
      <BrowserRouter>
        {children}
      </BrowserRouter>
    );
  }

  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
}

// Re-export everything from React Testing Library
export * from '@testing-library/react';
export { render };

/**
 * Mock data for testing
 */
export const mockUser = {
  id: 'test-user-123',
  email: 'test@example.com',
  name: 'Test User',
  role: 'solver'
};

export const mockStory = {
  id: 'story-1',
  title: 'The Lost Kingdom',
  description: 'A thrilling adventure through a magical kingdom',
  difficulty: 'Medium',
  author: 'Test Author',
  panels: [
    {
      id: 'panel-1',
      title: 'Panel 1',
      content: 'Welcome to the kingdom',
      riddleId: 'riddle-1'
    }
  ],
  totalPanels: 1,
  totalRiddles: 1
};

export const mockRiddle = {
  id: 'riddle-1',
  title: 'The First Riddle',
  riddleContent: 'I speak without a mouth and hear without ears. What am I?',
  riddle_content: 'I speak without a mouth and hear without ears. What am I?',
  correctAnswer: 'echo',
  hints: [
    'You might hear me in a canyon',
    'I am the repetition of sound'
  ],
  image_url: null
};

export const mockPanel = {
  id: 'panel-1',
  title: 'Welcome',
  content: 'Welcome to the story',
  riddleId: 'riddle-1',
  storyId: 'story-1'
};
