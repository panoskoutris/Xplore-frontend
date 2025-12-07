## Test Structure

```
src/test/
├── setupTests.js                 # Global test setup and configuration
├── testUtils.js                  # Testing utilities and mock data
├── mockContexts.js              # Mock context providers for testing
├── integration/
│   ├── RoleSelectionFlow.test.js # Tests for role selection → story selection → view story
│   └── HintModalFlow.test.js     # Tests for hint request → modal open → continue solving
```