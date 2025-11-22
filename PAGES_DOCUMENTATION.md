# Xplore Frontend - Pages & Routes Documentation

## Overview
Complete guide to all pages, endpoints, and functionalities in the Xplore React application.

---

## Public Routes (No Authentication Required)

### 1. HomePage
- **Endpoint:** `/`
- **Component:** `HomePage.jsx`
- **Functionality:**
  - Landing page for unauthenticated users
  - Shows welcome message and feature overview
  - If user is authenticated but has no role, displays RoleSelectionPage
  - If user has a role, redirects to appropriate dashboard
- **Key Features:**
  - Welcome message: "Welcome to Xplore"
  - Feature cards (Interactive Stories, Challenging Riddles, Helpful Hints)
  - "Get Started" button for unauthenticated users

### 2. LoginPage
- **Endpoint:** `/login` and `/register`
- **Component:** `LoginPage.jsx`
- **Functionality:**
  - Handles both login and registration (based on `isRegister` prop)
  - Email and password validation
  - Creates mock user on successful login
  - Saves auth token and user data to local storage
  - Redirects to home page after successful authentication
- **Key Features:**
  - Email/password form fields
  - Client-side validation
  - Error handling with notifications
  - Loading state during submission

### 3. RoleSelectionPage
- **Endpoint:** `/role-selection`
- **Component:** `RoleSelectionPage.jsx`
- **Functionality:**
  - Allows authenticated users to choose their role
  - Two role options: Solver or Gamemaster
  - Displays role features and descriptions
  - Updates user profile with selected role
  - Navigates to appropriate dashboard after role selection
- **Key Features:**
  - Role selection cards with descriptions
  - Feature lists for each role
  - Async role update with loading state
  - Success notifications

---

## Solver Routes (For Users with "solver" Role)

### 4. StorySelectionPage
- **Endpoint:** `/solver` or `/stories`
- **Component:** `StorySelectionPage.jsx`
- **Functionality:**
  - Displays all available stories in a grid layout
  - Fetches stories from backend (currently mock data)
  - Shows story title, difficulty, description, panel count, riddle count
  - Users can click a story to select it
  - Navigates to story preview page on selection
- **Key Features:**
  - Responsive grid layout
  - Story cards with metadata
  - Loading state while fetching stories
  - Refresh button if no stories available
  - Click to select story

### 5. StoryViewPage
- **Endpoint:** `/story/:storyId`
- **Component:** `StoryViewPage.jsx`
- **Functionality:**
  - Story preview/information page
  - Displays story details before entering the gameplay
  - Shows story title, description, difficulty, author, estimated time, riddle count
  - Provides "Start Story" button to begin gameplay
  - Can invite other solvers (optional feature)
- **Key Features:**
  - Hero image display
  - Story metadata (author, difficulty, time estimate)
  - Story summary section
  - "Start Story" button that navigates to gameplay
  - Invitation modal for collaborative play
  - Error handling for missing stories

### 6. StoryPanelPage
- **Endpoint:** `/story/:storyId/panel`
- **Component:** `StoryPanelPage.jsx`
- **Functionality:**
  - Main gameplay page where solvers interact with the story
  - Displays story panels one at a time
  - Shows riddle content for current panel
  - Accepts and validates user answers
  - Provides hints on request
  - Progresses to next panel on correct answer
  - Tracks attempt count
  - Returns to story selection when story is completed
- **Key Features:**
  - Panel content display
  - Riddle question and answer input field
  - "Submit Answer" button
  - "Get Hint" button with hint modal
  - Previous/Next panel navigation
  - Panel indicator (Panel X of Y)
  - Answer validation
  - Attempt tracking
  - Completion message

### 7. AnswerRiddlePage
- **Endpoint:** `/riddle/:riddleId/answer`
- **Component:** `AnswerRiddlePage.jsx`
- **Functionality:**
  - Interactive riddle solving interface (prepared for future use)
  - Currently not used in main solver flow
  - Can be used for standalone riddle challenges
- **Status:** Prepared but not integrated into main flow

---

## Gamemaster Routes (For Users with "gamemaster" Role)

### 8. GamemasterDashboard
- **Endpoint:** `/gamemaster`
- **Component:** `GamemasterDashboard.jsx`
- **Functionality:**
  - Main dashboard for gamemaster users
  - Access point for riddle and story management
  - Provides navigation to riddle options and creation
- **Key Features:**
  - Dashboard layout
  - Navigation menu
  - Quick access to riddle management

### 9. RiddleOptionsPage
- **Endpoint:** `/gamemaster/riddles`
- **Component:** `RiddleOptionsPage.jsx`
- **Functionality:**
  - Allows gamemaster to choose riddle source
  - Two options: (1) Use riddles from database, or (2) Create custom riddles
  - Card-based selection interface
  - Routes to appropriate section based on choice
- **Key Features:**
  - Two selection cards
  - Clear descriptions of each option
  - Navigation to database riddles or creation form

### 10. CreateRiddlesPage
- **Endpoint:** `/gamemaster/create-riddle`
- **Component:** `CreateRiddlesPage.jsx`
- **Functionality:**
  - Form interface to create custom riddles
  - Collects all necessary riddle information
  - Client-side form validation
  - Submits riddle data to backend
  - Provides feedback on success/failure
