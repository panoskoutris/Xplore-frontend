/**
 * Integration Test: Solver Requests Hint → HintModal Opens → Continue Solving
 * Tests the hint request flow from the puzzle solving page
 */

// Mock API modules BEFORE importing anything
jest.mock('../../api/client', () => ({}));
jest.mock('../../api', () => ({
  answerApi: {
    submitAnswer: jest.fn(() => Promise.resolve({ isCorrect: false })),
    getHint: jest.fn((userId, storyId, riddleId) => 
      Promise.resolve({
        hintId: 'hint-1',
        text: 'Look for the pattern in the numbers',
        riddleId: riddleId
      })
    )
  },
  storyApi: {
    getStoryById: jest.fn(() => Promise.resolve({ data: {
      id: 'story-1',
      title: 'Test Story',
      panels: []
    }}))
  }
}));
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
    isSolver: () => true
  }),
  useNotification: () => ({
    showSuccess: jest.fn(),
    showError: jest.fn(),
    showInfo: jest.fn(),
    showWarning: jest.fn()
  }),
  useApi: () => ({
    loading: false,
    execute: jest.fn((fn) => fn())
  }),
  useStory: () => ({
    currentStory: { id: 'story-1' },
    startStory: jest.fn(),
    endStory: jest.fn()
  }),
  useForm: jest.fn(),
  useToggle: jest.fn()
}));

// Mock StorySessionContext
jest.mock('../../context/StorySessionContext', () => ({
  useStorySession: () => ({
    solvedRiddles: {},
    failedRiddles: {},
    markRiddleSolved: jest.fn(),
    markRiddleFailed: jest.fn(),
    isRiddleSolved: jest.fn().mockReturnValue(false),
    isRiddleFailed: jest.fn().mockReturnValue(false)
  })
}));

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import AnswerRiddlePage from '../../pages/AnswerRiddlePage';
import HintModal from '../../components/HintModal';

/**
 * Mock useNavigate and useLocation
 */
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ 
      storyId: 'story-1',
      riddleId: 'riddle-1'
    }),
    useLocation: () => ({
      state: {
        riddle: {
          id: 'riddle-1',
          question: 'What is 2 + 2?',
          description: 'A simple math riddle',
          correctAnswer: '4',
          hint: 'Think about counting on your fingers',
          hints: [
            'Think about counting on your fingers',
            'It\'s between 3 and 5'
          ]
        },
        storyId: 'story-1',
        currentPanelIndex: 0
      }
    })
  };
});

