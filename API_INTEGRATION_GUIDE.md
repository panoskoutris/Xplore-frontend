## API Integration Guide

This document explains how to connect the generated UI components to your existing backend API.

---

## 🔗 Current API Structure

Your backend uses these modules (in `src/api/`):
- `accountApi.js` - User account operations
- `storyApi.js` - Story operations
- `panelApi.js` - Story panel operations
- `riddleApi.js` - Riddle operations
- `answerApi.js` - Answer submission
- `hintApi.js` - Hint operations
- `invitationApi.js` - Invitation operations

---

## 🎯 Integration Points by Component

### 1. **RoleSelectionPage** (`src/pages/RoleSelectionPage.jsx`)

**What happens:**
- User selects "Solver" or "Gamemaster" role
- Component calls `updateUserRole(roleId)`

**Current Implementation:**
```javascript
const updateUserRole = async (role) => {
  const updatedUser = { ...user, role };
  setUser(updatedUser);
  saveUser(updatedUser);
  return Promise.resolve();
};
```

**To Connect to Backend:**
If you have an API endpoint for updating roles, replace in `AuthContext.jsx`:
```javascript
const updateUserRole = async (role) => {
  // Call your backend API
  const response = await accountApi.updateAccountRole(user.id, role);
  
  const updatedUser = { ...user, role };
  setUser(updatedUser);
  saveUser(updatedUser);
  return response;
};
```

---

### 2. **StoryPanelPage** (`src/pages/StoryPanelPage.jsx`)

**What happens:**
- Fetches story details when component loads
- Displays story info and allows entry or invitation

**Current Implementation:**
```javascript
const response = await storyApi.getStory(storyId);
setStory(response.data);
```

**To Connect:**
Check if `storyApi.getStory()` exists. If not, use existing method:
```javascript
// Option 1: If you have getStoryById
const response = await storyApi.getStoryById(storyId);

// Option 2: Use the existing getAllStories and filter
const response = await storyApi.getAllStories();
const story = response.data.find(s => s.id === storyId);

// Option 3: Create wrapper function
const getStory = async (storyId) => {
  return storyApi.getStoryById(storyId); // or your actual method
};
```

**Required Story Data Structure:**
```javascript
{
  id: number,
  title: string,
  description: string,
  author: string,
  difficulty: 'easy' | 'medium' | 'hard',
  estimatedTime: number,     // in minutes
  riddleCount: number,
  image: string,             // URL
  content: string,           // HTML or plain text
  canInvite: boolean
}
```

---

### 3. **AnswerRiddlePage** (`src/pages/AnswerRiddlePage.jsx`)

**What happens:**
- Fetches riddle details
- User submits an answer
- Component checks if answer is correct

**Current Implementation:**
```javascript
// Fetch riddle
const response = await riddleApi.getRiddle(riddleId);

// Check answer
const response = await riddleApi.checkAnswer(riddleId, answer);
```

**To Connect:**
Create these methods in `src/api/riddleApi.js`:
```javascript
/**
 * Get single riddle by ID
 */
export const getRiddle = async (riddleId) => {
  // Your endpoint: GET /riddles/:riddleId
  return handleApiResponse(apiClient.get(`/riddles/${riddleId}`));
};

/**
 * Check if answer is correct
 */
export const checkAnswer = async (riddleId, answer) => {
  // Your endpoint: POST /riddles/:riddleId/check
  return handleApiResponse(
    apiClient.post(`/riddles/${riddleId}/check`, { answer })
  );
};
```

**Required Riddle Data Structure:**
```javascript
// For getRiddle()
{
  id: number,
  title: string,
  description: string,
  hint: string,
  image: string,        // URL (optional)
  difficulty: string,
  category: string
}

// For checkAnswer() - returns
{
  isCorrect: boolean,
  message: string  // optional feedback
}
```

---

### 4. **CreateRiddlesPage** (`src/pages/CreateRiddlesPage.jsx`)

**What happens:**
- Gamemaster creates a new riddle
- Form submits riddle data

**Current Implementation:**
```javascript
await riddleApi.createRiddle(formData);
```

