import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GameScreen from '../components/GameScreen';
import type { GameState } from '../types';
import { saveFavoriteEntries } from '../storage';

vi.mock('../sounds', () => ({ playCardFlip: vi.fn(), playShuffleSpin: vi.fn() }));

function setup(flipped = false) {
  const categories = [{ id: 'test', name: 'Teszt', color: '#f59e0b', questions: ['Első', 'Második'] }];
  const state: GameState = {
    categoryIds: ['test'], cardOrder: [0, 1], currentCardIndex: 0,
    isFlipped: flipped, favorites: [], setAside: [], mixMode: 'button', pointsEarned: 0,
    flippedGlobalIndexes: [], waitedGlobalIndexes: [], gameType: 'questions',
    questions: categories[0]!.questions.map((question, questionIndex) => ({ categoryId: 'test', question, questionIndex })),
  };
  const view = render(<GameScreen categories={categories} initialState={state} onBack={vi.fn()} onHome={vi.fn()}
    onStateChange={vi.fn()} mixMode="button" freshGame={!flipped} drawDelay={0} activeBackgroundId={null} totalPoints={0} />);
  return () => view.container.querySelector('[data-shuffle-phase]')?.getAttribute('data-shuffle-phase');
}

function advance(ms: number) { act(() => { vi.advanceTimersByTime(ms); }); }
function press() {
  const button = screen.getByRole('button', { name: 'Keverés váltás 3s' });
  fireEvent.pointerDown(button); fireEvent.pointerUp(button); fireEvent.click(button);
}

describe('Game controls', () => {
  beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); });
  afterEach(() => { cleanup(); localStorage.clear(); vi.useRealTimers(); });

  it('switches from shaking to button mixing after three seconds, not before', () => {
    const phase = setup();
    const button = screen.getByRole('button', { name: 'Keverés váltás 3s' });
    fireEvent.pointerDown(button); advance(2999); fireEvent.click(button);
    expect(phase()).toBe('idle');
    fireEvent.pointerDown(button); advance(3000); fireEvent.click(button);
    expect(phase()).toBe('idle');
    press();
    expect(phase()).toBe('lift');
  });

  it('increments favorites immediately on adding a new card and removes the new selection on a second press', () => {
    setup(true);
    const favorite = screen.getByRole('button', { name: 'Kedvencekhez adás' });
    expect(screen.getByTestId('favorite-count')).toHaveTextContent('0');
    fireEvent.click(favorite);
    expect(screen.getByTestId('favorite-count')).toHaveTextContent('1');
    fireEvent.click(favorite);
    expect(screen.getByTestId('favorite-count')).toHaveTextContent('0');
  });

  it('does not count an already saved favorite twice', () => {
    saveFavoriteEntries([{ categoryId: 'test', questionIndex: 0 }]);
    setup(true);
    fireEvent.click(screen.getByRole('button', { name: 'Kedvencekhez adás' }));
    expect(screen.getByTestId('favorite-count')).toHaveTextContent('1');
  });
});