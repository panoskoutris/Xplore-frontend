describe('Answer Riddle - Missing Answer Validation', () => {
  beforeEach(() => {
    // Mock authentication
    const mockUser = {
      id: 1,
      email: 'solver@test.com',
      role: 'solver',
      name: 'Test Solver'
    };

    // Visit the story panel page with authentication
    // This will use the REAL backend at http://localhost:3000
    cy.visit('http://localhost:3001/story/1/panel', {
      onBeforeLoad(win) {
        win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-auth-token'));
        win.localStorage.setItem('xplore_user_data', JSON.stringify(mockUser));
      }
    });

    // Wait for the page to load from real backend
    cy.contains('Panel').should('be.visible');
  });

  it('should show validation message when submitting empty answer', () => {
    // Click "Solve This Riddle" button
    cy.contains('button', 'Solve This Riddle').click();

    // Verify we're on the Answer Riddle page
    cy.url().should('include', '/riddle/');
    cy.url().should('include', '/answer');

    // Verify the riddle content is displayed
    cy.get('input[name="answer"]').should('be.visible');

    // Verify answer page elements are visible
    cy.contains('button', 'Get Hint').should('be.visible');
    cy.contains('button', 'Go Back').should('be.visible');
    cy.contains('Attempts:').should('be.visible');

    // Leave the answer field empty and click Submit
    cy.contains('button', 'Submit Answer').click();

    // Verify browser's native validation message appears
    cy.get('input[name="answer"]:invalid').should('exist');
    
    // Verify the form was not submitted (still on the same page)
    cy.url().should('include', '/answer');
  });
});
