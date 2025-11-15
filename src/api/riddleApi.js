/**
 * Riddle API Service
 * API methods for riddle operations
 */

import apiClient, { handleApiResponse } from './client.js';

/**
 * Get all riddles (gamemaster view)
 * @param {number} accountId - Account ID
 * @returns {Promise} - API response with riddles array
 */
export const getAllRiddles = async (accountId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}/riddle`)
  );
};

/**
 * Create custom riddle
 * @param {number} accountId - Account ID (gamemaster)
 * @param {number} storyId - Story ID
 * @param {Object} riddleData - Riddle data
 * @returns {Promise} - API response
 */
export const createCustomRiddle = async (accountId, storyId, riddleData) => {
  return handleApiResponse(
    apiClient.post(`/account/${accountId}/story/${storyId}/riddle`, {
      role: 'gamemaster',
      riddle: riddleData
    })
  );
};

/**
 * Update/integrate riddle
 * @param {number} accountId - Account ID (gamemaster)
 * @param {number} storyId - Story ID
 * @param {number} riddleId - Riddle ID
 * @param {Object} riddleData - Updated riddle data
 * @returns {Promise} - API response
 */
export const updateRiddle = async (accountId, storyId, riddleId, riddleData) => {
  return handleApiResponse(
    apiClient.put(`/account/${accountId}/story/${storyId}/riddle/${riddleId}`, riddleData)
  );
};

const riddleApi = {
  getAllRiddles,
  createCustomRiddle,
  updateRiddle
};

export default riddleApi;

