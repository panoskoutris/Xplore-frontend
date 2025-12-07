// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

// Custom command to visit Answer Riddle Page with state
Cypress.Commands.add('visitAnswerPage', (riddleData) => {
  // Set authentication in localStorage
  cy.window().then((win) => {
    win.localStorage.setItem('xplore_auth_token', 'mock-token-123');
    win.localStorage.setItem('xplore_user_data', JSON.stringify({
      id: 1,
      name: 'Test User',
      email: 'test@example.com',
      role: 'solver'
    }));
  });

  // Visit the answer page directly with onBeforeLoad to inject state
  cy.visit(`/riddle/${riddleData.riddle.id}/answer`, {
    onBeforeLoad(win) {
      // Mock React Router's location.state by intercepting the useLocation hook
      const originalPushState = win.history.pushState.bind(win.history);
      const originalReplaceState = win.history.replaceState.bind(win.history);
      
      // Override pushState to always include our riddle data
      win.history.pushState = function(state, title, url) {
        return originalPushState({ ...state, ...riddleData }, title, url);
      };
      
      win.history.replaceState = function(state, title, url) {
        return originalReplaceState({ ...state, ...riddleData }, title, url);
      };
      
      // Set initial state
      originalReplaceState(riddleData, '', win.location.pathname);
    }
  });
});
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
