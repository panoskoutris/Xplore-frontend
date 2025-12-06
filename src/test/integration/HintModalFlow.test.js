/**
 * Integration Test: Solver Requests Hint → HintModal Opens → Continue Solving
 * Tests the hint request and modal interaction flow
 */

// Mock API modules BEFORE importing components
jest.mock('../../api/client', () => ({}));
jest.mock('../../api', () => ({}));
jest.mock('axios');

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';
import HintModal from '../../components/HintModal';

describe('Solver Requests Hint → HintModal Opens → Continue Solving Flow', () => {
  describe('HintModal Rendering', () => {
    it('should render hint text correctly', () => {
      const mockOnClose = jest.fn();
      const hintText = 'This is a helpful hint about the riddle';

      render(
        <BrowserRouter>
          <HintModal hint={hintText} onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText(hintText)).toBeInTheDocument();
    });

    it('should display hint modal title', () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText('💡 Hint')).toBeInTheDocument();
    });

    it('should display "Got it, thanks!" button', () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText('Got it, thanks!')).toBeInTheDocument();
    });

    it('should have close button (×) on the modal', () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      const closeButtons = screen.getAllByText('×');
      expect(closeButtons.length).toBeGreaterThan(0);
    });

    it('should display modal with proper structure', () => {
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
  });

  describe('User Interactions - Close Modal', () => {
    it('should call onClose when "Got it, thanks!" button is clicked', async () => {
      const mockOnClose = jest.fn();

      render(
        <BrowserRouter>
          <HintModal hint="Test hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      const closeButton = screen.getByText('Got it, thanks!');
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it('should call onClose when × button is clicked', async () => {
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

    it('should call onClose when clicking overlay', async () => {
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

    it('should NOT close when clicking inside modal content', async () => {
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
    it('should display different hint text when hint changes', () => {
      const mockOnClose = jest.fn();
      const { rerender } = render(
        <BrowserRouter>
          <HintModal hint="First hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText('First hint')).toBeInTheDocument();

      rerender(
        <BrowserRouter>
          <HintModal hint="Second hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      expect(screen.getByText('Second hint')).toBeInTheDocument();
    });

    it('should allow user to request hint multiple times', async () => {
      const mockOnClose = jest.fn();

      const { rerender } = render(
        <BrowserRouter>
          <HintModal hint="First hint" onClose={mockOnClose} />
        </BrowserRouter>
      );

      // First hint shown
      expect(screen.getByText('First hint')).toBeInTheDocument();

      // User closes hint
      const firstCloseButton = screen.getByText('Got it, thanks!');
      fireEvent.click(firstCloseButton);

      // Simulate getting another hint
      rerender(
        <BrowserRouter>
          <HintModal hint="Second hint" onClose={jest.fn()} />
        </BrowserRouter>
      );

      expect(screen.getByText('Second hint')).toBeInTheDocument();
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

      // User hasn't closed it yet, so mockOnClose shouldn't be called
      await waitFor(() => {
        expect(mockOnClose).not.toHaveBeenCalled();
      });
    });
  });
});
