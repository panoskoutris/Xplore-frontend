/**
 * Mock API Providers and Context Wrappers
 * Provides mocked auth, notification, and API contexts for testing
 */

import React from 'react';

/**
 * Mock Auth Context Provider
 */
export const MockAuthProvider = ({ children, value }) => {
  const defaultValue = {
    user: {
      id: 'test-user-123',
      email: 'test@example.com',
      name: 'Test User',
      role: 'solver'
    },
    isAuthenticated: true,
    isLoading: false,
    isGamemaster: () => false,
    isSolver: () => true,
    updateUserRole: jest.fn().mockResolvedValue(undefined),
    logout: jest.fn(),
    ...value
  };

  return (
    <div data-testid="mock-auth-provider">
      {React.cloneElement(children, { __mockAuthContext: defaultValue })}
    </div>
  );
};

/**
 * Mock Notification Context Provider
 */
export const MockNotificationProvider = ({ children, value }) => {
  const defaultValue = {
    showSuccess: jest.fn(),
    showError: jest.fn(),
    showInfo: jest.fn(),
    showWarning: jest.fn(),
    ...value
  };

  return (
    <div data-testid="mock-notification-provider">
      {React.cloneElement(children, { __mockNotificationContext: defaultValue })}
    </div>
  );
};

/**
 * Mock Story Context Provider
 */
export const MockStoryProvider = ({ children, value }) => {
  const defaultValue = {
    currentStory: null,
    startStory: jest.fn(),
    endStory: jest.fn(),
    ...value
  };

  return (
    <div data-testid="mock-story-provider">
      {React.cloneElement(children, { __mockStoryContext: defaultValue })}
    </div>
  );
};

/**
 * Mock StorySession Context Provider
 */
export const MockStorySessionProvider = ({ children, value }) => {
  const defaultValue = {
    solvedRiddles: {},
    failedRiddles: {},
    markRiddleSolved: jest.fn(),
    markRiddleFailed: jest.fn(),
    isRiddleSolved: jest.fn().mockReturnValue(false),
    isRiddleFailed: jest.fn().mockReturnValue(false),
    ...value
  };

  return (
    <div data-testid="mock-story-session-provider">
      {React.cloneElement(children, { __mockStorySessionContext: defaultValue })}
    </div>
  );
};

/**
 * Composite provider wrapper for all contexts
 */
export const AllContextProviders = ({ children, authValue, notificationValue, storyValue, storySessionValue }) => {
  return (
    <MockAuthProvider value={authValue}>
      <MockNotificationProvider value={notificationValue}>
        <MockStoryProvider value={storyValue}>
          <MockStorySessionProvider value={storySessionValue}>
            {children}
          </MockStorySessionProvider>
        </MockStoryProvider>
      </MockNotificationProvider>
    </MockAuthProvider>
  );
};
