import { useState, useCallback, useEffect } from 'react';
import HomeScreen from '@/components/HomeScreen';
import NewGameScreen from '@/components/NewGameScreen';
import GameScreen from '@/components/GameScreen';
import SettingsScreen from '@/components/SettingsScreen';
import BackgroundsScreen from '@/components/BackgroundsScreen';
import type { BackgroundItem, CardCategory, CardMenu, GameState, MixMode } from '@/types';
import {
  loadCategories,
  saveCategories,
  loadMenus,
  saveMenus,
  loadSettings,
  saveSettings,
  loadGameState,
  saveGameState,
  clearGameState,
  hasSavedGame,
  loadDrawDelay,
  saveDrawDelay,
  loadPoints,
  savePoints,
  loadOwnedBackgrounds,
  saveOwnedBackgrounds,
  loadActiveBackground,
  saveActiveBackground,
  loadBackgroundPrices,
  saveBackgroundPrices,
  loadFavoriteEntries,
  saveFavoriteEntries,
} from '@/storage';
import { buildQuestionPool, shuffleArray, getQuestionPoints, buildFavoritesCategory, FAVORITES_CATEGORY_ID } from '@/gameUtils';
import { getEmotionsMenu, EMOTIONS_MENU_ID } from '@/emotionData';
import type { GameType } from '@/types';

