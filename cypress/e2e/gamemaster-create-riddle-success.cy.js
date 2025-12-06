/**
 * E2E Test: Gamemaster Creates Custom Riddle Successfully (Happy Path)
 * 
 * This test covers the happy path where:
 * 1. Gamemaster navigates to Create Riddle page
 * 2. Gamemaster fills in all required fields correctly
 * 3. Gamemaster submits the form
 * 4. Riddle is created successfully
 * 5. Gamemaster sees the riddle in their dashboard
 */

describe('Gamemaster Create Custom Riddle - Success Flow (Happy Path)', () => {
  const testRiddle = {
    content: 'I have cities, but no houses. I have forests, but no trees. I have water, but no fish. What am I?',
    answer: 'A map',
    hint1: 'Think about something you use for navigation',
    hint2: 'It shows places but is not the places themselves',
    hint3: 'Cartographers create these'
  };

  beforeEach(() => {
    // Set up gamemaster authentication
    const gamemasterToken = Cypress.env('GAMEMASTER_AUTH_TOKEN') || 'mock_gamemaster_token';
    const gamemasterData = {
      id: Cypress.env('GAMEMASTER_USER_ID') || '2',
      username: Cypress.env('GAMEMASTER_USERNAME') || 'gamemaster_test',
      name: Cypress.env('GAMEMASTER_NAME') || 'Test Gamemaster',
      role: 'gamemaster'
    };

    // Clear previous state
    cy.clearLocalStorage();
    cy.clearCookies();

    // Intercept API calls for logging only (let them pass through to backend)
    cy.intercept('GET', '**/api/account/*/story').as('getStories');
    cy.intercept('GET', '**/api/account/*/riddle').as('getRiddles');

    // Mock successful riddle creation
    cy.intercept('POST', '**/api/account/*/story/*/riddle', (req) => {
      cy.log('🎯 Riddle creation request received');
      cy.log('Request body:', JSON.stringify(req.body));
      
      req.reply({
        statusCode: 201,
        body: {
          success: true,
          data: {
            riddle_id: 999,
            riddle_type: 'custom',
            riddle_content: req.body.riddle_content,
            correct_answer: req.body.correct_answer,
            hints: req.body.hints,
            difficulty: req.body.difficulty || 'medium',
            created_by: 2
          }
        }
      });
    }).as('createRiddle');

    // Set localStorage and visit riddle options page directly
    cy.visit('/gamemaster/riddles', {
      onBeforeLoad(win) {
        win.localStorage.setItem('xplore_auth_token', gamemasterToken);
        win.localStorage.setItem('xplore_user_data', JSON.stringify(gamemasterData));
        
        // Set navigation state that the page expects
        win.localStorage.setItem('xplore_current_story', JSON.stringify({
          story_id: 1,
          title: 'Test Adventure Story',
          description: 'A story for testing riddles'
        }));
      }
    });

    // Wait for riddle options page to load
    cy.get('.riddle-options-page', { timeout: 10000 }).should('be.visible');
    cy.contains('h1', 'Choose Riddle Option').should('be.visible');
  });

  it('should successfully create a custom riddle with all fields filled', () => {
    // Step 1: Gamemaster is on Riddle Options Page
    cy.log('Step 1: Gamemaster is on Riddle Options Page');
    cy.url().should('include', '/riddle-options');
    cy.get('.riddle-options-page').should('be.visible');
    
    // Step 2: Click "Create Custom Riddle" option
    cy.log('Step 2: Click Create Custom Riddle option');
    cy.contains('.riddle-option-card', 'Create Custom Riddle').should('be.visible').click();
    
    // Verify we're on the create riddle page
    cy.url().should('include', '/create-riddle', { timeout: 10000 });
    cy.get('.create-riddles-page', { timeout: 10000 }).should('be.visible');
    cy.get('.create-riddles-header h1').should('contain', 'Create a New Riddle');

    // Step 3: Fill in riddle content
    cy.log('Step 3: Fill in riddle content');
    cy.get('textarea[name="riddleContent"]')
      .should('be.visible')
      .clear()
      .type(testRiddle.content);

    // Verify the content was entered
    cy.get('textarea[name="riddleContent"]').should('have.value', testRiddle.content);

    // Step 7: Fill in correct answer
    cy.log('Step 7: Fill in correct answer');
    cy.get('input[name="correctAnswer"]')
      .should('be.visible')
      .clear()
      .type(testRiddle.answer);

    // Verify the answer was entered
    cy.get('input[name="correctAnswer"]').should('have.value', testRiddle.answer);

    // Step 5: Fill in hints
    cy.log('Step 5: Fill in hints');
    
    // Fill first hint
    cy.get('.hint-input-group input').first().clear().type(testRiddle.hint1);
    
    // Add second hint
    cy.contains('button', '+ Add Hint').click();
    cy.get('.hint-input-group').should('have.length', 2);
    cy.get('.hint-input-group input').eq(1).type(testRiddle.hint2);
    
    // Add third hint
    cy.contains('button', '+ Add Hint').click();
    cy.get('.hint-input-group').should('have.length', 3);
    cy.get('.hint-input-group input').eq(2).type(testRiddle.hint3);

    // Verify all hints are filled
    cy.get('.hint-input-group input').eq(0).should('have.value', testRiddle.hint1);
    cy.get('.hint-input-group input').eq(1).should('have.value', testRiddle.hint2);
    cy.get('.hint-input-group input').eq(2).should('have.value', testRiddle.hint3);

    // Step 6: Submit the form
    cy.log('Step 6: Submit the riddle creation form');
    cy.get('button[type="submit"]').should('be.visible').should('not.be.disabled').click();

    // Step 7: Verify API call was made
    cy.log('Step 7: Verify riddle creation API was called');
    cy.wait('@createRiddle').then((interception) => {
      // Verify the request body contains our data
      expect(interception.request.body.riddle_content).to.equal(testRiddle.content);
      expect(interception.request.body.correct_answer).to.equal(testRiddle.answer);
      expect(interception.request.body.hints).to.have.length.at.least(3);
      expect(interception.request.body.hints[0]).to.equal(testRiddle.hint1);
      
      // Verify successful response
      expect(interception.response.statusCode).to.equal(201);
      expect(interception.response.body.success).to.be.true;
    });

    // Step 8: Verify success notification appears
    cy.log('Step 8: Verify success notification');
    // The notification component should show success message
    cy.contains(/created successfully|riddle.*created/i, { timeout: 5000 }).should('be.visible');

    // Step 9: Navigate back to dashboard to verify riddle appears
    cy.log('Step 9: Navigate back to dashboard');
    
    // Mock the riddles API to now include our new riddle
    cy.intercept('GET', '**/api/account/*/riddle', {
      statusCode: 200,
      body: {
        success: true,
        data: [
          {
            id: 999,
            riddle_id: 999,
            riddle_type: 'custom',
            riddle_content: testRiddle.content,
            correct_answer: testRiddle.answer,
            hints: [testRiddle.hint1, testRiddle.hint2, testRiddle.hint3],
            difficulty: 'medium',
            created_by: 2
          }
        ]
      }
    }).as('getRiddlesWithNew');

    // Navigate to dashboard
    cy.visit('/gamemaster/dashboard');
    cy.get('.gamemaster-dashboard', { timeout: 10000 }).should('be.visible');
    
    // Wait for the riddles API call
    cy.wait('@getRiddlesWithNew');

    // Step 10: Verify the riddle appears in "Your Custom Riddles" section
    cy.log('Step 10: Verify new riddle appears in dashboard');

    // Check the riddles section
    cy.get('.riddles-section').should('be.visible');
    cy.get('.riddles-section h2').should('contain', 'Your Custom Riddles');
    
    // Verify the riddle card exists
    cy.get('.riddles-grid .riddle-card-content').should('have.length.at.least', 1);
    
    // Verify the riddle content preview is visible
    cy.get('.riddle-preview').first().should('contain.text', 'I have cities');
    
    cy.log('✅ Test completed successfully - Riddle created and appears in dashboard!');
  });

  it('should create riddle with minimal fields', () => {
    cy.log('Test: Quick verification of riddle creation flow');
    
    // Already on riddle options page from beforeEach
    cy.get('.riddle-options-page').should('be.visible');
    
    // Click Create Custom Riddle
    cy.contains('.riddle-option-card', 'Create Custom Riddle').click();
    
    // Verify on create riddle page
    cy.get('.create-riddles-page').should('be.visible');
    
    // Fill minimal required fields
    cy.get('textarea[name="riddleContent"]').type('Quick test riddle?');
    cy.get('input[name="correctAnswer"]').type('test answer');
    cy.get('.hint-input-group input').first().type('test hint');
    
    // Submit
    cy.get('button[type="submit"]').click();
    
    // Verify API was called
    cy.wait('@createRiddle');
    
    // Verify success message
    cy.contains(/created successfully/i, { timeout: 5000 }).should('be.visible');
    
    cy.log('✅ Quick test passed!');
  });
});
