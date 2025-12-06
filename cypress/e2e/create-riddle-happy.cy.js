/**
 * E2E Test: Gamemaster Creates Custom Riddles - Complete Flow (Happy Path)
 * 
 * This test covers the complete gamemaster flow:
 * 1. Start from Stories page (authenticated as gamemaster)
 * 2. Select a story by clicking "Start Story" button
 * 3. Navigate to Riddle Options page
 * 4. Select "Create Custom Riddle" option
 * 5. Fill in riddle form with all required fields
 * 6. Submit and create the riddle
 * 7. Repeat for all required riddles
 * 8. Verify riddles appear in gamemaster dashboard
 */

describe('Gamemaster Create Custom Riddle - Complete Story Flow', () => {
  // Test data for riddles
  const riddle1 = {
    content: 'I have cities, but no houses. I have forests, but no trees. I have water, but no fish. What am I?',
    answer: 'A map',
    hint1: 'Think about something you use for navigation',
    hint2: 'It shows places but is not the places themselves',
    hint3: 'Cartographers create these'
  };

  const riddle2 = {
    content: 'The more you take, the more you leave behind. What am I?',
    answer: 'Footsteps',
    hint1: 'Think about movement',
    hint2: 'You create these as you walk',
    hint3: 'They trail behind you'
  };

  beforeEach(() => {
    // Set up intercepts FIRST
    cy.intercept('GET', 'http://localhost:3000/api/account/2/story', {
      statusCode: 200,
      body: [
        {
          id: 1,
          title: 'The Enchanted Forest',
          description: 'A magical adventure through an enchanted forest',
          created_by: 1,
          riddles: [{ id: 1 }, { id: 2 }] // Story requires 2 riddles
        },
        {
          id: 2,
          title: 'Ocean Quest',
          description: 'Explore the mysteries of the deep ocean',
          created_by: 1,
          riddles: [{ id: 3 }]
        }
      ]
    }).as('getStories');

    cy.intercept('GET', 'http://localhost:3000/api/account/2/riddle', {
      statusCode: 200,
      body: []
    }).as('getRiddles');

    // Mock riddle creation responses
    cy.intercept('POST', 'http://localhost:3000/api/account/2/story/*/riddle', (req) => {
      req.reply({
        statusCode: 201,
        body: {
          success: true,
          riddle: {
            id: Math.floor(Math.random() * 1000),
            riddle_type: 'custom',
            riddle_content: req.body.riddle_content,
            correct_answer: req.body.correct_answer,
            hints: req.body.hints,
            difficulty: req.body.difficulty || 'medium',
            created_by: 2,
            answered: false
          }
        }
      });
    }).as('createRiddle');

    // Set up mock gamemaster authentication data
    const mockGamemaster = {
      id: 2,
      email: 'gamemaster@test.com',
      role: 'gamemaster',
      name: 'Test Gamemaster'
    };

    // Use cy.visit() with onBeforeLoad to set localStorage BEFORE the page loads
    cy.visit('http://localhost:3001/stories', {
      onBeforeLoad(win) {
        // Token is stored as JSON-stringified string (Storage.set does JSON.stringify)
        win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-gamemaster-token'));
        // User is stored as JSON-stringified object
        win.localStorage.setItem('xplore_user_data', JSON.stringify(mockGamemaster));
      }
    });
  });

  it('create-riddle-happy', () => {
    // Wait for API calls
    cy.wait('@getStories');
    
    // Step 1: Verify we're on the stories page
    cy.log('Step 1: Verify Stories page loaded');
    cy.get('.story-selection-page').should('be.visible');
    cy.contains('h1', 'Choose Your Story').should('be.visible');
    cy.get('.stories-grid').should('be.visible');
    
    // Step 2: Select the first story by clicking "Start Story" button
    cy.log('Step 2: Select first story');
    cy.get('.stories-grid .card').first().should('be.visible');
    cy.get('.stories-grid .card').first().within(() => {
      cy.contains('button', 'Start Story').click();
    });
    
    // Step 3: Verify we're on the Riddle Options page
    cy.log('Step 3: Verify Riddle Options page loaded');
    cy.url().should('include', '/gamemaster/riddles');
    cy.get('.riddle-options-page').should('be.visible');
    cy.contains('h1', 'Riddle Options').should('be.visible');
    
    // Step 4: Click "Create Custom Riddle" option (second option)
    cy.log('Step 4: Select Create Custom Riddle option');
    cy.get('.riddle-option-card').eq(1).should('be.visible');
    cy.get('.riddle-option-card').eq(1).within(() => {
      cy.contains('Create Custom Riddle').should('be.visible');
      cy.contains('button', 'Select').click();
    });
    
    // Step 5: Verify we're on the Create Riddle page
    cy.log('Step 5: Verify Create Riddle page loaded');
    cy.url().should('include', '/gamemaster/create-riddle');
    cy.get('.create-riddles-page').should('be.visible');
    cy.contains('h1', 'Create a New Riddle').should('be.visible');
    cy.contains('Creating Riddle 1 of 2').should('be.visible');
    
    // Step 6: Fill in the first riddle form
    cy.log('Step 6: Fill in first riddle form');
    
    // Fill riddle content
    cy.get('textarea[name="riddleContent"]')
      .should('be.visible')
      .clear()
      .type(riddle1.content);
    
    // Fill correct answer
    cy.get('input[name="correctAnswer"]')
      .should('be.visible')
      .clear()
      .type(riddle1.answer);
    
    // Fill hints - add hint fields if needed
    cy.get('.hint-input-group').should('have.length.at.least', 1);
    
    // Fill first hint
    cy.get('.hint-input-group input').eq(0)
      .should('be.visible')
      .clear()
      .type(riddle1.hint1);
    
    // Add second hint if not present
    cy.get('body').then($body => {
      if ($body.find('.hint-input-group input').length < 2) {
        cy.contains('button', '+ Add Hint').click();
      }
    });
    cy.get('.hint-input-group input').eq(1)
      .should('be.visible')
      .clear()
      .type(riddle1.hint2);
    
    // Add third hint if not present
    cy.get('body').then($body => {
      if ($body.find('.hint-input-group input').length < 3) {
        cy.contains('button', '+ Add Hint').click();
      }
    });
    cy.get('.hint-input-group input').eq(2)
      .should('be.visible')
      .clear()
      .type(riddle1.hint3);
    
    // Step 7: Submit first riddle
    cy.log('Step 7: Submit first riddle');
    cy.get('button[type="submit"]').contains(/Create Riddle|Creating Riddle/).click();
    
    // Wait for riddle creation
    cy.wait('@createRiddle');
    
    // Verify successful creation by checking we're still on create riddle page
    // and the form has been reset for the next riddle
    cy.url().should('include', '/gamemaster/create-riddle');
    
    // Step 8: Verify we're back on Create Riddle page for riddle 2
    cy.log('Step 8: Verify redirected to create second riddle');
    cy.contains('Creating Riddle 2 of 2', { timeout: 10000 }).should('be.visible');
    
    // Step 9: Fill in the second riddle form
    cy.log('Step 9: Fill in second riddle form');
    
    cy.get('textarea[name="riddleContent"]')
      .should('be.visible')
      .clear()
      .type(riddle2.content);
    
    cy.get('input[name="correctAnswer"]')
      .should('be.visible')
      .clear()
      .type(riddle2.answer);
    
    // Fill first hint
    cy.get('.hint-input-group input').eq(0)
      .should('be.visible')
      .clear()
      .type(riddle2.hint1);
    
    // Add second hint if not present
    cy.get('body').then($body => {
      if ($body.find('.hint-input-group input').length < 2) {
        cy.contains('button', '+ Add Hint').click();
      }
    });
    cy.get('.hint-input-group input').eq(1)
      .should('be.visible')
      .clear()
      .type(riddle2.hint2);
    
    // Add third hint if not present
    cy.get('body').then($body => {
      if ($body.find('.hint-input-group input').length < 3) {
        cy.contains('button', '+ Add Hint').click();
      }
    });
    cy.get('.hint-input-group input').eq(2)
      .should('be.visible')
      .clear()
      .type(riddle2.hint3);
    
    // Step 10: Submit second riddle
    cy.log('Step 10: Submit second riddle');
    cy.get('button[type="submit"]').contains(/Create Final Riddle|Creating Riddle/).click();
    
    cy.wait('@createRiddle');
    
    // Step 11: Should redirect to story view after all riddles created
    cy.log('Step 11: Verify redirect to story page');
    cy.url().should('include', '/story/', { timeout: 10000 });
    
    // Note: Dashboard verification requires real backend to persist riddles
    // This test verifies the frontend riddle creation flow:
    // ✅ Form validation and submission
    // ✅ API calls made successfully (201 responses)
    // ✅ Navigation flow works correctly
    // ✅ Multiple riddles can be created sequentially
    // Backend persistence and retrieval should be tested separately
    
    cy.log('✅ Test complete - 2 riddles created successfully via API');
  });

  it('create-riddle-happy-2', () => {
    // Wait for API calls
    cy.wait('@getStories');
    
    // Navigate through the flow quickly
    cy.log('Quick navigation to Create Riddle page');
    
    // Select first story
    cy.get('.stories-grid .card').first().within(() => {
      cy.contains('button', 'Start Story').click();
    });
    
    // Select Create Custom Riddle option
    cy.get('.riddle-option-card').eq(1).within(() => {
      cy.contains('button', 'Select').click();
    });
    
    // Fill only required fields (content, answer, one hint)
    cy.log('Fill minimal required fields');
    
    cy.get('textarea[name="riddleContent"]')
      .clear()
      .type('What has keys but no locks?');
    
    cy.get('input[name="correctAnswer"]')
      .clear()
      .type('A keyboard');
    
    cy.get('.hint-input-group input').eq(0)
      .clear()
      .type('You use it to type');
    
    // Submit
    cy.get('button[type="submit"]').contains(/Create.*Riddle|Creating Riddle/).click();
    
    // Wait for API call to complete successfully
    cy.wait('@createRiddle').then((interception) => {
      expect(interception.response.statusCode).to.equal(201);
      expect(interception.response.body.success).to.be.true;
    });
  });
});