type Screen = 'home' | 'newGame' | 'game' | 'settings' | 'backgrounds';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [categories, setCategories] = useState<CardCategory[]>([]);
  const [menus, setMenus] = useState<CardMenu[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [mixMode, setMixMode] = useState<MixMode>('button');
  const [gameState, setGameState] = useState<GameState | null>(null);  const [savedAvailable, setSavedAvailable] = useState(false);
  const [freshGame, setFreshGame] = useState(false);
  const [drawDelay, setDrawDelay] = useState(0);
  const [points, setPoints] = useState(0);
  const [ownedBackgrounds, setOwnedBackgrounds] = useState<string[]>([]);
  const [activeBackground, setActiveBackground] = useState<string | null>(null);
  const [backgroundPrices, setBackgroundPrices] = useState<Record<string, number>>({});

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [screen]);

  useEffect(() => {
    setCategories(loadCategories());
    const loadedMenus = loadMenus();
    const hasEmotionsMenu = loadedMenus.some((m) => m.id === EMOTIONS_MENU_ID);
    setMenus(hasEmotionsMenu ? loadedMenus : [getEmotionsMenu(), ...loadedMenus]);
    const settings = loadSettings();
    setSelectedCategoryIds(settings.selectedCategoryIds);
    setMixMode(settings.mixMode);
    setSavedAvailable(hasSavedGame());
    setDrawDelay(loadDrawDelay());
    setPoints(loadPoints());
    setOwnedBackgrounds(loadOwnedBackgrounds());
    setActiveBackground(loadActiveBackground());
    setBackgroundPrices(loadBackgroundPrices());
  }, []);

  function handleStartNewGame(ids: string[], mode: MixMode) {
    setSelectedCategoryIds(ids);
    setMixMode(mode);
    saveSettings({ mixMode: mode, selectedCategoryIds: ids });

    const allCategories = ids.includes(FAVORITES_CATEGORY_ID)
      ? [...categories, buildFavoritesCategory()]
      : categories;
    const pool = buildQuestionPool(allCategories, ids);
    const order = shuffleArray(Array.from({ length: pool.length }, (_, i) => i));
    const gameType: GameType = pool.some((q) => q.gameType === 'emotions') ? 'emotions' : 'questions';

    const newState: GameState = {
      categoryIds: ids,
      cardOrder: order,
      currentCardIndex: 0,
      isFlipped: false,
      favorites: [],
      setAside: [],
      mixMode: mode,
      pointsEarned: 0,
      flippedGlobalIndexes: [],
      questions: pool,
      gameType,
    };
    setGameState(newState);
    saveGameState(newState);
    setFreshGame(true);
    setScreen('game');
  }

  function handleContinue() {
    const saved = loadGameState();
    if (!saved) return;
    setGameState({
      ...saved,
      pointsEarned: saved.pointsEarned ?? 0,
      flippedGlobalIndexes: saved.flippedGlobalIndexes ?? [],
      gameType: saved.gameType ?? 'questions',
    });
    setMixMode(saved.mixMode);
    setFreshGame(false);
    setScreen('game');
  }

  const handleGameStateChange = useCallback((state: GameState) => {
    setGameState((prev) => {
      if (prev && state.pointsEarned > prev.pointsEarned) {
        const gained = state.pointsEarned - prev.pointsEarned;
        setPoints((p) => {
          const next = p + gained;
          savePoints(next);
          return next;
        });
      }
      // persist newly hearted cards as favorites (category + question index)
      const favs = new Set(loadFavoriteEntries().map((f) => `${f.categoryId}#${f.questionIndex}`));
      for (const gi of state.favorites) {
        const q = state.questions[gi];
        if (q && q.categoryId !== FAVORITES_CATEGORY_ID) {
          favs.add(`${q.categoryId}#${q.questionIndex}`);
        }
      }
      saveFavoriteEntries(Array.from(favs).map((key) => {
        const [categoryId, questionIndex] = key.split('#');
        return { categoryId: categoryId as string, questionIndex: Number(questionIndex) };
      }));
      return state;
    });
    saveGameState(state);
    setSavedAvailable(true);
  }, []);

  function handleBackFromGame() {
    setScreen('newGame');
    setSavedAvailable(hasSavedGame());
  }

  function handleSaveDrawDelay(seconds: number) {
    setDrawDelay(seconds);
    saveDrawDelay(seconds);
  }

  function handleBuyBackground(item: BackgroundItem, priceOverride?: number) {
    const price = priceOverride ?? item.price;
    if (ownedBackgrounds.includes(item.id) || points < price) return;
    const nextPoints = points - price;
    setPoints(nextPoints);
    savePoints(nextPoints);
    const nextOwned = [...ownedBackgrounds, item.id];
    setOwnedBackgrounds(nextOwned);
    saveOwnedBackgrounds(nextOwned);
  }

  function handleSelectBackground(id: string | null) {
    setActiveBackground(id);
    saveActiveBackground(id);
  }

  function handleSaveBackgroundPrice(id: string, price: number) {
    setBackgroundPrices((prev) => {
      const next = { ...prev, [id]: price };
      saveBackgroundPrices(next);
      return next;
    });
  }

  function handleSaveCategories(updated: CardCategory[]) {
    setCategories(updated);
    saveCategories(updated);
  }

  function handleSaveMenus(updated: CardMenu[]) {
    setMenus(updated);
    saveMenus(updated);
  }

  function handleOpenMenu(menu: CardMenu) {
    setActiveMenuId(menu.id);
    setSelectedCategoryIds(menu.categoryIds);
    setScreen('newGame');
  }

  function handleResetData() {
    clearGameState();
    setGameState(null);
    setSavedAvailable(false);
    setScreen('home');
  }

  function handleExit() {
    if (gameState) {
      saveGameState(gameState);
      setSavedAvailable(true);
    }
    setScreen('home');
  }

  return (
    <div className={`app-screen w-full min-w-0 bg-slate-950 text-slate-100 ${screen === 'game' ? 'max-w-[520px]' : 'max-w-md'} mx-auto relative shadow-2xl`}>
      {screen === 'home' && (
        <HomeScreen
          onNewGame={() => setScreen('newGame')}
          onContinue={handleContinue}
          onSettings={() => setScreen('settings')}
          onExit={handleExit}
          hasSaved={savedAvailable}
          menus={menus}
          onMenu={handleOpenMenu}
          onBackgrounds={() => setScreen('backgrounds')}
        />
      )}

      {screen === 'newGame' && (
        <NewGameScreen
          categories={
            activeMenuId
              ? categories.filter((category) => category.menuId === activeMenuId)
              : [...categories, buildFavoritesCategory()]
          }
          initialSelected={selectedCategoryIds.filter((id) => !activeMenuId || categories.some((category) => category.id === id && category.menuId === activeMenuId))}
          initialMixMode={mixMode}
          onStart={handleStartNewGame}
          onBack={() => { setActiveMenuId(null); setScreen('home'); }}
          title={activeMenuId ? menus.find((menu) => menu.id === activeMenuId)?.name as string | undefined : undefined}
        />
      )}

      {screen === 'game' && gameState && (
        <GameScreen
          categories={categories}
          initialState={gameState}
          onBack={handleBackFromGame}
          onHome={handleExit}
          onStateChange={handleGameStateChange}
          mixMode={mixMode}
          freshGame={freshGame}
          drawDelay={drawDelay}
          activeBackgroundId={activeBackground}
          totalPoints={points}
        />
      )}

      {screen === 'backgrounds' && (
        <BackgroundsScreen
          points={points}
          ownedIds={ownedBackgrounds}
          activeId={activeBackground}
          onBuy={handleBuyBackground}
          onSelect={handleSelectBackground}
          onBack={() => setScreen('home')}
          prices={backgroundPrices}
        />
      )}

      {screen === 'settings' && (
        <SettingsScreen
          categories={categories}
          favorites={buildFavoritesCategory()}
          menus={menus}
          onSaveCategories={handleSaveCategories}
          onSaveMenus={handleSaveMenus}
          onBack={() => setScreen('home')}
          onResetData={handleResetData}
          drawDelay={drawDelay}
          onSaveDrawDelay={handleSaveDrawDelay}
          backgroundPrices={backgroundPrices}
          onSaveBackgroundPrice={handleSaveBackgroundPrice}
        />
      )}
    </div>
  );
}
