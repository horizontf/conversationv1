import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GameScreen from '../components/GameScreen';
import { playCardFlip } from '../sounds';
import type { GameState } from '../types';

vi.mock('../sounds', () => ({ playCardFlip: vi.fn(), playShuffleSpin: vi.fn() }));

function setup(index = 0, flipped = true, fresh = false) {
  const categories = [{ id: 'test', name: 'Teszt', color: '#f59e0b', questions: ['Első', 'Második'] }];
  let latest: GameState = {
    categoryIds: ['test'], cardOrder: [0, 1], currentCardIndex: index,
    isFlipped: flipped, favorites: [], setAside: [], mixMode: 'button', pointsEarned: 0,
    flippedGlobalIndexes: flipped ? [0, 1] : [], waitedGlobalIndexes: [], gameType: 'questions',
    questions: categories[0]!.questions.map((question, questionIndex) => ({ categoryId: 'test', question, questionIndex })),
  };
  render(<GameScreen categories={categories} initialState={latest} onBack={vi.fn()} onHome={vi.fn()}
    onStateChange={(state) => { latest = state; }} mixMode="button" freshGame={fresh}
    drawDelay={0} activeBackgroundId={null} totalPoints={0} />);
  return () => latest;
}

function swipe(dx: number, dy: number, duration = 50) {
  const inner = screen.getByTestId('game-card').querySelector('.card-inner')!;
  fireEvent.touchStart(inner, { touches: [{ clientX: 100, clientY: 100 }] });
  act(() => { vi.advanceTimersByTime(duration); });
  fireEvent.touchEnd(inner, { changedTouches: [{ clientX: 100 + dx, clientY: 100 + dy }] });
  fireEvent.click(inner); // Mobile browsers may send a click after touchend.
  act(() => { vi.advanceTimersByTime(750); });
}

describe('Requested card gestures and feedback', () => {
  beforeEach(() => { localStorage.clear(); vi.useFakeTimers(); vi.clearAllMocks(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it('discards upwards and gives one page feedback signal', () => {
    const state = setup();
    swipe(0, -100);
    expect(state().setAside).toEqual([0]);
    expect(state().currentCardIndex).toBe(1);
    expect(state().isFlipped).toBe(false);
    expect(playCardFlip).toHaveBeenCalledTimes(1);
  });

  it.each([[-100, 0], [0, 100]])('does not discard or turn on an unsupported swipe (%i, %i)', (dx, dy) => {
    const state = setup();
    swipe(dx, dy);
    expect(state().setAside).toEqual([]);
    expect(state().currentCardIndex).toBe(0);
    expect(state().isFlipped).toBe(true);
    expect(playCardFlip).not.toHaveBeenCalled();
  });

  it('right swipe recalls the previous completed card like the Kész button', () => {
    const state = setup(1);
    swipe(100, 0);
    expect(state().currentCardIndex).toBe(0);
    expect(state().isFlipped).toBe(true);
    expect(state().setAside).toEqual([]);
  });

  it('right swipe returns the first card and shows the deck prompt like Kész', () => {
    const state = setup();
    swipe(100, 0);
    expect(state().currentCardIndex).toBe(0);
    expect(screen.queryByTestId('game-card')).toBeNull();
    expect(screen.getByText('Koppints a')).toBeInTheDocument();
  });

  it('allows immediate flipping while the unturned card is shaking', () => {
    const state = setup(0, false);
    fireEvent.click(screen.getByRole('button', { name: /Pakli/ }));
    const inner = screen.getByTestId('game-card').querySelector('.card-inner')!;
    expect(inner).toHaveClass('shake-anim');
    fireEvent.click(inner);
    expect(state().isFlipped).toBe(true);
    expect(inner).toHaveClass('flipped');
    expect(inner).not.toHaveClass('shake-anim');
  });

  it('gives page feedback when dealing the first card', () => {
    setup(0, false, true);
    fireEvent.click(screen.getByRole('button', { name: /Pakli/ }));
    expect(playCardFlip).toHaveBeenCalledTimes(1);
  });

  it('keeps a slow upward scroll inside a long card instead of discarding or flipping it', () => {
    const state = setup();
    const inner = screen.getByTestId('game-card').querySelector('.card-inner')!;
    vi.spyOn(inner, 'getBoundingClientRect').mockReturnValue({ left: 0, right: 400, top: 0, bottom: 600 } as DOMRect);
    const text = screen.getByText('Első');
    Object.defineProperties(text, { scrollHeight: { value: 1000 }, clientHeight: { value: 200 } });
    swipe(0, -100, 1000);
    expect(state().currentCardIndex).toBe(0);
    expect(state().setAside).toEqual([]);
    expect(state().isFlipped).toBe(true);
  });
});