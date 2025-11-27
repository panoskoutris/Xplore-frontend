# 🚀 Xplore Frontend

**Educational Storytelling & Riddle-Solving Web Application**

## About

Xplore is an interactive educational platform where users can read stories, solve riddles, and create their own content. The platform supports two main user roles:

- **Solvers**: Read stories and solve integrated riddles
- **Gamemasters**: Create stories, riddles, and manage content

## Tech Stack

- **Frontend**: React 18.2+ with React Router
- **Styling**: Modern CSS with Grid/Flexbox
- **HTTP Client**: Axios
- **Development**: Create React App

##  Quick Start

### Prerequisites
- Node.js 16+ and npm
- Backend API server running

### Installation

```bash
# Clone the repository
git clone https://github.com/mileoudi/XploreFrontend.git
cd XploreFrontend

# Install dependencies
npm install

# Start development server
npm start
```

The app will be available at `http://localhost:3000`

## Features

### Core Functionality
- **User Authentication**: Login/Register system
- **Role-based Access**: Solver and Gamemaster dashboards
- **Story Management**: Browse, read, and complete stories
- **Riddle System**: Solve riddles with hints and attempts tracking
- **Content Creation**: Create custom riddles and stories
- **Responsive Design**: Works on desktop, tablet, and mobile

### Key Pages
- **Homepage**: Landing page with authentication
- **Role Selection**: Choose between Solver/Gamemaster roles
- **Dashboards**: Role-specific interfaces
- **Story Panel**: Read stories with integrated riddles
- **Answer Riddle**: Interactive riddle-solving interface
- **Create Content**: Forms for creating riddles and stories

## Project Structure

```
src/
├── api/           # API service modules
├── components/    # Reusable UI components
├── context/       # React Context providers
├── hooks/         # Custom React hooks
├── pages/         # Application pages/routes
├── router/        # Routing configuration
└── utils/         # Utility functions and helpers
```

## 🌐 API Integration

The frontend expects a REST API with the following endpoints:

- **Authentication**: `/api/auth/*`
- **Stories**: `/api/stories/*`
- **Riddles**: `/api/riddles/*`
- **Panels**: `/api/panels/*`
- **Answers**: `/api/answers/*`
- **Hints**: `/api/hints/*`
- **Invitations**: `/api/invitations/*`

See `src/api/` directory for detailed API service implementations.

## 👥 Team

Developed by the Xplore Team at ECE Auth.

**Check out Xplore design**: [github.com/mileoudi/Software-Engineering-Project](https://github.com/mileoudi/Software-Engineering-Project)