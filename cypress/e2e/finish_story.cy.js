describe('Final Story Panel - Complete Story Flow', () => {
  beforeEach(() => {
    // Set up intercepts FIRST
    cy.intercept('GET', 'http://localhost:3000/api/account/1/story/1/panel', {
      statusCode: 200,
      body: [
        {
          id: 1,
          order: 1,
          title: 'First Panel',
          content: 'This is the first panel content.',
          image_url: null,
          story_title: 'Test Story'
        },
        {
          id: 2,
          order: 2,
          title: 'Final Panel',
          content: 'This is the final panel content.',
          image_url: null,
          story_title: 'Test Story'
        }
      ]
    }).as('getPanels');

    cy.intercept('GET', 'http://localhost:3000/api/account/1/story/1/riddle', {
      statusCode: 200,
      body: []
    }).as('getRiddles');
    
    // Set up mock authentication data
    const mockUser = {
      id: 1,
      email: 'solver@test.com',
      role: 'solver',
      name: 'Test Solver'
    };
    
    // Use cy.window() with onBeforeLoad to set localStorage BEFORE the page loads
    // The storage utility expects JSON.parse, so we stringify the user but the token is already a string
    cy.visit('http://localhost:3001/story/1/panel', {
      onBeforeLoad(win) {
        // Token is stored as JSON-stringified string (Storage.set does JSON.stringify)
        win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-auth-token'));
        // User is stored as JSON-stringified object
        win.localStorage.setItem('xplore_user_data', JSON.stringify(mockUser));
      }
    });
  });

  it('should complete the story when clicking "Complete Story" button on the final panel', () => {
    // Wait for API calls
    cy.wait('@getPanels');
    cy.wait('@getRiddles');
    
    // Verify we're on the first panel
    cy.contains('Panel 1 of 2').should('be.visible');
    cy.contains('First Panel').should('be.visible');
    
    // Navigate to the next (final) panel
    cy.contains('button', 'Next').click();
    
    // Verify we're on the final panel
    cy.contains('Panel 2 of 2').should('be.visible');
    cy.contains('Final Panel').should('be.visible');
    
    // Verify the "Complete Story" button is visible
    cy.contains('button', 'Complete Story').should('be.visible');
    
    // Click the "Complete Story" button
    cy.contains('button', 'Complete Story').click();
    
    // Verify we navigated to the Story Completion page
    cy.url().should('include', '/story-completion');
    
    // Verify the completion page elements are displayed
    cy.contains('Congratulations!').should('be.visible');
    cy.contains('You have successfully completed').should('be.visible');
    cy.contains('Test Story').should('be.visible');
    
    // Verify grade section is displayed (part of completion page)
    cy.contains('Your Performance').should('be.visible');
    
    // Verify the "Back to Homepage" button is available
    cy.contains('button', 'Back to Homepage').should('be.visible');
  });

  it('should not show "Complete Story" button on non-final panels', () => {
    // Intercept API calls - match exact endpoint pattern with accountId=1
    cy.intercept('GET', '**/api/account/1/story/1/panel', {
      statusCode: 200,
      body: [
        {
          id: 1,
          order: 1,
          title: 'First Panel',
          content: 'This is the first panel content.',
          image_url: null,
          story_title: 'Test Story'
        },
        {
          id: 2,
          order: 2,
          title: 'Second Panel',
          content: 'This is the second panel content.',
          image_url: null,
          story_title: 'Test Story'
        }
      ]
    }).as('getPanels');

    cy.intercept('GET', '**/api/account/1/story/1/riddle', {
      statusCode: 200,
      body: []
    }).as('getRiddles');

    // Navigate to story panel page
    cy.visit('http://localhost:3001/story/1/panel');
    
    cy.wait('@getPanels', { timeout: 10000 });
    cy.wait('@getRiddles', { timeout: 10000 });
    
    // Verify we're on the first panel (not the final one)
    cy.contains('Panel 1 of 2').should('be.visible');
    
    // Verify "Complete Story" button is NOT visible
    cy.contains('button', 'Complete Story').should('not.exist');
    
    // Verify "Next" button IS visible instead
    cy.contains('button', 'Next').should('be.visible');
  });
});