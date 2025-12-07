/**
 * Frontend Test Mock Data
 * Now imports from backend mock data for consistency
 * 
 * Import this in your test files to use consistent mock data
 */

// Import mock data from backend
import {
  mockAccounts,
  mockStories,
  mockRiddles,
  mockHints,
  mockPanels,
  mockAnswers,
  mockInvitations
} from '../../../XploreBackend/data/mockData.js';

/**
 * Helper function to get test user
 */
export const getTestUser = (role = 'solver') => {
  if (role === 'gamemaster') {
    return mockAccounts[0]; // Alexandra (gamemaster)
  }
  return mockAccounts[2]; // Elena (solver)
};

/**
 * Helper function to get test story
 */
export const getTestStory = (storyId = 1) => {
  return mockStories.find(s => s.id === storyId);
};

/**
 * Helper function to get riddles for a story
 */
export const getStoryRiddles = (storyId) => {
  return mockRiddles.filter(r => r.storyId === storyId);
};

/**
 * Helper function to get hints for a riddle
 */
export const getRiddleHints = (riddleId) => {
  return mockHints.filter(h => h.riddleId === riddleId);
};

export {
  mockAccounts,
  mockStories,
  mockRiddles,
  mockHints,
  mockPanels,
  mockAnswers,
  mockInvitations
};

export default {
  mockAccounts,
  mockStories,
  mockRiddles,
  mockHints,
  mockPanels,
  mockAnswers,
  mockInvitations,
  getTestUser,
  getTestStory,
  getStoryRiddles,
  getRiddleHints
};
