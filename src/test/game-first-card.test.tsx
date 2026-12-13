import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GameScreen from '../components/GameScreen';
import type { GameState } from '../types';

vi.mock('../sounds', () => ({ playCardFlip: vi.fn(), playShuffleSpin: vi.fn() }));

const categories = [{ id: 'test', name: 'Teszt', color: '#f59e0b', questions: ['Első', 'Második'] }];

function setup(freshGame: boolean) {
  let latest: GameState = {
    categoryIds: ['test'], cardOrder: [0, 1], currentCardIndex: 0,
    isFlipped: false, favorites: [], setAside: [], mixMode: 'button', pointsEarned: 0,
    flippedGlobalIndexes: [], waitedGlobalIndexes: [], gameType: 'questions',
    questions: categories[0]!.questions.map((question, questionIndex) => ({ categoryId: 'test', question, questionIndex })),
  };
  render(<GameScreen categories={categories} initialState={latest} onBack={vi.fn()} onHome={vi.fn()}
    onStateChange={(state) => { latest = state; }} mixMode="button" freshGame={freshGame}
    drawDelay={0} activeBackgroundId={null} totalPoints={0} />);
  return () => latest;
}

function pile(name: string) {
  fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }));
  act(() => { vi.advanceTimersByTime(750); });
}

describe('First card return', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it('returns the first card without consuming it and deals the same card again', () => {
    const state = setup(false);
    pile('Kész');
    expect(screen.queryByTestId('game-card')).toBeNull();
    expect(screen.getByText('Koppints a')).toBeInTheDocument();
    expect(state().currentCardIndex).toBe(0);
    expect(state().setAside).toEqual([]);
    expect(screen.getByRole('button', { name: /2 Pakli/ })).toBeInTheDocument();
    pile('Pakli');
    expect(screen.getByTestId('game-card')).toBeInTheDocument();
    expect(state().cardOrder[state().currentCardIndex]).toBe(0);
    expect(state().isFlipped).toBe(false);
  });

  it('does not create a card when Kész is pressed on the empty starting table', () => {
    const state = setup(true);
    pile('Kész');
    expect(screen.queryByTestId('game-card')).toBeNull();
    expect(state().currentCardIndex).toBe(0);
    expect(screen.getByText('Koppints a')).toBeInTheDocument();
  });
});
