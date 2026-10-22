import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GameScreen from '../components/GameScreen';
import type { GameState } from '../types';

vi.mock('../sounds', () => ({ playCardFlip: vi.fn(), playShuffleSpin: vi.fn() }));

const categories = [{ id: 'emlekek', name: 'Emlékek', color: '#f59e0b', questions: ['Első', 'Második', 'Új', 'Negyedik'] }];

function setup() {
  let latest: GameState = {
    categoryIds: ['emlekek'], cardOrder: [0, 1, 2, 3], currentCardIndex: 2,
    isFlipped: false, favorites: [], setAside: [1], mixMode: 'button', pointsEarned: 1,
    flippedGlobalIndexes: [0, 1], waitedGlobalIndexes: [0, 1], gameType: 'questions',
    questions: categories[0].questions.map((question, questionIndex) => ({ categoryId: 'emlekek', question, questionIndex })),
  };
  const { container } = render(<GameScreen categories={categories} initialState={latest}
    onBack={vi.fn()} onHome={vi.fn()} onStateChange={(state) => { latest = state; }}
    mixMode="button" freshGame={false} drawDelay={2} activeBackgroundId={null} totalPoints={0} />);
  return {
    state: () => latest,
    flip: () => {
      const card = container.querySelector('.card-inner');
      if (!card) throw new Error('Card missing');
      fireEvent.click(card);
    },
  };
}

function clickPile(name: string) {
  fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }));
  act(() => { vi.advanceTimersByTime(750); });
}

describe('Mixed done/discarded pile recall', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it('removes recalled discarded cards from the discarded pile', () => {
    const game = setup();
    clickPile('Kész');
    expect(game.state().currentCardIndex).toBe(1);
    expect(game.state().setAside).toEqual([]);
    clickPile('Kész');
    expect(game.state().currentCardIndex).toBe(0);
    expect(game.state().setAside).toEqual([]);
  });

  it('skips waiting only for cards already waited for, and locks each new card until its timer ends', () => {
    const game = setup();
    clickPile('Kész');
    clickPile('Kész');
    clickPile('Pakli');
    expect(game.state().currentCardIndex).toBe(1);
    clickPile('Pakli');
    expect(game.state().currentCardIndex).toBe(2);
    clickPile('Pakli');
    expect(game.state().currentCardIndex).toBe(2);
    game.flip();
    clickPile('Pakli');
    expect(game.state().currentCardIndex).toBe(2);
    act(() => { vi.advanceTimersByTime(1000); });
    act(() => { vi.advanceTimersByTime(1000); });
    expect(game.state().waitedGlobalIndexes).toEqual([0, 1, 2]);
    clickPile('Pakli');
    expect(game.state().currentCardIndex).toBe(3);
  });

  it.each(['Kész', 'Dobott'])('cannot bypass waiting by stopping the timer before sending a card to %s', (pile) => {
    const game = setup();
    game.flip();
    game.flip();
    clickPile(pile);
    expect(game.state().currentCardIndex).toBe(2);
    expect(game.state().waitedGlobalIndexes).toEqual([0, 1]);
    game.flip();
    clickPile(pile);
    expect(game.state().currentCardIndex).toBe(2);
  });
});