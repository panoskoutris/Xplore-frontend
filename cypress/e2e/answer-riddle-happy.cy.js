/**
 * E2E Test: Solver Answers Riddle Successfully - Complete Flow (Happy Path)
 * 
 * This test covers the complete solver flow:
 * 1. Start from Story Panel page (authenticated as solver)
 * 2. View story panel with riddle
 * 3. Click "Answer Riddle" button
 * 4. Navigate to Answer Riddle page
 * 5. Submit correct answer
 * 6. Verify Correct Answer modal appears
 * 7. Continue to next panel
 */

describe('Solver Answer Riddle - Complete Story Flow', () => {
  // Test data
  const mockSolver = {
    id: 1,
    email: 'solver@test.com',
    role: 'solver',
    name: 'Test Solver'
  };

  const mockPanels = [
    {
      id: 1,
      order: 1,
      title: 'The Mysterious Forest',
      content: 'You enter a dark forest and encounter a strange creature who blocks your path with a riddle.',
      image_url: null,
      story_title: 'Adventure Quest'
    },
    {
      id: 2,
      order: 2,
      title: 'The Hidden Cave',
      content: 'Beyond the forest lies a hidden cave with ancient treasures.',
      image_url: null,
      story_title: 'Adventure Quest'
    }
  ];

  const mockRiddle = {
    id: 1,
    riddle_type: 'custom',
    riddle_content: 'I have cities, but no houses. I have forests, but no trees. I have water, but no fish. What am I?',
    correct_answer: 'A map',
    correctAnswer: 'A map', // Alternative field name
    hints: [
      'Think about something you use for navigation',
      'It shows places but is not the places themselves',
      'Cartographers create these'
    ],
    difficulty: 'medium',
    answered: false
  };

  beforeEach(() => {
    // Set up intercepts FIRST
    cy.intercept('GET', 'http://localhost:3000/api/account/1/story/1/panel', {
      statusCode: 200,
      body: mockPanels
    }).as('getPanels');

    cy.intercept('GET', 'http://localhost:3000/api/account/1/story/1/riddle', {
      statusCode: 200,
      body: [mockRiddle]
    }).as('getRiddles');

    // Mock answer submission endpoint - always return success for correct answer
    cy.intercept('POST', 'http://localhost:3000/api/account/1/story/1/riddle/*/answer', {
      statusCode: 200,
      body: {
        success: true,
        isCorrect: true,
        correct: true,
        message: 'Correct answer!'
      }
    }).as('submitAnswer');

    // Use cy.visit() with onBeforeLoad to set localStorage BEFORE the page loads
    cy.visit('http://localhost:3001/story/1/panel', {
      onBeforeLoad(win) {
        // Token is stored as JSON-stringified string
        win.localStorage.setItem('xplore_auth_token', JSON.stringify('mock-solver-token'));
        // User is stored as JSON-stringified object
        win.localStorage.setItem('xplore_user_data', JSON.stringify(mockSolver));
      }
    });
  });

  it('solver-answer-riddle-happy', () => {
    // Wait for API calls
    cy.wait('@getPanels');
    cy.wait('@getRiddles');
    
    // Step 1: Verify we're on the Story Panel page
    cy.log('Step 1: Verify Story Panel page loaded');
    cy.get('.story-panel-page', { timeout: 10000 }).should('be.visible');
    cy.contains('Panel 1 of 2').should('be.visible');
    cy.contains('The Mysterious Forest').should('be.visible');
    
    // Step 2: Verify riddle appears on the panel
    cy.log('Step 2: Verify riddle appears on panel');
    cy.contains('I have cities, but no houses').should('be.visible');
    
    // Step 3: Click "Solve This Riddle" button
    cy.log('Step 3: Click Solve This Riddle button');
    cy.contains('button', 'Solve This Riddle').should('be.visible').click();
    
    // Step 4: Verify we're on the Answer Riddle page
    cy.log('Step 4: Verify Answer Riddle page loaded');
    cy.url().should('include', '/riddle/1');
    cy.get('.answer-riddle-page', { timeout: 10000 }).should('be.visible');
    cy.contains('I have cities, but no houses').should('be.visible');
    
    // Step 5: Fill in the correct answer
    cy.log('Step 5: Fill in correct answer');
    cy.get('input[type="text"], textarea').first()
      .should('be.visible')
      .clear()
      .type('A map');
    
    // Step 6: Submit the answer
    cy.log('Step 6: Submit answer');
    cy.contains('button', /Submit Answer|Submit/i).click();
    
    // Wait for answer submission
    cy.wait('@submitAnswer').then((interception) => {
      expect(interception.response.statusCode).to.equal(200);
      expect(interception.response.body.isCorrect).to.be.true;
    });
    
    // Step 7: Verify Correct Answer modal appears
    cy.log('Step 7: Verify Correct Answer modal appears');
    cy.get('.correct-answer-modal', { timeout: 10000 }).should('be.visible');
    cy.contains('Congratulations').should('be.visible');
    cy.contains('successfully solved the riddle').should('be.visible');
    
    // Step 8: Click Continue button in modal
    cy.log('Step 8: Click Continue button');
    cy.get('.correct-answer-modal').within(() => {
      cy.contains('button', 'Continue').click();
    });
    
    // Step 9: Verify we're back on Story Panel page (next panel)
    cy.log('Step 9: Verify returned to Story Panel page');
    cy.url().should('include', '/story/1/panel');
    cy.get('.story-panel-page').should('be.visible');
    
    cy.log('✅ Test complete - Riddle answered correctly and modal displayed');
  });

  it('solver-answer-riddle-happy-with-hint', () => {
    // Wait for API calls
    cy.wait('@getPanels');
    cy.wait('@getRiddles');
    
    // Navigate to answer riddle page
    cy.log('Quick navigation to Answer Riddle page');
    cy.contains('button', 'Solve This Riddle').click();
    
    // Request a hint
    cy.log('Request hint before answering');
    cy.contains('button', /Get.*Hint|Hint/i).click();
    
    // Verify hint modal appears
    cy.get('.hint-modal, .modal', { timeout: 10000 }).should('be.visible');
    cy.contains('Think about something you use for navigation').should('be.visible');
    
    // Close hint modal
    cy.get('.hint-modal, .modal').within(() => {
      cy.contains('button', /Close|Got it/i).click();
    });
    
    // Submit correct answer
    cy.get('input[type="text"], textarea').first()
      .clear()
      .type('A map');
    
    cy.contains('button', /Submit Answer|Submit/i).click();
    cy.wait('@submitAnswer');
    
    // Verify success modal
    cy.get('.correct-answer-modal').should('be.visible');
    cy.contains('Congratulations').should('be.visible');
    
    cy.log('✅ Test complete - Hint used and riddle answered correctly');
  });
});