- **Key Features:**
  - Form fields:
    - Title
    - Description
    - Answer
    - Hint
    - Difficulty (Easy, Medium, Hard)
    - Category (Logic, Math, Language, Science, History, General)
    - Image URL
  - Client-side validation
  - Error messages for invalid input
  - Loading state during submission
  - Success notification
  - Navigation back to dashboard after creation

### 11. Database Riddles
- **Endpoint:** `/gamemaster/riddles/database`
- **Component:** Placeholder (`<div>Database Riddles (To be implemented)</div>`)
- **Functionality:**
  - Browse and select pre-made riddles from database
  - Currently not implemented
- **Status:** Placeholder - To be implemented

---

## User Journey Flows

### Solver User Flow
```
/login 
  ↓
/ (HomePage - shows role selection)
  ↓
/role-selection (Select "Solver")
  ↓
/solver (View all stories)
  ↓
/story/:storyId (Story preview/info)
  ↓
/story/:storyId/panel (Gameplay - solve riddles)
  ↓
Complete story → Back to /solver
```

### Gamemaster User Flow
```
/login 
  ↓
/ (HomePage - shows role selection)
  ↓
/role-selection (Select "Gamemaster")
  ↓
/gamemaster (Dashboard)
  ↓
Either:
  - /gamemaster/riddles (Choose riddle source)
    - /gamemaster/riddles/database (Browse pre-made riddles)
    OR
    - /gamemaster/create-riddle (Create custom riddles)
```

---

## Route Summary Table

| Route | Component | Role Required | Purpose |
|-------|-----------|---------------|---------|
| `/` | HomePage | None | Landing page |
| `/login` | LoginPage | None | User authentication |
| `/register` | LoginPage | None | User registration |
| `/role-selection` | RoleSelectionPage | Auth only | Role selection |
| `/solver` | StorySelectionPage | Solver | Browse stories |
| `/stories` | StorySelectionPage | Solver | Browse stories (alias) |
| `/story/:storyId` | StoryViewPage | Solver | Story preview |
| `/story/:storyId/panel` | StoryPanelPage | Solver | Gameplay |
| `/riddle/:riddleId/answer` | AnswerRiddlePage | Solver | Riddle challenge (unused) |
| `/gamemaster` | GamemasterDashboard | Gamemaster | GM dashboard |
| `/gamemaster/riddles` | RiddleOptionsPage | Gamemaster | Riddle options |
| `/gamemaster/riddles/database` | Placeholder | Gamemaster | Database riddles (TODO) |
| `/gamemaster/create-riddle` | CreateRiddlesPage | Gamemaster | Create riddles |

---

## Implementation Status

### ✅ Fully Implemented (9)
- HomePage
- LoginPage
- RoleSelectionPage
- StorySelectionPage
- StoryViewPage
- StoryPanelPage
- GamemasterDashboard
- RiddleOptionsPage
- CreateRiddlesPage

### 🔄 Prepared for Future Use (1)
- AnswerRiddlePage (integrated but not used in main flow)

### 📋 To Be Implemented (1)
- Database Riddles page

---

## Key Features Across All Pages

### Authentication & Authorization
- Login/registration system
- Role-based access control (Solver vs Gamemaster)
- Auth token persistence
- Protected routes

### UI/UX
- Responsive design (mobile, tablet, desktop)
- Loading states for async operations
- Error handling and notifications
- Toast notifications for user feedback
- Modal dialogs for additional information
- Smooth page transitions

### Data Management
- Local storage for user session
- Context API for global state (Auth, Story)
- API integration for backend communication (currently mock)
- Form validation

---

## File Structure

```
src/
├── pages/
│   ├── HomePage.jsx
│   ├── LoginPage.jsx
│   ├── RoleSelectionPage.jsx
│   ├── StorySelectionPage.jsx
│   ├── StoryViewPage.jsx
│   ├── StoryPanelPage.jsx
│   ├── GamemasterDashboard.jsx
│   ├── RiddleOptionsPage.jsx
│   ├── CreateRiddlesPage.jsx
│   └── index.js
├── components/
│   ├── Navbar.jsx
│   ├── Modal.jsx
│   ├── Button.jsx
│   ├── Input.jsx
│   ├── Card.jsx
│   ├── Loader.jsx
│   ├── Notification.jsx
│   ├── HintModal.jsx
│   ├── CorrectAnswerModal.jsx
│   ├── IncorrectAnswerModal.jsx
│   ├── InvitationModal.jsx
│   └── index.js
├── context/
│   ├── AuthContext.jsx
│   └── StoryContext.jsx
├── hooks/
│   ├── useApi.js
│   ├── useAuth.js
│   ├── useForm.js
│   ├── useNotification.js
│   ├── useToggle.js
│   └── index.js
├── api/
│   ├── client.js
│   ├── accountApi.js
│   ├── storyApi.js
│   ├── panelApi.js
│   ├── riddleApi.js
│   ├── answerApi.js
│   ├── hintApi.js
│   ├── invitationApi.js
│   └── index.js
├── utils/
│   ├── constants.js
│   ├── validators.js
│   ├── helpers.js
│   └── storage.js
└── App.js
```

---

## Backend Integration Notes

All API endpoints are currently mocked. To integrate with a real backend:

1. Update `src/api/client.js` with your backend URL
2. Map API methods in each api file to your actual endpoints
3. Ensure backend provides:
   - Authentication endpoints (login, register)
   - Story endpoints (list, get, create)
   - Panel endpoints (list, get)
   - Riddle endpoints (submit answer, get hint, create)
   - Answer endpoints (validate)

---

Last Updated: November 19, 2025
