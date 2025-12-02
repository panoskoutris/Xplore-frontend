/**
 * E2E Test: Story Panel with Riddle → Answer Riddle Page → Correct Answer Modal
 * 
 * This test covers the happy path where:
 * 1. User navigates to a story panel that contains a riddle
 * 2. User clicks to solve the riddle
 * 3. User submits the correct answer
 * 4. Correct answer modal appears with success message
 */

describe('Story Panel with Riddle - Correct Answer Flow (Happy Path)', () => {
  // Test data - Update these based on your actual test data
  const correctAnswer = Cypress.env('TEST_RIDDLE_ANSWER') || 'echo';
  const backendUrl = Cypress.env('BACKEND_URL') || 'http://localhost:3000/api';

  beforeEach(() => {
    // Set up authentication without going through login flow
    const authToken = Cypress.env('TEST_AUTH_TOKEN') || 'your-test-auth-token';
    const userData = {
      id: Cypress.env('TEST_USER_ID') || '1',
      username: Cypress.env('TEST_USERNAME') || 'testuser',
      role: 'solver'
    };

    // Clear previous state
    cy.clearLocalStorage();
    cy.clearCookies();
    
    // Intercept API calls to ensure we're using backend data
    // If backend is available, these will pass through
    // If you want to force backend usage, make sure backend is running
    cy.intercept('GET', '**/api/stories*', (req) => {
      // Allow the request to go to the actual backend
      req.continue((res) => {
        // Log the response for debugging
        cy.log('Stories API Response:', res.statusCode);
        if (res.statusCode !== 200) {
          cy.log('Warning: Backend may not be available');
        }
      });
    }).as('getStories');
    
    cy.intercept('GET', '**/api/story/**', (req) => {
      req.continue((res) => {
        cy.log('Story Details API Response:', res.statusCode);
      });
    }).as('getStoryDetails');
    
    cy.intercept('GET', '**/api/panels/**', (req) => {
      req.continue((res) => {
        cy.log('Panel API Response:', res.statusCode);
      });
    }).as('getPanel');
    
    // Set localStorage BEFORE visiting any page
    cy.visit('/stories', {
      onBeforeLoad(win) {
        win.localStorage.setItem('xplore_auth_token', authToken);
        win.localStorage.setItem('xplore_user_data', JSON.stringify(userData));
      }
    });
    
    // Wait for stories grid and cards to load
    cy.get('.stories-grid', { timeout: 10000 }).should('be.visible');
    cy.get('.stories-grid .card', { timeout: 10000 }).should('have.length.at.least', 1);
    
    // Select a random story from the available ones (0-2 for 3 stories)
    cy.get('.stories-grid .card').then(($cards) => {
      const randomIndex = Math.floor(Math.random() * Math.min($cards.length, 3));
      cy.log(`Selecting story at index ${randomIndex} out of ${$cards.length} stories`);
      
      // Click the random story card (it's clickable)
      cy.get('.stories-grid .card').eq(randomIndex).click();
    });
    
    // Wait for story view page to load - just check URL and button
    cy.url().should('match', /\/story\/\d+/, { timeout: 10000 });
    
    // Wait a bit for the page to render
    cy.wait(2000);
    
    // Click "Start Story" button to navigate to panel
    cy.contains('button', 'Start Story', { timeout: 10000 }).should('be.visible').click();
    
    // Now we should be on the story panel page
    cy.url().should('include', '/panel', { timeout: 10000 });
  });

  it('should complete the full riddle solving flow with correct answer', () => {
    // Step 1: Verify we're on the story panel page
    cy.log('Step 1: User is on Story Panel Page');
    cy.url().should('include', '/panel');
    
    // Wait for panel to load
    cy.get('.story-panel, .story-panel-page', { timeout: 10000 }).should('be.visible');

    // Step 2: Navigate to find a panel with riddle
    cy.log('Step 2: Finding a panel with riddle');
    
    // Try to find a riddle, navigate if needed
    let riddleFound = false;
    let attempts = 0;
    const maxAttempts = 5;
    
    const checkForRiddle = () => {
      cy.get('body').then(($body) => {
        if ($body.find('.riddle-card-compact, .riddles-section, [class*="riddle-card"]').length === 0) {
          if (attempts < maxAttempts) {
            cy.log(`No riddle on panel, navigating to next (attempt ${attempts + 1}/${maxAttempts})`);
            cy.contains('button', /next/i, { timeout: 5000 }).click();
            cy.wait(1500);
            attempts++;
            checkForRiddle();
          } else {
            throw new Error('Could not find a panel with riddle after 5 attempts');
          }
        } else {
          cy.log('Riddle found on current panel');
          riddleFound = true;
        }
      });
    };
    
    checkForRiddle();

    // Step 3: Verify riddle is visible and click to solve
    cy.log('Step 3: User clicks to solve the riddle');
    cy.get('.riddle-card-compact, .riddles-section, [class*="riddle-card"]', { timeout: 5000 })
      .should('be.visible');
    
    // Click the solve riddle button
    cy.contains('button', /solve riddle|answer/i).click();

    // Step 4: User is on Answer Riddle Page
    cy.log('Step 4: User is on Answer Riddle Page');
    cy.url().should('include', '/riddle/');
    cy.url().should('include', '/answer');

    // Verify the answer form is visible
    cy.get('form, [class*="answer"]', { timeout: 5000 }).should('be.visible');
    cy.get('input[type="text"], textarea').should('be.visible');

    // Step 5: User submits the correct answer
    cy.log('Step 5: User submits correct answer');
    cy.answerRiddle(correctAnswer);

    // Step 6: Verify correct answer modal appears
    cy.log('Step 6: Correct answer modal appears');
    cy.verifyCorrectAnswerModal();

    // Additional verifications
    cy.contains(/correct|success|well done|great|excellent/i).should('be.visible');
    
    // Check for success icon/emoji
    cy.get('.correct-answer-modal').within(() => {
      cy.get('body').should('contain.text', '✓', '✔', '🎉', '👏', '✨');
    });

    // Step 7: Close modal and verify return to panel
    cy.log('Step 7: User closes modal and returns to panel');
    cy.contains('button', /continue|next|close|ok/i).click();
    
    // Should return to story panel page
    cy.url().should('include', '/panel');
  });

  it('should show riddle details correctly on Story Panel Page', () => {
    cy.log('Testing riddle display on Story Panel Page');
    
    // Already on story panel page from beforeEach
    cy.url().should('include', '/panel');
    
    // Wait for page to load
    cy.get('.story-panel, .story-panel-page', { timeout: 10000 }).should('be.visible');

    // Check if there's a riddle on this panel, if not navigate to next
    cy.get('body').then(($body) => {
      let attempts = 0;
      const maxAttempts = 5;
      
      const findRiddle = () => {
        if (attempts >= maxAttempts) {
          throw new Error('Could not find a panel with riddle after 5 attempts');
        }
        
        if ($body.find('.riddle-card-compact, .riddles-section, [class*="riddle-card"]').length === 0) {
          cy.log(`No riddle found, attempting navigation ${attempts + 1}/${maxAttempts}`);
          cy.contains('button', /next/i).click();
          cy.wait(1500);
          attempts++;
          cy.get('body').then(findRiddle);
        } else {
          cy.log('Riddle found on panel');
          
          // Verify riddle card elements
          cy.get('.riddle-card-compact, .riddles-section, [class*="riddle-card"]').first().within(() => {
            // Should have riddle badge or header
            cy.get('[class*="badge"], [class*="header"]').should('be.visible');
            
            // Should have riddle question/text
            cy.get('[class*="content"], p').should('be.visible').and('not.be.empty');
            
            // Should have solve button
            cy.contains('button', /solve/i).should('be.visible').and('not.be.disabled');
          });
        }
      };
      
      findRiddle();
    });
  });

  it('should navigate correctly between Story Panel and Answer Riddle pages', () => {
    cy.log('Testing navigation flow');
    
    // Setup
  it('should navigate correctly between Story Panel and Answer Riddle pages', () => {
    cy.log('Testing navigation flow');
    
    // Already on story panel page from beforeEach
    cy.url().should('include', '/panel');

    // Get current URL'include', '/answer');

      // Verify back navigation (if available)
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("Back"), button:contains("Cancel")').length > 0) {
          cy.contains('button', /back|cancel/i).click();
          cy.url().should('eq', panelUrl);
        }
      });
    });
  });
});
