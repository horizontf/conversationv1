import type { CardCategory, GameType, GameState, PoolQuestion } from './types';
import { DEFAULT_CATEGORIES } from './defaultData';
import { EMOTION_CATEGORIES } from './emotionData';
import { loadCategories, loadFavoriteEntries, type FavoriteEntry } from './storage';

export const FAVORITES_CATEGORY_ID = '__favorites__';

/** Count distinct saved and newly selected cards without waiting for persistence. */
export function getFavoriteCount(saved: FavoriteEntry[], state: GameState): number {
  const keys = new Set(saved.map((entry) => `${entry.categoryId}#${entry.questionIndex}`));
  for (const index of state.favorites) {
    const question = state.questions[index];
    if (question && question.categoryId !== FAVORITES_CATEGORY_ID) {
      keys.add(`${question.categoryId}#${question.questionIndex}`);
    }
  }
  return keys.size;
}

export function shuffleArray(array: number[]): number[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i] as number;
    arr[i] = arr[j] as number;
    arr[j] = tmp;
  }
  return arr;
}

export function buildQuestionPool(
  categories: CardCategory[],
  selectedCategoryIds: string[]
): PoolQuestion[] {
  const pool: PoolQuestion[] = [];
  for (const cat of categories) {
    if (!selectedCategoryIds.includes(cat.id)) continue;
    cat.questions.forEach((q, idx) => {
      pool.push({
        categoryId: cat.id,
        question: q,
        questionIndex: idx,
        imageUrl: cat.images?.[idx] as unknown as string | undefined,
        gameType: cat.gameType as GameType | undefined,
      });
    });
  }
  return pool;
}

export function getCategoryById(categories: CardCategory[], id: string): CardCategory | undefined {
  return categories.find((c) => c.id === id);
}

/** A virtual category holding the questions the player hearted during games. */
export function buildFavoritesCategory(): CardCategory {
  const favs: FavoriteEntry[] = loadFavoriteEntries();
  const questions: string[] = [];
  const questionPoints: number[] = [];
  for (const f of favs) {
    // look the question up from every known category source
    const all = [...DEFAULT_CATEGORIES, ...EMOTION_CATEGORIES, ...loadCategories()];
    const cat = all.find((c) => c.id === f.categoryId);
    const q = cat?.questions[f.questionIndex];
    if (q !== undefined) {
      questions.push(q);
      questionPoints.push(getQuestionPoints(cat as CardCategory, f.questionIndex));
    }
  }
  return { id: FAVORITES_CATEGORY_ID, name: 'Kedvencek', color: '#fb7185', questions, questionPoints };
}

export function darkenColor(hex: string, factor: number = 0.5): string {
  const m = hex.match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);
  if (!m) return hex;
  const r = Math.round(parseInt(m[1]!, 16) * factor);
  const g = Math.round(parseInt(m[2]!, 16) * factor);
  const b = Math.round(parseInt(m[3]!, 16) * factor);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export function getCategoryPoints(cat: CardCategory): number {
  return cat.questions.reduce((sum, _, idx) => sum + getQuestionPoints(cat, idx), 0);
}

export function getQuestionPoints(cat: CardCategory, questionIndex: number): number {
  const points = cat.questionPoints?.[questionIndex];
  return Number.isFinite(points) && points! >= 1 ? Math.min(5, Math.round(points!)) : 1;
}
