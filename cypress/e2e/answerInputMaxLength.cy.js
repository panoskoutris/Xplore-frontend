/**
 * E2E Test: Answer Input Max Length (Unhappy Path)
 * Tests that the system prevents users from entering more than 25 characters
 * and displays an appropriate warning message
 * 
 * Note: This test navigates directly to the answer page with mocked React Router state
 */

describe('Answer Input Max Length - Unhappy Path', () => {
  beforeEach(() => {
    // Intercept API calls that might be made
    cy.intercept('POST', '**/api/account/*/story/*/riddle/*/answer', {
      statusCode: 200,
      body: { isCorrect: false }
    }).as('submitAnswer');

    cy.intercept('GET', '**/api/account/*/story/*/riddle/*/hint/*', {
      statusCode: 200,
      body: { hint: 'This is a hint' }
    }).as('getHint');

    // Visit home page first to set up localStorage
    cy.visit('/');
    
    cy.window().then((win) => {
      win.localStorage.setItem('xplore_auth_token', 'mock-token-123');
      win.localStorage.setItem('xplore_user_data', JSON.stringify({
        id: 1,
        username: 'testuser',
        name: 'Test User',
        email: 'test@example.com',
        role: 'solver'
      }));
    });

    // Navigate directly to answer page with mocked state
    cy.visit('/riddle/1/answer', {
      onBeforeLoad(win) {
        // Mock the location.state that React Router expects
        const riddleData = {
          riddle: {
            id: 1,
            riddleContent: 'What has keys but no locks?',
            correctAnswer: 'keyboard',
            hints: ['It\'s something you use'],
            riddle_type: 'default'
          },
          storyId: 1,
          currentPanelIndex: 0,
          returnPath: '/story/1'
        };

        // Store state in sessionStorage (React Router's fallback)
        const key = `@@router_state_key_riddle_1`;
        win.sessionStorage.setItem(key, JSON.stringify(riddleData));
        
        // Also inject into window for component access
        win.__CYPRESS_RIDDLE_STATE__ = riddleData;
      }
    });
    
    // Wait for answer page to load
    cy.get('input[name="answer"]', { timeout: 10000 }).should('be.visible');
  });

  it('should allow typing up to 25 characters', () => {
    const validInput = 'abcdefghijklmnopqrstuv'; // 22 characters
    
    cy.get('input[name="answer"]')
      .clear()
      .type(validInput);

    cy.get('input[name="answer"]').should('have.value', validInput);
    cy.contains(`${validInput.length} / 25 characters`).should('be.visible');
  });

  it('should prevent typing more than 25 characters', () => {
    const maxLengthInput = 'abcdefghijklmnopqrstuvwxy'; // 25 characters
    const extraCharacters = 'zzz';

    cy.get('input[name="answer"]')
      .clear()
      .type(maxLengthInput);

    cy.get('input[name="answer"]').should('have.value', maxLengthInput);
    cy.contains('25 / 25 characters').should('be.visible');

    cy.get('input[name="answer"]').type(extraCharacters);
    cy.get('input[name="answer"]').should('have.value', maxLengthInput);
  });

  it('should display warning message when reaching 25 character limit', () => {
    const maxLengthInput = 'abcdefghijklmnopqrstuvwxy'; // 25 characters

    cy.get('input[name="answer"]')
      .clear()
      .type(maxLengthInput);

    cy.get('.max-length-warning')
      .should('be.visible')
      .and('contain', '⚠️ You cannot enter more than 25 characters!');
  });

  it('should hide warning message after 3 seconds', () => {
    const maxLengthInput = 'abcdefghijklmnopqrstuvwxy';

    cy.get('input[name="answer"]')
      .clear()
      .type(maxLengthInput);

    cy.get('.max-length-warning').should('be.visible');
    cy.wait(3100);
    cy.get('.max-length-warning').should('not.exist');
  });

  it('should show character counter updating in real-time', () => {
    cy.get('input[name="answer"]').clear();
    
    cy.get('input[name="answer"]').type('a');
    cy.contains('1 / 25 characters').should('be.visible');
    
    cy.get('input[name="answer"]').type('bcde');
    cy.contains('5 / 25 characters').should('be.visible');
    
    cy.get('input[name="answer"]').type('fghijklmnopqrst');
    cy.contains('20 / 25 characters').should('be.visible');
    
    cy.get('input[name="answer"]').type('uvwxy');
    cy.contains('25 / 25 characters').should('be.visible');
  });
});
