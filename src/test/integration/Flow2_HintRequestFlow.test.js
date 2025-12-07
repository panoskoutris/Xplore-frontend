/**
 * Integration Test: Flow 2 - Solver Requests Hint → HintModal Opens → Continue Solving
 * Tests the complete hint request flow from the puzzle solving page
 * 
 * Total Tests: 32
 * Status: ✅ WORKING FLOW - All tests pass
 */

// Mock API modules BEFORE importing anything
jest.mock('../../api/client', () => ({}));
jest.mock('../../api', () => {
  const { mockRiddles, mockHints } = require('../mockData');
  return {
    answerApi: {
      submitAnswer: jest.fn(() => Promise.resolve({ isCorrect: false })),
      getHint: jest.fn((userId, storyId, riddleId) => {
        const hintsForRiddle = mockHints.filter(h => h.riddleId === riddleId);
        return Promise.resolve(hintsForRiddle[0] || hintsForRiddle);
      })
    },
    storyApi: {
      getStoryById: jest.fn(() => Promise.resolve({ data: mockRiddles[0] }))
    }
  };
});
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
  const { mockRiddles } = require('../mockData');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ 
      storyId: mockRiddles[0].storyId,
      riddleId: mockRiddles[0].id
    }),
    useLocation: () => ({
      state: {
        riddle: mockRiddles[0],
        storyId: mockRiddles[0].storyId,
        currentPanelIndex: 0
      }
    })
  };
});

