import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { App } from '../App';

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

describe('CODEARENA App Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.pushState({}, '', '/');
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Backend offline'));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders Overview dashboard with empty state and switches theme', async () => {
    render(<App />);
    expect(
      await screen.findByText(/Welcome to CODEARENA/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    const themeBtn = screen.getByRole('button', { name: /Switch to dark theme/i });
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('navigates to Learning Paths, completes a lesson, and persists XP in LocalStorage', async () => {
    render(<App />);
    const learnLink = await screen.findByRole('link', { name: /Learning Paths/i });
    fireEvent.click(learnLink);

    expect(
      await screen.findByText(/Python Learning Roadmap/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    const startButtons = await screen.findAllByRole(
      'link',
      { name: /Start Lesson/i },
      { timeout: 5000 }
    );
    fireEvent.click(startButtons[0]);

    const completeBtn = await screen.findByRole(
      'button',
      { name: /Mark as Completed/i },
      { timeout: 5000 }
    );
    fireEvent.click(completeBtn);

    await waitFor(() => {
      const saved = window.localStorage.getItem('codearnea_progress_v1');
      expect(saved).not.toBeNull();
      const parsed = JSON.parse(saved!);
      expect(parsed.xp).toBeGreaterThan(0);
      expect(parsed.completedLessons.length).toBe(1);
    });
  });

  it('navigates to Visual Lab, Practice Arena, and AI Mentor gracefully when backend is offline', async () => {
    render(<App />);
    await screen.findByText(/Welcome to CODEARENA/i, {}, { timeout: 5000 });

    const visualLabLinks = screen.getAllByRole('link', { name: /Visual Lab/i });
    fireEvent.click(visualLabLinks[0]);
    expect(
      await screen.findByText(
        /Visual Lab — Interactive Algorithm Workbench/i,
        {},
        { timeout: 5000 }
      )
    ).toBeInTheDocument();

    const practiceLinks = screen.getAllByRole('link', { name: /Practice Arena/i });
    fireEvent.click(practiceLinks[0]);
    expect(
      await screen.findByText(/12 Coding Challenges/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();

    const mentorLinks = screen.getAllByRole('link', { name: /AI Mentor/i });
    fireEvent.click(mentorLinks[0]);
    expect(
      await screen.findByText(/Backend Offline/i, {}, { timeout: 5000 })
    ).toBeInTheDocument();
  }, 15000);
});
