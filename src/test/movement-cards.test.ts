import { afterEach, describe, expect, it } from 'vitest';
import { MOVEMENT_CATEGORY } from '../movementData';
import { buildQuestionPool } from '../gameUtils';
import { loadCategories, saveCategories } from '../storage';

afterEach(() => localStorage.clear());

describe('Movement cards', () => {
  it('adds fifty distinct image-first cards to the game pool', () => {
    const pool = buildQuestionPool([MOVEMENT_CATEGORY], [MOVEMENT_CATEGORY.id]);
    expect(pool).toHaveLength(50);
    expect(new Set(pool.map((card) => card.imageUrl)).size).toBe(50);
    expect(pool.every((card) => card.gameType === 'emotions' && Boolean(card.imageUrl))).toBe(true);
  });

  it('adds movement to older saved decks without changing edited questions', () => {
    const edited = { id: 'custom', name: 'Saját', color: '#f59e0b', questions: ['Javított kérdés'] };
    saveCategories([edited]);
    expect(loadCategories()).toEqual([edited, MOVEMENT_CATEGORY]);
  });

  it('does not duplicate movement or overwrite its saved edits', () => {
    const edited = { ...MOVEMENT_CATEGORY, questions: ['Saját mozdulat'] };
    saveCategories([edited]);
    expect(loadCategories()).toEqual([edited]);
  });
});