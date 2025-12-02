// ***********************************************
// Custom commands for Xplore E2E tests
// ***********************************************

/**
 * Custom command to login
 * @param {string} username - The username to login with
 * @param {string} password - The password to login with
 */
Cypress.Commands.add('login', (username, password) => {
  cy.visit('/login');
  cy.get('input[name="username"]').type(username);
  cy.get('input[name="password"]').type(password);
  cy.get('button[type="submit"]').click();
  cy.url().should('include', '/role-selection');
});

/**
 * Custom command to select role
 * @param {string} role - Either 'solver' or 'gamemaster'
 */
Cypress.Commands.add('selectRole', (role) => {
  cy.contains('button', new RegExp(role, 'i')).click();
});

/**
 * Custom command to select a story
 * @param {number} storyIndex - Index of the story to select (0-based)
 */
Cypress.Commands.add('selectStory', (storyIndex = 0) => {
  cy.get('.story-card').eq(storyIndex).find('button').contains(/start|continue/i).click();
});

/**
 * Custom command to navigate to a panel with riddle
 * Assumes user is already on a story view page
 */
Cypress.Commands.add('navigateToRiddlePanel', () => {
  // Click on the first panel or navigate to next until we find one with a riddle
  cy.get('button').contains(/next|continue/i).click();
});

/**
 * Custom command to answer a riddle
 * @param {string} answer - The answer text
 */
Cypress.Commands.add('answerRiddle', (answer) => {
  cy.get('input[type="text"], textarea').first().type(answer);
  cy.get('button[type="submit"]').click();
});

/**
 * Custom command to verify correct answer modal
 */
Cypress.Commands.add('verifyCorrectAnswerModal', () => {
  cy.get('.correct-answer-modal, [class*="correct"]', { timeout: 5000 })
    .should('be.visible');
  cy.contains(/correct|success|well done/i).should('be.visible');
});

/**
 * Custom command to verify incorrect answer modal
 */
Cypress.Commands.add('verifyIncorrectAnswerModal', () => {
  cy.get('.incorrect-answer-modal, [class*="incorrect"]', { timeout: 5000 })
    .should('be.visible');
  cy.contains(/incorrect|wrong|try again/i).should('be.visible');
});
