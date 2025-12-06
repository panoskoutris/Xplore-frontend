describe('Final Story Panel - Complete Story Flow', () => {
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

  it('should complete the story when clicking "Complete Story" button on the final panel', () => {
    // Wait for real backend data to load
    cy.get('body').should('contain', 'Panel');
    
    // Navigate to the last panel by clicking Next until we see "Complete Story" button
    const clickNextUntilFinalPanel = () => {
      cy.get('body').then(($body) => {
        if ($body.text().includes('Complete Story')) {
          // We're on the final panel, verify button is visible
          cy.contains('button', 'Complete Story').should('be.visible');
        } else if ($body.text().includes('Next')) {
          // Not on final panel yet, click Next
          cy.contains('button', 'Next').click();
          cy.wait(500);
          clickNextUntilFinalPanel();
        }
      });
    };
    
    clickNextUntilFinalPanel();
    
    // Click the "Complete Story" button
    cy.contains('button', 'Complete Story').click();
    
    // Verify we navigated to the Story Completion page
    cy.url().should('include', '/story-completion');
    
    // Verify the completion page elements are displayed
    cy.contains('Congratulations!').should('be.visible');
    cy.contains('You have successfully completed').should('be.visible');
    
    // Verify grade section is displayed (part of completion page)
    cy.contains('Your Performance').should('be.visible');
    
    // Verify the "Back to Homepage" button is available
    cy.contains('button', 'Back to Homepage').should('be.visible');
  });

  it('should not show "Complete Story" button on non-final panels', () => {
    // Verify we're on the first panel (uses real backend data)
    cy.get('body').should('contain', 'Panel');
    
    // Verify "Complete Story" button is NOT visible
    cy.contains('button', 'Complete Story').should('not.exist');
    
    // Verify "Next" button IS visible (if story has multiple panels)
    cy.get('body').then(($body) => {
      if ($body.text().includes('Next')) {
        cy.contains('button', 'Next').should('be.visible');
      }
    });
  });
});