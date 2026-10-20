export type CategoryId = string;

export type GameType = 'questions' | 'emotions';

export interface CardCategory {
  id: CategoryId;
  name: string;
  color: string;
  questions: string[];
  /** 1-5 pont per question; missing = default 1 */
  questionPoints?: number[];
  menuId?: string;
  /** 'emotions' = image-first card game (photo on back, label on front) */
  gameType?: GameType;
  /** For emotions categories: image URL per question (parallel to questions) */
  images?: string[];
}

export interface CardMenu {
  id: string;
  name: string;
  color: string;
  categoryIds: CategoryId[];
}

export type MixMode = 'button' | 'manual';

export interface BackgroundItem {
  id: string;
  name: string;
  kind: 'photo' | 'cartoon';
  price: number;
  /** photo url or css gradient for cartoon styles */
  css: string;
}

export interface GameSettings {
  mixMode: MixMode;
  selectedCategoryIds: CategoryId[];
}

export interface PoolQuestion {
  categoryId: CategoryId;
  question: string;
  questionIndex: number;
  imageUrl?: string | undefined;
  gameType?: GameType | undefined;
}

export interface GameState {
  categoryIds: CategoryId[];
  cardOrder: number[];
  currentCardIndex: number;
  isFlipped: boolean;
  favorites: number[];
  setAside: number[];
  mixMode: MixMode;
  pointsEarned: number;
  flippedGlobalIndexes: number[];
  questions: PoolQuestion[];
  gameType: GameType;
  /** cards whose draw timer has fully elapsed in this game */
  waitedGlobalIndexes?: number[];
}
