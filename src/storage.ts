import type { CardCategory, CardMenu, GameState } from './types';
import { DEFAULT_CATEGORIES } from './defaultData';
import { MOVEMENT_CATEGORY } from './movementData';

const CATEGORIES_KEY = 'beszelgetokartyak.categories';
const MENUS_KEY = 'beszelgetokartyak.menus';
const SETTINGS_KEY = 'beszelgetokartyak.settings';
const GAME_STATE_KEY = 'beszelgetokartyak.gameState';
const DRAW_DELAY_KEY = 'beszelgetokartyak.drawDelay';
const POINTS_KEY = 'beszelgetokartyak.points';
const OWNED_BACKGROUNDS_KEY = 'beszelgetokartyak.ownedBackgrounds';
const ACTIVE_BACKGROUND_KEY = 'beszelgetokartyak.activeBackground';
const FEEDBACK_KEY = 'beszelgetokartyak.feedback';

export interface FeedbackSettings {
  vibrations: boolean;
  pageSounds: boolean;
}

export function loadFeedbackSettings(): FeedbackSettings {
  try {
    const raw = localStorage.getItem(FEEDBACK_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    return { vibrations: saved?.vibrations !== false, pageSounds: saved?.pageSounds !== false };
  } catch {
    return { vibrations: true, pageSounds: true };
  }
}

export function saveFeedbackSettings(settings: FeedbackSettings): void {
  localStorage.setItem(FEEDBACK_KEY, JSON.stringify(settings));
}

export function loadCategories(): CardCategory[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CardCategory[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.some((category) => category.id === MOVEMENT_CATEGORY.id)
          ? parsed
          : [...parsed, MOVEMENT_CATEGORY];
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_CATEGORIES;
}

export function saveCategories(categories: CardCategory[]): void {
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
}

export function loadMenus(): CardMenu[] {
  try {
    const raw = localStorage.getItem(MENUS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CardMenu[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveMenus(menus: CardMenu[]): void {
  localStorage.setItem(MENUS_KEY, JSON.stringify(menus));
}

export function loadSettings(): { mixMode: 'button' | 'manual'; selectedCategoryIds: string[] } {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { mixMode: 'button', selectedCategoryIds: DEFAULT_CATEGORIES.map((c) => c.id) };
}

export function saveSettings(settings: { mixMode: 'button' | 'manual'; selectedCategoryIds: string[] }): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(GAME_STATE_KEY);
    if (raw) return JSON.parse(raw) as GameState;
  } catch {
    // ignore
  }
  return null;
}

export function saveGameState(state: GameState): void {
  localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state));
}

export function loadDrawDelay(): number {
  try {
    const raw = localStorage.getItem(DRAW_DELAY_KEY);
    const value = raw !== null ? Number(JSON.parse(raw)) : 0;
    if (Number.isFinite(value)) return Math.min(90, Math.max(0, Math.round(value)));
  } catch {
    // ignore
  }
  return 0;
}

export function saveDrawDelay(seconds: number): void {
  localStorage.setItem(DRAW_DELAY_KEY, JSON.stringify(seconds));
}

export function clearGameState(): void {
  localStorage.removeItem(GAME_STATE_KEY);
}

export function loadPoints(): number {
  try {
    const raw = localStorage.getItem(POINTS_KEY);
    const value = raw !== null ? Number(JSON.parse(raw)) : 0;
    if (Number.isFinite(value) && value >= 0) return Math.round(value);
  } catch {
    // ignore
  }
  return 0;
}

export function savePoints(points: number): void {
  localStorage.setItem(POINTS_KEY, JSON.stringify(Math.max(0, Math.round(points))));
}

export function loadOwnedBackgrounds(): string[] {
  try {
    const raw = localStorage.getItem(OWNED_BACKGROUNDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveOwnedBackgrounds(ids: string[]): void {
  localStorage.setItem(OWNED_BACKGROUNDS_KEY, JSON.stringify(ids));
}

const REVEALED_BACKGROUNDS_KEY = 'beszelgetokartyak.revealedBackgrounds';

export function loadRevealedBackgrounds(): string[] {
  try {
    const raw = localStorage.getItem(REVEALED_BACKGROUNDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveRevealedBackgrounds(ids: string[]): void {
  localStorage.setItem(REVEALED_BACKGROUNDS_KEY, JSON.stringify(ids));
}

export function loadActiveBackground(): string | null {
  try {
    const raw = localStorage.getItem(ACTIVE_BACKGROUND_KEY);
    return raw ? (JSON.parse(raw) as string) : null;
  } catch {
    // ignore
  }
  return null;
}

export function saveActiveBackground(id: string | null): void {
  localStorage.setItem(ACTIVE_BACKGROUND_KEY, JSON.stringify(id));
}

const BACKGROUND_PRICES_KEY = 'beszelgetokartyak.backgroundPrices';
const FAVORITES_KEY = 'beszelgetokartyak.favoriteEntries';

export interface FavoriteEntry {
  categoryId: string;
  questionIndex: number;
}

export function loadFavoriteEntries(): FavoriteEntry[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (x): x is FavoriteEntry => x && typeof x === 'object' && typeof x.categoryId === 'string' && typeof x.questionIndex === 'number'
        );
      }
    }
  } catch {
    // ignore
  }
  return [];
}

export function saveFavoriteEntries(entries: FavoriteEntry[]): void {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(entries));
}

export function loadBackgroundPrices(): Record<string, number> {
  try {
    const raw = localStorage.getItem(BACKGROUND_PRICES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return Object.fromEntries(
          Object.entries(parsed).filter(([, v]) => typeof v === 'number')
        ) as Record<string, number>;
      }
    }
  } catch {
    // ignore
  }
  return {};
}

export function saveBackgroundPrices(prices: Record<string, number>): void {
  localStorage.setItem(BACKGROUND_PRICES_KEY, JSON.stringify(prices));
}

export function hasSavedGame(): boolean {
  return loadGameState() !== null;
}