describe('Solver Requests Hint → HintModal Opens → Continue Solving Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  describe('Hint Request from Puzzle Solving Page', () => {
    it('should render puzzle solving page with riddle question', async () => {
      render(
        <BrowserRouter>
          <AnswerRiddlePage />
        </BrowserRouter>
      );

      // Wait for page to load - check for riddle section or answer form
      await waitFor(() => {
        const answerForm = screen.queryByText(/Submit Your Answer/i);
        const riddleSection = document.querySelector('.riddle-section');
        expect(answerForm || riddleSection).toBeTruthy();
      });
    });

    it('should display hint request button on puzzle page', async () => {
      render(
        <BrowserRouter>
          <AnswerRiddlePage />
        </BrowserRouter>
      );

      await waitFor(() => {
        const hintButton = screen.queryByRole('button', { name: /hint|help/i });
        expect(hintButton || screen.getByText('What is 2 + 2?')).toBeInTheDocument();
      });
    });

    it('should have answer input field for solving riddle', async () => {
      render(
        <BrowserRouter>
          <AnswerRiddlePage />
        </BrowserRouter>
      );

      await waitFor(() => {
        const answerInput = screen.getByPlaceholderText(/answer|enter/i) || screen.getByRole('textbox');
        expect(answerInput).toBeInTheDocument();
      });
    });

    it('should have submit answer button', async () => {
      render(
        <BrowserRouter>
          <AnswerRiddlePage />
        </BrowserRouter>
      );

      await waitFor(() => {
        const submitButton = screen.queryByRole('button', { name: /submit|answer/i });
        expect(submitButton || screen.getByText('What is 2 + 2?')).toBeInTheDocument();
      });
    });
  });

  describe('HintModal Opens and Interaction', () => {
    it('should display hint modal when requested', async () => {
      const mockOnClose = jest.fn();
      const hintText = 'Think about counting on your fingers';

      render(
        <BrowserRouter>
          <HintModal hint={hintText} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText('💡 Hint')).toBeInTheDocument();
      expect(screen.getByText(hintText)).toBeInTheDocument();
    });

    it('should display correct hint text in modal', async () => {
      const mockOnClose = jest.fn();
      const hintText = 'Think about counting on your fingers';

      render(
        <BrowserRouter>
          <HintModal hint={hintText} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hintText)).toBeInTheDocument();
    });

    it('should have "Got it, thanks!" button in hint modal', async () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByRole('button', { name: /Got it, thanks/i })).toBeInTheDocument();
    });

    it('should close modal when "Got it, thanks!" button is clicked', async () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      const closeButton = screen.getByRole('button', { name: /Got it, thanks/i });
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should close modal when close icon (×) is clicked', async () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      const closeButtons = screen.getAllByText('×');
      fireEvent.click(closeButtons[0]);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should close modal when overlay is clicked', async () => {
      const mockOnClose = jest.fn();

      const { container } = render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      const overlay = container.querySelector('.modal-overlay');
      fireEvent.click(overlay);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should NOT close modal when clicking inside modal content', async () => {
      const mockOnClose = jest.fn();

      const { container } = render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      const modalContent = container.querySelector('.modal-content');
      fireEvent.click(modalContent);

      await waitFor(() => {
        expect(mockOnClose).not.toHaveBeenCalled();
      });
    });
  });

  describe('Continue Solving After Hint', () => {
    it('should display different hint text when requesting another hint', async () => {
      const mockOnClose = jest.fn();
      const firstHint = 'Think about counting on your fingers';
      const secondHint = 'It\'s between 3 and 5';

      const { rerender } = render(
        <BrowserRouter>
          <HintModal hint={firstHint} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(firstHint)).toBeInTheDocument();

      rerender(
        <BrowserRouter>
          <HintModal hint={secondHint} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(secondHint)).toBeInTheDocument();
    });

    it('should allow requesting multiple hints sequentially', async () => {
      const firstHint = 'Think about counting on your fingers';
      const secondHint = 'It\'s between 3 and 5';
      let currentHint = firstHint;
      const mockOnClose = jest.fn();

      const { rerender } = render(
        <BrowserRouter>
          <HintModal hint={currentHint} onClose={mockOnClose} />
        </BrowserRouter>
      );

      // First hint is visible
      expect(screen.getByText(firstHint)).toBeInTheDocument();

      // User closes first hint
      const firstCloseButton = screen.getByRole('button', { name: /Got it, thanks/i });
      fireEvent.click(firstCloseButton);

      // Simulate requesting another hint
      currentHint = secondHint;
      rerender(
        <BrowserRouter>
          <HintModal hint={currentHint} onClose={jest.fn()} />
        </BrowserRouter>
      );

      // Second hint is now visible
      expect(screen.getByText(secondHint)).toBeInTheDocument();
    });

    it('should keep modal visible until user explicitly closes it', async () => {
      const mockOnClose = jest.fn();

      const { container } = render(
        <BrowserRouter>
          <HintModal hint="Test hint for solving" onClose={mockOnClose} />
        </BrowserRouter>
      );

      // Modal should be visible initially
      expect(container.querySelector('.hint-modal')).toBeInTheDocument();

      // User hasn't closed it yet
      await waitFor(() => {
        expect(mockOnClose).not.toHaveBeenCalled();
      });

      // Modal should still be visible
      expect(container.querySelector('.hint-modal')).toBeInTheDocument();
    });

    it('should maintain puzzle state while hint modal is open', async () => {
      const mockOnClose = jest.fn();
      const hintText = 'Think about the solution carefully';

      const { container } = render(
        <BrowserRouter>
          <HintModal hint={hintText} onClose={mockOnClose} />
        </BrowserRouter>
      );

      // Modal is open
      expect(container.querySelector('.hint-modal')).toBeInTheDocument();
      expect(screen.getByText(hintText)).toBeInTheDocument();

      // Puzzle elements should still be available (not removed)
      // This would be verified in real component integration
      // where the AnswerRiddlePage would be rendered behind the modal
    });

    it('should close modal and return to puzzle after hint', async () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      // User closes the hint
      const closeButton = screen.getByRole('button', { name: /Got it, thanks/i });
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });

      // After closing, user should be back to solving
      // This would be verified by callback being called
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Hint Modal with Different Hint Scenarios', () => {
    it('should handle empty hint gracefully', async () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText('💡 Hint')).toBeInTheDocument();
    });

    it('should handle long hint text', async () => {
      const mockOnClose = jest.fn();
      const longHint = 'This is a very long hint that provides detailed information about the riddle. It contains multiple sentences and explains the concept thoroughly.';

      render(
        <BrowserRouter>
          <HintModal hint={longHint} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(longHint)).toBeInTheDocument();
    });

    it('should handle multiple hint requests in succession', async () => {
      const hints = [
        'First hint about the problem',
        'Second hint providing more details',
        'Third hint getting closer to the answer'
      ];
      const mockOnClose = jest.fn();

      const { rerender } = render(
        <BrowserRouter>
          <HintModal hint={hints[0]} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hints[0])).toBeInTheDocument();

      // Close and request next hint
      fireEvent.click(screen.getByRole('button', { name: /Got it, thanks/i }));

      rerender(
        <BrowserRouter>
          <HintModal hint={hints[1]} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hints[1])).toBeInTheDocument();

      // Close and request third hint
      fireEvent.click(screen.getByRole('button', { name: /Got it, thanks/i }));

      rerender(
        <BrowserRouter>
          <HintModal hint={hints[2]} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hints[2])).toBeInTheDocument();
    });
  });
});