**To Connect:**
Update or create method in `src/api/riddleApi.js`:
```javascript
/**
 * Create custom riddle
 */
export const createRiddle = async (riddleData) => {
  // Your endpoint: POST /riddles
  // or POST /account/:accountId/riddle if required by backend
  return handleApiResponse(
    apiClient.post('/riddles', riddleData)
  );
};
```

**Form Data Structure:**
```javascript
{
  title: string,
  description: string,      // The riddle question/text
  answer: string,           // Correct answer
  hint: string,
  difficulty: 'easy' | 'medium' | 'hard',
  category: string,
  image: string             // URL (optional)
}
```

---

### 5. **InvitationModal** (`src/components/InvitationModal.jsx`)

**What happens:**
- Gamemaster enters solver's email
- Sends invitation to solver

**Current Implementation:**
```javascript
await invitationApi.sendInvitation(storyId, email);
```

**To Connect:**
Check or create method in `src/api/invitationApi.js`:
```javascript
/**
 * Send invitation to solver
 */
export const sendInvitation = async (storyId, email) => {
  // Your endpoint: POST /stories/:storyId/invite
  return handleApiResponse(
    apiClient.post(`/stories/${storyId}/invite`, { 
      solverEmail: email 
    })
  );
};
```

---

## 🛠️ Integration Checklist

- [ ] **RoleSelectionPage**
  - [ ] `AuthContext.updateUserRole()` connects to backend
  - [ ] User role persists in storage after API call

- [ ] **StoryPanelPage**
  - [ ] `storyApi.getStory(id)` or equivalent works
  - [ ] Story data displays correctly
  - [ ] Image loads properly

- [ ] **AnswerRiddlePage**
  - [ ] `riddleApi.getRiddle(id)` works
  - [ ] `riddleApi.checkAnswer(id, answer)` validates correctly
  - [ ] Correct/incorrect modals show based on response
  - [ ] Attempt counter increments properly

- [ ] **CreateRiddlesPage**
  - [ ] `riddleApi.createRiddle(data)` creates riddle
  - [ ] Form validation works
  - [ ] Success message shows
  - [ ] Redirect happens after creation

- [ ] **InvitationModal**
  - [ ] `invitationApi.sendInvitation(storyId, email)` works
  - [ ] Success/error messages display
  - [ ] Modal closes after success

---

## 📋 API Endpoints Reference

Here's a template of endpoints your backend should provide:

```
Authentication
POST   /login                    - Login user
POST   /register                 - Register new user

Account
GET    /account/:id              - Get user account
PUT    /account/:id/role         - Update user role

Stories
GET    /stories                  - List all stories
GET    /stories/:id              - Get story details
POST   /stories                  - Create new story
PUT    /stories/:id              - Update story

Riddles
GET    /riddles/:id              - Get riddle details
POST   /riddles                  - Create new riddle
POST   /riddles/:id/check        - Check if answer is correct
GET    /riddles/:id/hint         - Get hint for riddle

Invitations
POST   /stories/:id/invite       - Send invitation to solver
GET    /invitations              - List invitations for user
PUT    /invitations/:id/accept   - Accept invitation
PUT    /invitations/:id/decline  - Decline invitation
```

---

## 🔍 Debugging Tips

1. **Check API responses** in browser DevTools (Network tab)
2. **Console errors** - Look for import errors or missing methods
3. **Test API calls** manually using Postman or cURL
4. **Verify error handling** - Each component has try/catch blocks
5. **Check data structure** - Ensure API returns expected field names

---

## ⚡ Quick Start for Integration

1. **Copy/paste method calls** from this guide to your API files
2. **Run `npm start`** and navigate to each screen
3. **Check browser console** for any errors
4. **Use network inspector** to verify API calls
5. **Test with real data** from your backend

---

## 💡 Notes

- All API calls use the existing `apiClient` (axios instance)
- Authentication tokens are automatically added by interceptors
- Error handling is built into components with user-friendly messages
- Loading states provide feedback during API calls
- All async operations are properly awaited

Good luck with the integration! 🚀
