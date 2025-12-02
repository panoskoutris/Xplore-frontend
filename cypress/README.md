# Cypress E2E Tests for Xplore

This directory contains End-to-End tests for the Xplore educational storytelling application.

## Test Coverage

### Happy Path 3: Story Panel with Riddle → Answer Riddle → Correct Answer Modal

**File:** `cypress/e2e/riddle-solve-correct-answer.cy.js`

**Flow:**
1. User logs in to the application
2. User selects "Solver" role
3. User navigates to story selection
4. User selects a story and starts it
5. User navigates to a story panel that contains a riddle
6. User clicks "Solve Riddle" button
7. User is redirected to Answer Riddle Page
8. User submits the correct answer
9. Correct Answer Modal appears with success message
10. User closes modal and returns to Story Panel Page

**Test Cases:**
- ✅ Complete riddle solving flow with correct answer
- ✅ Riddle details display correctly on Story Panel Page
- ✅ Navigation between Story Panel and Answer Riddle pages

## Setup

### 1. Install Dependencies

```bash
npm install
```

This will install Cypress as a dev dependency.

### 2. Configure Test Credentials

Create or edit `cypress.env.json` (this file is gitignored):

```json
{
  "TEST_USERNAME": "your-test-username",
  "TEST_PASSWORD": "your-test-password",
  "TEST_RIDDLE_ANSWER": "correct-answer-for-test-riddle"
}
```

### 3. Prepare Test Data

Make sure your backend has:
- A test user account (username/password from cypress.env.json)
- At least one story with panels
- At least one riddle with a known correct answer

## Running Tests

### Open Cypress Test Runner (Interactive Mode)

```bash
npm run cypress:open
```

This opens the Cypress UI where you can:
- Select which tests to run
- Watch tests execute in real-time
- Debug failed tests

### Run Tests in Headless Mode

```bash
npm run test:e2e
```

Runs all tests in headless mode (no browser UI).

### Run Tests in Headed Mode

```bash
npm run test:e2e:headed
```

Runs tests with browser visible.

### Run Tests in Specific Browser

```bash
npm run test:e2e:chrome
```

## Test Structure

```
cypress/
├── e2e/
│   └── riddle-solve-correct-answer.cy.js  # Main test file
├── support/
│   ├── commands.js                         # Custom Cypress commands
│   └── e2e.js                             # Global test configuration
└── cypress.config.js                       # Cypress configuration
```

## Custom Commands

We've created custom commands to simplify common operations:

- `cy.login(username, password)` - Log in to the application
- `cy.selectRole(role)` - Select user role (solver/gamemaster)
- `cy.selectStory(index)` - Select a story by index
- `cy.answerRiddle(answer)` - Submit an answer to a riddle
- `cy.verifyCorrectAnswerModal()` - Verify correct answer modal appears
- `cy.verifyIncorrectAnswerModal()` - Verify incorrect answer modal appears

## Configuration

Edit `cypress.config.js` to change:
- Base URL (default: http://localhost:3000)
- Viewport size
- Timeouts
- Video/screenshot settings

## Best Practices

1. **Start Backend First**: Make sure your backend API is running before tests
2. **Start Frontend**: Ensure React app is running on http://localhost:3000
3. **Clean State**: Tests clear localStorage and cookies before each run
4. **Selectors**: Tests use semantic selectors (button text, class names)
5. **Waits**: Tests use proper Cypress waits and assertions

## Troubleshooting

### Tests fail immediately
- Ensure frontend is running: `npm start`
- Ensure backend API is running
- Check BASE_URL in cypress.config.js

### Login fails
- Verify TEST_USERNAME and TEST_PASSWORD in cypress.env.json
- Check that user exists in database
- Verify API endpoint is correct

### Cannot find riddle
- Ensure test story has at least one panel with a riddle
- Check riddle is properly associated with panel
- Verify riddle data exists in database

### Wrong answer submitted
- Update TEST_RIDDLE_ANSWER in cypress.env.json
- Ensure it matches the correct answer for test riddle

## Adding More Tests

To add more E2E tests, create new files in `cypress/e2e/`:

```javascript
describe('My New Test Suite', () => {
  it('should do something', () => {
    // Test code here
  });
});
```

## CI/CD Integration

To run tests in CI/CD pipeline:

```bash
# In your CI configuration
npm ci
npm run build
npm start &  # Start server in background
npm run test:e2e
```
