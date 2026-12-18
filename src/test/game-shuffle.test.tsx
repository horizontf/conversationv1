import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GameScreen from '../components/GameScreen';
import type { CardCategory, GameState } from '../types';
import { randomShuffleLayer } from '../hooks/use-shuffle';

vi.mock('../sounds', () => ({ playCardFlip: vi.fn(), playShuffleSpin: vi.fn() }));

function setup(categories: CardCategory[] = [{ id: 'test', name: 'Teszt', color: '#f59e0b', questions: ['Első', 'Második'] }]) {
  const state: GameState = {
    categoryIds: categories.slice(0, 2).map((category) => category.id), cardOrder: [0, 1], currentCardIndex: 0,
    isFlipped: false, favorites: [], setAside: [], mixMode: 'button', pointsEarned: 0,
    flippedGlobalIndexes: [], waitedGlobalIndexes: [], gameType: 'questions',
    questions: categories.slice(0, 2).flatMap((category) => category.questions.map((question, questionIndex) => ({ categoryId: category.id, question, questionIndex, imageUrl: category.images?.[questionIndex] }))),
  };
  let latest = state;
  const view = render(<GameScreen categories={categories} initialState={state} onBack={vi.fn()} onHome={vi.fn()}
    onStateChange={(next) => { latest = next; }} mixMode="button" freshGame drawDelay={0} activeBackgroundId={null} totalPoints={0} />);
  return { view, phase: () => view.container.querySelector('[data-shuffle-phase]')?.getAttribute('data-shuffle-phase'), state: () => latest };
}
function advance(ms: number) { act(() => { vi.advanceTimersByTime(ms); }); }
function shake() {
  const event = new Event('devicemotion');
  Object.defineProperty(event, 'accelerationIncludingGravity', { value: { x: 30, y: 0, z: 0 } });
  fireEvent(window, event);
}
function press() {
  const button = screen.getByRole('button', { name: 'Keverés váltás 3s' });
  fireEvent.pointerDown(button);
  fireEvent.pointerUp(button);
  fireEvent.click(button);
}

describe('Shuffle extension', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });

  it('keeps randomly selected backs through extensions and subsequent shuffles', () => {
    setup([
      { id: 'text', name: 'Szöveg', color: '#f59e0b', questions: ['Első'] },
      { id: 'photo', name: 'Kép', color: '#f43f5e', gameType: 'emotions', questions: ['Második'], images: ['/photo.jpg'] },
      { id: 'excluded', name: 'Nem kijelölt', color: '#fff', questions: ['Nem'] },
    ]);
    const random = vi.spyOn(Math, 'random');
    random.mockReturnValueOnce(0).mockReturnValueOnce(0).mockReturnValueOnce(0.5)
      .mockReturnValue(0.9);
    shake();
    const backs = () => screen.getAllByTestId('shuffle-back').map((element) => ({
      category: element.getAttribute('data-category-id'), image: element.querySelector('img')?.getAttribute('src'),
      border: (element.querySelector('div') as HTMLElement).style.border,
    }));
    const initial = backs();
    expect(initial).toHaveLength(5);
    expect(new Set(initial.map((back) => back.category))).toEqual(new Set(['text', 'photo']));
    expect(initial.filter((back) => back.category === 'photo').every((back) => back.image === '/photo.jpg')).toBe(true);
    random.mockReturnValue(0);
    press(); advance(2000); press();
    expect(backs()).toEqual(initial);
    advance(16000);
    expect(screen.queryByTestId('shuffle-back')).toBeNull();
    shake();
    expect(backs()).toEqual(initial);
  });

  it('bounds random layers by the actual number of animated cards', () => {
    const random = vi.spyOn(Math, 'random');
    for (const count of [2, 5, 7]) {
      random.mockReturnValue(0);
      expect(randomShuffleLayer(count)).toBe(1);
      random.mockReturnValue(0.9999);
      expect(randomShuffleLayer(count)).toBe(count);
    }
  });

  it('moves in distinct directions and changes layers only at continuous turning points', () => {
    const legs: { card: HTMLElement; frames: Keyframe[]; onfinish: (() => void) | null; cancel: ReturnType<typeof vi.fn> }[] = [];
    const original = HTMLElement.prototype.animate;
    HTMLElement.prototype.animate = function (frames) {
      const animation = { card: this, frames: frames as Keyframe[], onfinish: null, cancel: vi.fn() };
      legs.push(animation);
      return animation as unknown as Animation;
    };
    try {
      setup(); shake(); advance(1800);
      expect(legs).toHaveLength(5);
      const endpoints = legs.map((entry) => String(entry.frames[1]?.['transform']));
      expect(new Set(endpoints).size).toBe(5);
      const coordinates = endpoints.map((transform) => {
        const match = /translate\(([-\d.]+)%, ([-\d.]+)%\)/.exec(transform)!;
        return [Number(match[1]), Number(match[2])];
      });
      expect(coordinates.some(([x]) => x! > 0)).toBe(true);
      expect(coordinates.some(([x]) => x! < 0)).toBe(true);
      expect(coordinates.some(([, y]) => y! > 0)).toBe(true);
      expect(coordinates.some(([, y]) => y! < 0)).toBe(true);
      const leg = legs[0]!;
      const initialLayer = leg.card.style.zIndex;
      vi.spyOn(Math, 'random').mockReturnValue(initialLayer === '5' ? 0 : 0.999);
      expect(leg.card.style.zIndex).toBe(initialLayer);
      act(() => { leg.onfinish?.(); });
      expect(leg.card.style.zIndex).not.toBe(initialLayer);
      expect(Number(leg.card.style.zIndex)).toBeGreaterThanOrEqual(1);
      expect(Number(leg.card.style.zIndex)).toBeLessThanOrEqual(5);
      const returnLeg = legs[5]!;
      expect(returnLeg.frames[0]).toEqual(leg.frames[1]);
      expect(returnLeg.frames[1]?.['transform']).toBe('translate(0%, 0%) scale(0.8)');
      const layer = leg.card.style.zIndex;
      act(() => { returnLeg.onfinish?.(); });
      expect(leg.card.style.zIndex).toBe(layer);
      expect(legs[6]?.frames[0]).toEqual(returnLeg.frames[1]);
      expect(legs.every((entry) => entry.frames.every((frame) => /^translate\(.+%, .+%\) scale\(0\.8\)$/.test(String(frame['transform']))))).toBe(true);
    } finally {
      HTMLElement.prototype.animate = original;
    }
  });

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
