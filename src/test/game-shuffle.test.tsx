import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GameScreen from '../components/GameScreen';
import type { GameState } from '../types';

vi.mock('../sounds', () => ({ playCardFlip: vi.fn(), playShuffleSpin: vi.fn() }));

function setup() {
  const categories = [{ id: 'test', name: 'Teszt', color: '#f59e0b', questions: ['Első', 'Második'] }];
  const state: GameState = {
    categoryIds: ['test'], cardOrder: [0, 1], currentCardIndex: 0,
    isFlipped: false, favorites: [], setAside: [], mixMode: 'button', pointsEarned: 0,
    flippedGlobalIndexes: [], waitedGlobalIndexes: [], gameType: 'questions',
    questions: categories[0]!.questions.map((question, questionIndex) => ({ categoryId: 'test', question, questionIndex })),
  };
  let latest = state;
  const view = render(<GameScreen categories={categories} initialState={state} onBack={vi.fn()} onHome={vi.fn()}
    onStateChange={(next) => { latest = next; }} mixMode="button" freshGame drawDelay={0} activeBackgroundId={null} totalPoints={0} />);
  return { phase: () => view.container.querySelector('[data-shuffle-phase]')?.getAttribute('data-shuffle-phase'), state: () => latest };
}
function advance(ms: number) { act(() => { vi.advanceTimersByTime(ms); }); }
function shake() {
  const event = new Event('devicemotion');
  Object.defineProperty(event, 'accelerationIncludingGravity', { value: { x: 30, y: 0, z: 0 } });
  fireEvent(window, event);
}
function press() {
  const button = screen.getByRole('button', { name: 'Keverés', exact: true });
  fireEvent.pointerDown(button);
  fireEvent.pointerUp(button);
  fireEvent.click(button);
}

describe('Shuffle extension', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it('extends to four cycles, ignores extra inputs and keeps the table empty', () => {
    const game = setup();
    shake();
    expect(game.phase()).toBe('lift');
    press(); press(); press(); press();
    advance(1800);
    expect(game.phase()).toBe('wander');
    fireEvent.click(screen.getByRole('button', { name: /Pakli/ }));
    fireEvent.click(screen.getByTestId('game-card').querySelector('.card-inner')!);
    expect(game.state().isFlipped).toBe(false);
    expect(game.state().currentCardIndex).toBe(0);
    advance(21199);
    expect(game.phase()).toBe('wander');
    advance(1);
    expect(game.phase()).toBe('return');
    advance(1000);
    expect(game.phase()).toBe('idle');
    expect(screen.queryByTestId('game-card')).toBeNull();
    expect(screen.getByText('Koppints a')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Pakli/ }));
    expect(screen.getByTestId('game-card')).toBeInTheDocument();
  });

  it('accepts a new shake while airborne but ignores button and shake during landing', () => {
    const game = setup();
    shake(); advance(2000); shake();
    advance(8999);
    expect(game.phase()).toBe('wander');
    advance(1);
    expect(game.phase()).toBe('return');
    press(); shake();
    fireEvent.click(screen.getByRole('button', { name: /Pakli/ }));
    advance(1000);
    expect(game.phase()).toBe('idle');
    expect(screen.queryByTestId('game-card')).toBeNull();
    advance(201); // The existing motion debounce is 1200 ms.
    shake();
    expect(game.phase()).toBe('lift');
  });

  it('one button click adds only one cycle despite pointer-up and click events', () => {
    const game = setup();
    shake(); advance(2000); press();
    advance(9000);
    expect(game.phase()).toBe('return');
    advance(1000);
    expect(game.phase()).toBe('idle');
  });
});
