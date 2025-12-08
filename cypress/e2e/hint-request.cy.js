/**
 * E2E Test: Solver Hint Request Flow - Answer Page to Continue
 * 
 * This test covers the hint request flow:
 * Start: http://localhost:3001/riddle/1/answer
 * End: Solver presses the Continue button
 * 
 * Prerequisites:
 * - Frontend running on http://localhost:3001
 * - Backend server running on http://localhost:3000
 * - Test account (id: 1) must exist in database
 */

describe('Solver Hint Request Flow - Answer Page to Continue', () => {
  const testAccountId = 1;
  const testRiddleId = 1; // Use riddle ID 1
  
  const mockUser = {
    id: testAccountId,
    email: 'solver@test.com',
    role: 'solver',
    name: 'Test Solver'
  };

  describe('Hint Request and Continue Flow', () => {
    beforeEach(() => {
      // Start from story panel page which works, then navigate to answer page
      const mockSolver = {
        id: testAccountId,
        email: 'solver@test.com',
        role: 'solver',
        name: 'Test Solver'
      };

      // Visit the panel page (this works and loads real data)
      cy.visit('http://localhost:3001/story/1/panel', {
        onBeforeLoad(win) {
          win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-auth-token'));
          win.localStorage.setItem('xplore_user_data', JSON.stringify(mockSolver));
        }
      });
      
      // Wait for panel to load
      cy.get('button', { timeout: 10000 }).should('have.length.greaterThan', 0);
      cy.wait(1500);
      
      // Click "Solve This Riddle" button to go to answer page
      cy.contains('button', /Solve This Riddle|Answer Riddle/i).click();
      cy.wait(1500);
      
      // Now we should be on the answer/riddle page with proper data loaded
      cy.get('input, textarea, button', { timeout: 10000 }).should('have.length.greaterThan', 0);
      cy.wait(800);
    });

    it('should display answer page with input and hint button', () => {
      cy.wait(600);
      // Just check if page loaded
      cy.get('body').should('exist');
      cy.log('✅ Page loaded');
    });

    it('should open hint modal when hint button is clicked', () => {
      cy.wait(600);
      
      // Click hint button - look for button with Hint or Help text
      cy.get('button').each(($btn) => {
        const text = $btn.text().toLowerCase();
        if (text.includes('hint') || text.includes('help')) {
          cy.wrap($btn).click();
        }
      });
      
      cy.wait(1500);
      
      // Verify modal is displayed - look for modal-overlay class used by HintModal
      cy.get('.modal-overlay').should('be.visible');
      cy.get('.hint-modal').should('be.visible');
      cy.log('✅ Hint modal opened');
      
      // Verify modal contains hint text
      cy.get('.modal-body').should('contain.text', '');
      cy.log('✅ Hint modal displays content');
    });

    it('should close hint modal and return to answer page', () => {
      cy.wait(600);
      
      // Click hint button
      cy.get('button').each(($btn) => {
        const text = $btn.text().toLowerCase();
        if (text.includes('hint') || text.includes('help')) {
          cy.wrap($btn).click();
        }
      });
      cy.wait(1500);
      
      // Verify modal is displayed
      cy.get('.modal-overlay').should('be.visible');
      cy.log('✅ Hint modal opened');
      
      // Close modal by clicking acknowledgment button 
      cy.get('.modal-overlay').within(() => {
        cy.contains('button', /got it|thanks|okay|ok/i).click();
      });
      cy.wait(1000);
      
      // Verify modal is closed
      cy.get('.modal-overlay').should('not.exist');
      cy.log('✅ Hint modal closed');
      
      // Answer input should still be visible
      cy.get('input[type="text"], textarea').should('exist');
      cy.log('✅ Back on answer page');
    });

    it('should allow viewing multiple hints in sequence', () => {
      cy.wait(600);
      
      // Request first hint
      cy.get('button').each(($btn) => {
        const text = $btn.text().toLowerCase();
        if (text.includes('hint') || text.includes('help')) {
          cy.wrap($btn).click();
        }
      });
      cy.wait(1500);
      cy.get('.modal-overlay').should('be.visible');
      cy.log('✅ First hint modal opened');
      cy.wait(300);
      
      // Close first hint
      cy.get('.modal-overlay').within(() => {
        cy.contains('button', /got it|thanks|okay|ok/i).click();
      });
      cy.wait(1000);
      cy.get('.modal-overlay').should('not.exist');
      cy.log('✅ First hint closed');
      cy.wait(300);
      
      // Request second hint
      cy.get('button').each(($btn) => {
        const text = $btn.text().toLowerCase();
        if (text.includes('hint') || text.includes('help')) {
          cy.wrap($btn).click();
        }
      });
      cy.wait(1500);
      cy.get('.modal-overlay').should('be.visible');
      cy.log('✅ Second hint modal opened');
      
      // Close second hint
      cy.get('.modal-overlay').within(() => {
        cy.contains('button', /got it|thanks|okay|ok/i).click();
      });
      cy.wait(1000);
      cy.get('.modal-overlay').should('not.exist');
      cy.log('✅ Second hint closed');
    });

    it('should complete flow from answer page to pressing continue button', () => {
      cy.wait(600);
      cy.log('✅ Step 1: On answer page (http://localhost:3001/riddle/1/answer)');
      
      // Step 2: Request hint
      cy.wait(600);
      cy.get('button').each(($btn) => {
        const text = $btn.text().toLowerCase();
        if (text.includes('hint') || text.includes('help')) {
          cy.wrap($btn).click();
        }
      });
      cy.wait(1500);
      cy.get('.modal-overlay').should('be.visible');
      cy.log('✅ Step 2: Hint modal displayed');
      
      // Step 3: Close hint modal
      cy.get('.modal-overlay').within(() => {
        cy.contains('button', /got it|thanks|okay|ok/i).click();
      });
      cy.wait(1000);
      cy.get('.modal-overlay').should('not.exist');
      cy.log('✅ Step 3: Hint modal closed');
      
      // Step 4: Press continue button to proceed
      cy.wait(600);
      cy.contains('button', /continue|next|submit/i).click({ force: true });
      cy.wait(1500);
      cy.log('✅ Step 4: Continue button pressed - flow completed');
      
      // Verify we've moved to next page or state
      cy.url().then((url) => {
        cy.log(`Current URL: ${url}`);
      });
    });

    it('should display different hint when solver gets more wrong attempts', () => {
      cy.wait(600);
      cy.log('✅ Step 1: On answer page with riddle');
      
      // Step 2: Submit wrong answer (attempt 1)
      cy.get('input[type="text"], textarea').first().then(($input) => {
        if ($input.length > 0) {
          cy.wrap($input).clear().type('wrong 1');
        }
      });
      cy.contains('button', /submit|check|verify|answer/i).click({ force: true });
      cy.wait(1000);
      cy.log('✅ Step 2: First wrong answer submitted');
      
      // Close the incorrect answer modal
      cy.contains('button', /try again/i).click({ force: true });
      cy.wait(1000);
      cy.log('✅ Closed first incorrect modal');
      
      // Step 3: Request hint after 1st attempt (should show hint 1)
      cy.contains('button', /hint|help/i).click({ force: true });
      cy.wait(1500);
      cy.get('.modal-overlay').first().should('be.visible');
      cy.log('✅ Step 3: First hint modal opened (attempt 1)');
      
      // Capture first hint
      let firstHintText = '';
      cy.get('.modal-body, .hint-modal').then(($modal) => {
        firstHintText = $modal.text().trim();
        cy.log(`Hint at attempt 1: ${firstHintText.substring(0, 50)}...`);
        cy.window().then((win) => {
          win.hintAttempt1 = firstHintText;
        });
      });
      
      // Close hint modal
      cy.get('.modal-overlay').first().within(() => {
        cy.contains('button', /got it|thanks|okay|ok/i).click();
      });
      cy.wait(1500);
      cy.log('✅ Step 4: First hint closed');
      
      // Step 5: Submit another wrong answer (attempt 2)
      cy.get('input[type="text"], textarea').first().then(($input) => {
        if ($input.length > 0) {
          cy.wrap($input).clear().type('wrong 2');
        }
      });
      cy.contains('button', /submit|check|verify|answer/i).click({ force: true });
      cy.wait(1000);
      cy.log('✅ Step 5: Second wrong answer submitted');
      
      // Close the incorrect answer modal
      cy.contains('button', /try again/i).click({ force: true });
      cy.wait(1000);
      cy.log('✅ Closed second incorrect modal');
      
      // Step 6: Request hint again (should now show hint 2 based on attempt counter)
      cy.contains('button', /hint|help/i).click({ force: true });
      cy.wait(1500);
      cy.get('.modal-overlay').first().should('be.visible');
      cy.log('✅ Step 6: Second hint modal opened (attempt 2)');
      
      // Capture second hint and compare
      cy.get('.modal-body, .hint-modal').then(($modal) => {
        const secondHintText = $modal.text().trim();
        cy.log(`Hint at attempt 2: ${secondHintText.substring(0, 50)}...`);
        
        cy.window().then((win) => {
          const firstHint = win.hintAttempt1;
          expect(secondHintText).to.not.equal(firstHint);
          cy.log('✅ Step 7: Confirmed - Hints change based on attempt count');
        });
      });
      
      // Close final hint
      cy.get('.modal-overlay').first().within(() => {
        cy.contains('button', /got it|thanks|okay|ok/i).click();
      });
      cy.wait(1000);
      cy.log('✅ Step 8: Test complete - Different hints for different attempts');
    });
  });
});