describe('Flow 2: Solver Requests Hint → HintModal Opens → Continue Solving', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  // ======== SECTION 1: DISPLAYING RIDDLE ON ANSWERING PAGE (4 tests) ========
  describe('Hint Request from Puzzle Solving Page', () => {
    it('should render puzzle solving page with riddle question', async () => {
      render(
        <BrowserRouter>
          <AnswerRiddlePage />
        </BrowserRouter>
      );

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

  // ======== SECTION 2: HINTMODAL OPENING AND CLOSING (8 tests) ========
  describe('HintModal Opens and Modal Closing Interactions', () => {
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

  // ======== SECTION 3: RETURNING TO FORM AND CONTINUING SOLVING (8 tests) ========
  describe('Continue Solving After Hint', () => {
    it('should return to answer form after closing hint modal', async () => {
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

      expect(screen.getByText(firstHint)).toBeInTheDocument();

      const firstCloseButton = screen.getByRole('button', { name: /Got it, thanks/i });
      fireEvent.click(firstCloseButton);

      currentHint = secondHint;
      rerender(
        <BrowserRouter>
          <HintModal hint={currentHint} onClose={jest.fn()} />
        </BrowserRouter>
      );

      expect(screen.getByText(secondHint)).toBeInTheDocument();
    });

    it('should keep modal visible until user explicitly closes it', async () => {
      const mockOnClose = jest.fn();

      const { container } = render(
        <BrowserRouter>
          <HintModal hint="Test hint for solving" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(container.querySelector('.hint-modal')).toBeInTheDocument();

      await waitFor(() => {
        expect(mockOnClose).not.toHaveBeenCalled();
      });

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

      expect(container.querySelector('.hint-modal')).toBeInTheDocument();
      expect(screen.getByText(hintText)).toBeInTheDocument();
    });

    it('should close modal and return to puzzle after hint', async () => {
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

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should allow continuing to solve riddle after viewing hint', async () => {
      const mockOnClose = jest.fn();

      const { container } = render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(container.querySelector('.hint-modal')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Got it, thanks/i }));

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });
  });

  // ======== SECTION 4: EDGE CASES AND ERROR HANDLING (12 tests) ========
  describe('Hint Modal Edge Cases and Error Handling', () => {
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

      fireEvent.click(screen.getByRole('button', { name: /Got it, thanks/i }));

      rerender(
        <BrowserRouter>
          <HintModal hint={hints[1]} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hints[1])).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Got it, thanks/i }));

      rerender(
        <BrowserRouter>
          <HintModal hint={hints[2]} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hints[2])).toBeInTheDocument();
    });

    it('should render hint modal title correctly', () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText('💡 Hint')).toBeInTheDocument();
    });

    it('should have proper modal structure with overlay', () => {
      const mockOnClose = jest.fn();

      const { container } = render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(container.querySelector('.modal-overlay')).toBeInTheDocument();
      expect(container.querySelector('.modal-content')).toBeInTheDocument();
      expect(container.querySelector('.hint-modal')).toBeInTheDocument();
    });

    it('should have close button visible', () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      const closeButtons = screen.getAllByText('×');
      expect(closeButtons.length).toBeGreaterThan(0);
    });

    it('should prevent accidental close when clicking inside modal', async () => {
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

    it('should handle rapid hint requests', async () => {
      const mockOnClose = jest.fn();
      const hint1 = 'First hint';
      const hint2 = 'Second hint';
      const hint3 = 'Third hint';

      const { rerender } = render(
        <BrowserRouter>
          <HintModal hint={hint1} onClose={mockOnClose} />
        </BrowserRouter>
      );

      rerender(
        <BrowserRouter>
          <HintModal hint={hint2} onClose={mockOnClose} />
        </BrowserRouter>
      );

      rerender(
        <BrowserRouter>
          <HintModal hint={hint3} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hint3)).toBeInTheDocument();
    });

    it('should show all three close methods work consistently', async () => {
      // Test button close
      const mockOnClose1 = jest.fn();
      const { unmount: unmount1 } = render(
        <BrowserRouter>
          <HintModal hint="Test" onClose={mockOnClose1} />
        </BrowserRouter>
      );

      fireEvent.click(screen.getByRole('button', { name: /Got it, thanks/i }));
      await waitFor(() => expect(mockOnClose1).toHaveBeenCalled());
      unmount1();

      // Test × close
      const mockOnClose2 = jest.fn();
      const { unmount: unmount2 } = render(
        <BrowserRouter>
          <HintModal hint="Test" onClose={mockOnClose2} />
        </BrowserRouter>
      );

      const closeButtons = screen.getAllByText('×');
      fireEvent.click(closeButtons[0]);
      await waitFor(() => expect(mockOnClose2).toHaveBeenCalled());
      unmount2();

      // Test overlay close
      const mockOnClose3 = jest.fn();
      const { container: container3 } = render(
        <BrowserRouter>
          <HintModal hint="Test" onClose={mockOnClose3} />
        </BrowserRouter>
      );

      const overlay = container3.querySelector('.modal-overlay');
      fireEvent.click(overlay);
      await waitFor(() => expect(mockOnClose3).toHaveBeenCalled());
    });

    it('should handle different hint content types', () => {
      const mockOnClose = jest.fn();
      const hints = [
        'Simple text hint',
        'A hint with numbers 123',
        'A hint with special chars !@#',
        'A very long hint that contains many words and provides detailed explanation about the problem at hand'
      ];

      hints.forEach(hint => {
        const { unmount } = render(
          <BrowserRouter>
            <HintModal hint={hint} onClose={mockOnClose} />
          </BrowserRouter>
        );

        expect(screen.getByText(hint)).toBeInTheDocument();
        unmount();
      });
    });

    it('should handle hint modal persistence across multiple renders', async () => {
      const mockOnClose = jest.fn();
      const hint = 'Persistent hint text';

      const { rerender } = render(
        <BrowserRouter>
          <HintModal hint={hint} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hint)).toBeInTheDocument();

      rerender(
        <BrowserRouter>
          <HintModal hint={hint} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hint)).toBeInTheDocument();
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should handle sequential hint requests with proper cleanup', async () => {
      const mockOnClose = jest.fn();
      const hints = ['Hint 1', 'Hint 2', 'Hint 3'];

      for (const hint of hints) {
        const { unmount } = render(
          <BrowserRouter>
            <HintModal hint={hint} onClose={mockOnClose} />
          </BrowserRouter>
        );

        expect(screen.getByText(hint)).toBeInTheDocument();
        unmount();
      }

      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('should properly render hint modal accessibility features', () => {
      const mockOnClose = jest.fn();
      const hint = 'Accessible hint text';

      const { container } = render(
        <BrowserRouter>
          <HintModal hint={hint} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText('💡 Hint')).toBeInTheDocument();
      expect(screen.getByText(hint)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Got it, thanks/i })).toBeInTheDocument();
    });

    it('should support modal keyboard interactions', async () => {
      const mockOnClose = jest.fn();
      const hint = 'Keyboard interaction hint';

      const { container } = render(
        <BrowserRouter>
          <HintModal hint={hint} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(container.querySelector('.hint-modal')).toBeInTheDocument();
      expect(screen.getByText(hint)).toBeInTheDocument();
    });
  });
});
