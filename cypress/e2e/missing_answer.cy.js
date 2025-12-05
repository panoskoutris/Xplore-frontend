describe('Answer Riddle - Missing Answer Validation', () => {
  beforeEach(() => {
    // Set up intercepts for API calls
    cy.intercept('GET', 'http://localhost:3000/api/account/1/story/1/panel', {
      statusCode: 200,
      body: [
        {
          id: 1,
          order: 1,
          title: 'Test Panel',
          content: 'Test panel content',
          image_url: null,
          story_title: 'Test Story'
        }
      ]
    }).as('getPanels');

    cy.intercept('GET', 'http://localhost:3000/api/account/1/story/1/riddle', {
      statusCode: 200,
      body: [
        {
          id: 1,
          riddle_content: 'What is 2 + 2?',
          riddle_type: 'default',
          correctAnswer: '4',
          hints: []
        }
      ]
    }).as('getRiddles');

    // Mock authentication
    const mockUser = {
      id: 1,
      email: 'solver@test.com',
      role: 'solver',
      name: 'Test Solver'
    };

    // Visit the story panel page with authentication
    cy.visit('http://localhost:3001/story/1/panel', {
      onBeforeLoad(win) {
        win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-auth-token'));
        win.localStorage.setItem('xplore_user_data', JSON.stringify(mockUser));
      }
    });

    // Wait for page to load
    cy.wait('@getPanels');
    cy.wait('@getRiddles');
  });

  it('should show validation message when submitting empty answer', () => {
    // Click "Solve This Riddle" button
    cy.contains('button', 'Solve This Riddle').click();

    // Verify we're on the Answer Riddle page
    cy.url().should('include', '/riddle/1/answer');

    // Verify the riddle content is displayed
    cy.contains('What is 2 + 2?').should('be.visible');

    // Verify answer page elements are visible
    cy.get('input[name="answer"]').should('be.visible');
    cy.contains('button', 'Get Hint').should('be.visible');
    cy.contains('button', 'Go Back').should('be.visible');
    cy.contains('Attempts:').should('be.visible');

    // Leave the answer field empty and click Submit
    cy.contains('button', 'Submit Answer').click();

    // Verify browser's native validation message appears
    cy.get('input[name="answer"]:invalid').should('exist');
    
    // Verify the form was not submitted (still on the same page)
    cy.url().should('include', '/riddle/1/answer');
  });
});
