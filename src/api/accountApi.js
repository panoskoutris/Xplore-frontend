/**
 * Account API Service
 * API methods for account operations
 */

import apiClient, { handleApiResponse } from './client.js';

/**
 * Update account role
 * @param {number} accountId - Account ID
 * @param {string} role - New role ('gamemaster' or 'solver')
 * @returns {Promise} - API response
 */
export const updateAccountRole = async (accountId, role) => {
  return handleApiResponse(
    apiClient.put(`/account/${accountId}`, { role })
  );
};

/**
 * Delete account
 * @param {number} accountId - Account ID
 * @returns {Promise} - API response
 */
export const deleteAccount = async (accountId) => {
  return handleApiResponse(
    apiClient.delete(`/account/${accountId}`)
  );
};

/**
 * Get account by ID (if needed for profile)
 * @param {number} accountId - Account ID
 * @returns {Promise} - API response
 */
export const getAccount = async (accountId) => {
  return handleApiResponse(
    apiClient.get(`/account/${accountId}`)
  );
};

const accountApi = {
  updateAccountRole,
  deleteAccount,
  getAccount
};

export default accountApi;

