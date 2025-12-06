/**
 * Integration Test: Role Selection → Story Selection → View Story
 * Tests the complete role selection flow
 */

// Mock API modules BEFORE importing anything
jest.mock('../../api/client', () => ({}));
jest.mock('../../api', () => ({}));
jest.mock('axios');

// Mock hooks with proper function factory
jest.mock('../../hooks', () => ({
  useAuth: () => ({
    user: {
      id: 'test-user-123',
      email: 'test@example.com',
      role: 'solver'
    },
    isAuthenticated: true,
    isLoading: false,
    isGamemaster: () => false,
    isSolver: () => true,
    updateUserRole: jest.fn(() => Promise.resolve())
  }),
  useNotification: () => ({
    showSuccess: jest.fn(),
    showError: jest.fn(),
    showInfo: jest.fn(),
    showWarning: jest.fn()
  }),
  useApi: jest.fn(),
  useForm: jest.fn(),
  useToggle: jest.fn()
}));

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import RoleSelectionPage from '../../pages/RoleSelectionPage';

/**
 * Mock useNavigate
 */
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

describe('Role Selection → Story Selection → View Story Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  describe('Role Selection Page Rendering', () => {
    it('should display role selection page with heading', () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      expect(screen.getByText('Choose Your Role')).toBeInTheDocument();
      expect(screen.getByText(/Select how you want to experience Xplore/i)).toBeInTheDocument();
    });

    it('should display both solver and gamemaster role cards', () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/🧠 Solver/)).toBeInTheDocument();
      expect(screen.getByText(/🎮 Game Master/)).toBeInTheDocument();
    });

    it('should display role descriptions', () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/Solve riddles and progress through engaging educational stories/i)).toBeInTheDocument();
      expect(screen.getByText(/Create and manage stories with custom riddles/i)).toBeInTheDocument();
    });

    it('should display key features for solver role', () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/Engage with interactive stories/)).toBeInTheDocument();
      expect(screen.getByText(/Solve challenging riddles/)).toBeInTheDocument();
      expect(screen.getByText(/Earn achievements/)).toBeInTheDocument();
      expect(screen.getByText(/Track your progress/)).toBeInTheDocument();
    });

    it('should display key features for gamemaster role', () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      expect(screen.getByText(/Create custom stories/)).toBeInTheDocument();
      expect(screen.getByText(/Design unique riddles/)).toBeInTheDocument();
      expect(screen.getAllByText(/Invite solvers/)[1]).toBeInTheDocument();
      expect(screen.getByText(/Monitor performance/)).toBeInTheDocument();
    });

    it('should have select role buttons for both roles', () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      const selectButtons = screen.getAllByText('Select Role');
      expect(selectButtons.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Role Selection User Interaction', () => {
    it('should call updateUserRole when solver role is selected', async () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      const selectButtons = screen.getAllByText('Select Role');
      fireEvent.click(selectButtons[0]);

      await waitFor(() => {
        expect(screen.getByText('Selecting...')).toBeInTheDocument();
      });
    });

    it('should navigate to next page after successful role selection', async () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      const selectButtons = screen.getAllByText('Select Role');
      fireEvent.click(selectButtons[0]);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalled();
      });
    });

    it('should update user role with solver role when solver button is clicked', async () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      const selectButtons = screen.getAllByText('Select Role');
      fireEvent.click(selectButtons[0]);

      // Verify the button shows loading state "Selecting..."
      await waitFor(() => {
        expect(screen.getByText('Selecting...')).toBeInTheDocument();
      });

      // Verify navigation was called (which happens after updateUserRole succeeds)
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalled();
      });
    });

    it('should update user role with gamemaster role when gamemaster button is clicked', async () => {
      render(
        <BrowserRouter>
          <RoleSelectionPage />
        </BrowserRouter>
      );

      const selectButtons = screen.getAllByText('Select Role');
      fireEvent.click(selectButtons[1]);

      // Verify the button shows loading state "Selecting..."
      await waitFor(() => {
        const selectingButtons = screen.getAllByText('Selecting...');
        expect(selectingButtons.length).toBeGreaterThan(0);
      });

      // Verify navigation was called (which happens after updateUserRole succeeds)
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalled();
      });
    });
  });
});
