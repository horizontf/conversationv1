import { useState, useEffect, useLayoutEffect, useCallback, useRef, type CSSProperties } from 'react';
import {
  ArrowLeft,
  Hand,
  Home,
  Hourglass,
  Layers,
} from 'lucide-react';
import ShellFanIcon from './ShellFanIcon';
import type { CardCategory, GameState } from '../types';
import { shuffleArray, getCategoryById, darkenColor, getQuestionPoints, getFavoriteCount } from '../gameUtils';
import { loadFavoriteEntries } from '../storage';
import { BACKGROUNDS } from '../backgrounds';
import { playCardFlip, playShuffleSpin } from '../sounds';
import { useShuffle, useShuffleLayers } from '../hooks/use-shuffle';

export const FAVORITES_CATEGORY_ID = '__favorites__';
export const FAVORITES_CATEGORY_NAME = 'Kedvencek';
export const FAVORITES_CATEGORY_COLOR = '#fb7185';

interface GameScreenProps {
  categories: CardCategory[];
  initialState: GameState;
  onBack: () => void;
  onHome: () => void;
  onStateChange: (state: GameState) => void;
  mixMode: 'button' | 'manual';
  freshGame: boolean;
  drawDelay: number;
  activeBackgroundId: string | null;
  totalPoints: number;
}

interface ShuffleBack {
  categoryId: string;
  color: string;
  imageUrl?: string | undefined;
  vars: CSSProperties;
}

export default function GameScreen({
  categories,
  initialState,
  onBack,
  onHome,
  onStateChange,
  freshGame,
  drawDelay,
  activeBackgroundId,
  totalPoints,
}: GameScreenProps) {
  const [state, setState] = useState<GameState>(initialState);
  const shuffleAreaRef = useRef<HTMLDivElement | null>(null);
  const [tableEmpty, setTableEmpty] = useState(freshGame);
  const shuffle = useShuffle(() => {
    shuffleAreaRef.current?.querySelectorAll<HTMLElement>('.shuffle-wander-anim').forEach((el) => {
      el.style.setProperty('--shuffle-return-transform', getComputedStyle(el).transform);
    });
  }, () => setTableEmpty(true));
  const shuffleAnim = shuffle.phase !== 'idle';
  useShuffleLayers(shuffleAreaRef, shuffle.phase);
  const [hasFlipped, setHasFlipped] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(drawDelay);
  const [timerRunning, setTimerRunning] = useState(false);
  const [shakeAnim, setShakeAnim] = useState(false);
  const [sweepAnim, setSweepAnim] = useState<'left' | 'right' | 'up' | 'downLeft' | 'downRight' | null>(null);
  const [dealAnim, setDealAnim] = useState<'left' | 'right' | null>(null);
  const [shuffleBacks, setShuffleBacks] = useState<ShuffleBack[]>([]);
  const shuffleBacksRef = useRef<ShuffleBack[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;
  const categoriesRef = useRef(categories);
  categoriesRef.current = categories;
  const [shakeHint, setShakeHint] = useState(false);
  const [zeroShake, setZeroShake] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number; time: number; guarded: boolean } | null>(null);
  const suppressTouchClickRef = useRef(false);
  const [savedFavorites] = useState(() => loadFavoriteEntries());
  const favoriteCount = getFavoriteCount(savedFavorites, state);
  const questionBoxRef = useRef<HTMLDivElement | null>(null);
  const cardWrapRef = useRef<HTMLDivElement | null>(null);

  const totalCards = state.cardOrder.length;
  const deckEmpty = state.currentCardIndex >= totalCards;
  const drawLocked = timerRunning && secondsLeft > 0;

  const canShuffle = freshGame && !hasFlipped;
  const canShuffleRef = useRef(canShuffle);
  canShuffleRef.current = canShuffle;

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [timerRunning, secondsLeft]);

  // Mark the current card as "waited" once its timer completes (only once per game).
  useEffect(() => {
    if (!timerRunning || secondsLeft > 0) return;
    setTimerRunning(false);
    setState((prev) => {
      const gi = prev.cardOrder[prev.currentCardIndex] as number;
      const waited = prev.waitedGlobalIndexes ?? [];
      if (gi === undefined || waited.includes(gi)) return prev;
      return { ...prev, waitedGlobalIndexes: [...waited, gi] };
    });
  }, [timerRunning, secondsLeft]);

  useEffect(() => {
    onStateChange(state);
  }, [state, onStateChange]);

  const currentQuestion = deckEmpty ? undefined : state.questions[state.cardOrder[state.currentCardIndex] as number];
  const isEmotionsCard = currentQuestion?.gameType === 'emotions'
    || (currentQuestion?.gameType === undefined
      && categories.find((category) => category.id === currentQuestion?.categoryId)?.gameType === 'emotions');
  const currentCardGlobalIndexEarly = deckEmpty ? -1 : (state.cardOrder[state.currentCardIndex] as number);
  const currentCategory = currentQuestion
    ? (state.favorites.includes(currentCardGlobalIndexEarly)
      ? { id: FAVORITES_CATEGORY_ID, name: FAVORITES_CATEGORY_NAME, color: FAVORITES_CATEGORY_COLOR, questions: [] }
      : getCategoryById(categories, currentQuestion.categoryId))
    : undefined;

  const cardNumber = Math.min(state.currentCardIndex + 1, totalCards);

  // Warm the cache for the next picture cards so the new card never shows the previous picture while it loads.
  useEffect(() => {
    for (let k = 1; k <= 3; k++) {
      const gi = state.cardOrder[state.currentCardIndex + k];
      const url = gi === undefined ? undefined : state.questions[gi]?.imageUrl;
      if (url) {
        const preload = new window.Image();
        preload.src = url;
      }
    }
  }, [state.currentCardIndex, state.cardOrder, state.questions]);

  // Keep the page scroll position when the card changes.
  const scrollYRef = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      scrollYRef.current = window.scrollY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useLayoutEffect(() => {
    if (Math.abs(window.scrollY - scrollYRef.current) > 1) {
      window.scrollTo({ top: scrollYRef.current, left: 0, behavior: 'instant' });
    }
  }, [state.currentCardIndex, state.isFlipped]);

  const triggerZeroShake = useCallback(() => {
    setZeroShake(true);
    setTimeout(() => setZeroShake(false), 600);
  }, []);

  const shakeCard = useCallback(() => {
    setShakeAnim(true);
    setTimeout(() => setShakeAnim(false), 400);
  }, []);

  const runSweep = useCallback((direction: 'left' | 'up' | 'downLeft' | 'downRight', action: () => void, dealFrom: 'left' | 'right' | null = direction === 'left' ? 'left' : null) => {
    if (drawLocked || sweepAnim) return;
    playCardFlip();
    setSweepAnim(direction);
    setTimeout(() => {
      action();
      setSweepAnim(null);
      if (dealFrom) {
        setDealAnim(dealFrom);
        setTimeout(() => setDealAnim(null), 370);
      }
    }, 360);
  }, [drawLocked, sweepAnim]);

  // Completed cards leave the discarded pile when replayed.
  const advanceRecordingDiscard = useCallback(() => {
    setState((prev) => {
      if (prev.currentCardIndex >= totalCards) return prev;
      const cardGlobalIndex = prev.cardOrder[prev.currentCardIndex] as number;
      return {
        ...prev,
        setAside: prev.setAside.filter((index) => index !== cardGlobalIndex),
        currentCardIndex: prev.currentCardIndex + 1,
        isFlipped: false,
      };
    });
    setTimerRunning(false);
  }, [totalCards]);

  // Fresh game starts with an empty table; first card is dealt from the deck.
  const revealFirstCard = useCallback(() => {
    playCardFlip();
    setTableEmpty(false);
    setDealAnim('right');
    setTimeout(() => setDealAnim(null), 320);
  }, []);

  const drawFromDeck = useCallback(() => {
    if (shuffle.isActive()) return;
    if (sweepAnim) return;
    if (deckEmpty) {
      triggerZeroShake();
      return;
    }
    if (tableEmpty) {
      revealFirstCard();
      return;
    }
    const currentGi = state.cardOrder[state.currentCardIndex] as number;
    const notFlippedYet = !state.flippedGlobalIndexes.includes(currentGi);
    const notWaitedYet = drawDelay > 0 && !(state.waitedGlobalIndexes ?? []).includes(currentGi);
    if (drawLocked || notFlippedYet || notWaitedYet) {
      shakeCard();
      return;
    }
    runSweep('downLeft', advanceRecordingDiscard, 'right');
  }, [deckEmpty, drawLocked, sweepAnim, runSweep, advanceRecordingDiscard, triggerZeroShake, state, drawDelay, tableEmpty, revealFirstCard]);

  const goPrevAnimated = useCallback(() => {
    if (shuffle.isActive()) return;
    if (drawLocked || sweepAnim) return;
    if (tableEmpty) return;
    if (state.currentCardIndex === 0) {
      runSweep('downRight', () => {
        setTableEmpty(true);
        setState((prev) => ({ ...prev, isFlipped: false }));
        setTimerRunning(false);
      }, null);
      return;
    }
    const targetIdx = state.cardOrder[state.currentCardIndex - 1] as number;
    if (!state.flippedGlobalIndexes.includes(targetIdx)) return;
    if (drawDelay > 0 && !(state.waitedGlobalIndexes ?? []).includes(targetIdx)) return;
    runSweep('downRight', () => {
      setState((prev) => ({
        ...prev,
        setAside: prev.setAside.filter((index) => index !== targetIdx),
        currentCardIndex: Math.max(prev.currentCardIndex - 1, 0),
        isFlipped: true,
      }));
      setTimerRunning(false);
    }, 'left');
  }, [drawLocked, sweepAnim, runSweep, state, drawDelay, tableEmpty]);

  const doShuffle = useCallback(() => {
    if (!canShuffleRef.current) return;
    const extending = shuffle.isActive();
    if (!shuffle.request()) return;
    playShuffleSpin(3);
    if (extending) return;
    if (shuffleBacksRef.current.length === 0) {
      const questions = stateRef.current.questions;
      const catIds = Array.from(new Set(questions.map((q) => q.categoryId)));
      shuffleBacksRef.current = Array.from({ length: 5 }, (_, index) => {
        const id = catIds[Math.floor(Math.random() * catIds.length)] ?? '';
        const category = categoriesRef.current.find((cat) => cat.id === id);
        const candidates = questions.filter((q) => q.categoryId === id);
        const question = candidates[Math.floor(Math.random() * candidates.length)];
        return {
          categoryId: id,
          color: darkenColor(category?.color ?? '#f59e0b', 0.5),
          imageUrl: question?.imageUrl,
          vars: { '--shuffle-x': (index % 2 ? -1 : 1) * (70 + Math.random() * 55), zIndex: index + 1 } as CSSProperties,
        };
      });
      setShuffleBacks(shuffleBacksRef.current);
    }
    setTableEmpty(true);
    setState((prev) => ({
      ...prev,
      cardOrder: shuffleArray(Array.from({ length: prev.questions.length }, (_, i) => i)),
      currentCardIndex: 0,
      isFlipped: false,
    }));
    setTimerRunning(false);
  }, [shuffle.request]);

  const [shuffleMode, setShuffleMode] = useState<'button' | 'shake'>('shake');
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdProgressRef = useRef(false);

  const handleShufflePressStart = useCallback(() => {
    if (!canShuffle) return;
    holdProgressRef.current = false;
    holdTimerRef.current = setTimeout(() => {
      holdProgressRef.current = true;
      setShuffleMode((m) => (m === 'button' ? 'shake' : 'button'));
    }, 3000);
  }, [canShuffle]);

  const handleShufflePressEnd = useCallback(() => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    if (holdProgressRef.current) return;
    if (!canShuffle) return;
    if (shuffleMode === 'button' || shuffle.isActive()) {
      doShuffle();
    } else {
      setShakeHint(true);
      setTimeout(() => setShakeHint(false), 1500);
    }
  }, [canShuffle, shuffleMode, doShuffle]);

  useEffect(() => {
    if (shuffleMode !== 'shake' || !canShuffle) return;
    let lastFire = 0;
    function onMotion(e: DeviceMotionEvent) {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const magnitude = Math.sqrt((acc.x ?? 0) ** 2 + (acc.y ?? 0) ** 2 + (acc.z ?? 0) ** 2);
      if (magnitude > 25 && Date.now() - lastFire > 1200) {
        lastFire = Date.now();
        doShuffle();
      }
    }
    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [shuffleMode, canShuffle, doShuffle]);

  const toggleFavorite = useCallback(() => {
    const el = cardWrapRef.current;
    const curIdx = state.cardOrder[state.currentCardIndex] as number;
    if (el && state.currentCardIndex < totalCards && !state.favorites.includes(curIdx)) {
      const r = el.getBoundingClientRect();
      const ghost = el.cloneNode(true) as HTMLElement;
      ghost.className = 'favorite-fly-anim';
      Object.assign(ghost.style, {
        position: 'fixed', left: `${r.left}px`, top: `${r.top}px`,
        width: `${r.width}px`, height: `${r.height}px`, zIndex: '50', pointerEvents: 'none',
      });
      document.body.appendChild(ghost);
      setTimeout(() => ghost.remove(), 600);
    }
    setState((prev) => {
      if (prev.currentCardIndex >= totalCards) return prev;
      const cardGlobalIndex = prev.cardOrder[prev.currentCardIndex] as number;
      const favorites = new Set(prev.favorites);
      if (favorites.has(cardGlobalIndex)) favorites.delete(cardGlobalIndex);
      else favorites.add(cardGlobalIndex);
      return { ...prev, favorites: Array.from(favorites) };
    });
  }, [totalCards, state.cardOrder, state.currentCardIndex, state.favorites]);

  const toggleFlip = useCallback(() => {
    if (shuffle.isActive()) return;
    if (deckEmpty) return;
    setShakeAnim(false);
    playCardFlip();
    setState((prev) => {
      const cardGlobalIndex = prev.cardOrder[prev.currentCardIndex] as number;
      const newFlipped = !prev.isFlipped;
      if (newFlipped) {
        setHasFlipped(true);
        // Start timer only on first-ever flip of this card (not on recalls)
        if (drawDelay > 0 && !(prev.waitedGlobalIndexes ?? []).includes(cardGlobalIndex)) {
          setSecondsLeft(drawDelay);
          setTimerRunning(true);
        } else {
          setTimerRunning(false);
        }
        if (!prev.flippedGlobalIndexes.includes(cardGlobalIndex)) {
          const cat = categories.find((c) => c.id === prev.questions[cardGlobalIndex]?.categoryId);
          const pts = cat && prev.questions[cardGlobalIndex] && !prev.favorites.includes(cardGlobalIndex)
            ? getQuestionPoints(cat, prev.questions[cardGlobalIndex].questionIndex)
            : 0;
          return {
            ...prev,
            isFlipped: newFlipped,
            pointsEarned: prev.pointsEarned + pts,
            flippedGlobalIndexes: [...prev.flippedGlobalIndexes, cardGlobalIndex],
          };
        }
      } else {
        setTimerRunning(false);
      }
      return { ...prev, isFlipped: newFlipped };
    });
  }, [categories, drawDelay, deckEmpty]);

  // Discard (Dobott): requires the card to be flipped first.
  const discardCurrent = useCallback(() => {
    if (shuffle.isActive()) return;
    if (sweepAnim) return;
    if (deckEmpty) {
      triggerZeroShake();
      return;
    }
    if (!state.isFlipped) {
      shakeCard();
      return;
    }
    const currentGi = state.cardOrder[state.currentCardIndex];
    if (drawLocked || (drawDelay > 0 && (currentGi === undefined || !(state.waitedGlobalIndexes ?? []).includes(currentGi)))) {
      shakeCard();
      return;
    }
    runSweep('up', () => {
      setState((prev) => {
        const cardGlobalIndex = prev.cardOrder[prev.currentCardIndex] as number;
        const cat = categories.find((c) => c.id === prev.questions[cardGlobalIndex]?.categoryId);
        const question = prev.questions[cardGlobalIndex];
        const pts = cat && question && !prev.setAside.includes(cardGlobalIndex) && prev.flippedGlobalIndexes.includes(cardGlobalIndex)
          ? getQuestionPoints(cat, question.questionIndex)
          : 0;
        return {
          ...prev,
          setAside: [...prev.setAside.filter((index) => index !== cardGlobalIndex), cardGlobalIndex],
          pointsEarned: Math.max(0, prev.pointsEarned - pts),
          currentCardIndex: prev.currentCardIndex + 1,
          isFlipped: false,
        };
      });
      setTimerRunning(false);
    }, 'right');
  }, [sweepAnim, deckEmpty, state, drawDelay, drawLocked, runSweep, categories, triggerZeroShake, shakeCard]);

  const markDone = useCallback(() => {
    if (shuffle.isActive()) return;
    if (sweepAnim) return;
    if (deckEmpty) {
      triggerZeroShake();
      return;
    }
    if (!state.isFlipped) {
      shakeCard();
      return;
    }
    const currentGi = state.cardOrder[state.currentCardIndex];
    if (drawLocked || (drawDelay > 0 && (currentGi === undefined || !(state.waitedGlobalIndexes ?? []).includes(currentGi)))) {
      shakeCard();
      return;
    }
    runSweep('left', advanceRecordingDiscard, 'left');
  }, [sweepAnim, deckEmpty, state, drawDelay, drawLocked, runSweep, advanceRecordingDiscard, triggerZeroShake, shakeCard]);

  const handleRightSweep = useCallback(() => {
    goPrevAnimated();
  }, [goPrevAnimated]);

  const handleUpSweep = useCallback(() => {
    discardCurrent();
  }, [discardCurrent]);

  const currentPoints = currentQuestion && currentCategory
    ? getQuestionPoints(currentCategory, currentQuestion.questionIndex)
    : 0;

  const discardCount = state.cardOrder.slice(0, state.currentCardIndex)
    .filter((index) => state.setAside.includes(index)).length;
  const doneCount = Math.max(0, state.currentCardIndex - discardCount);
  const deckCount = Math.max(0, totalCards - state.currentCardIndex - (tableEmpty ? 0 : 1));

  const currentCardGlobalIndex = deckEmpty ? -1 : (state.cardOrder[state.currentCardIndex] as number);
  const isFavorite = !deckEmpty && state.favorites.includes(currentCardGlobalIndex);

  useEffect(() => {
    const el = questionBoxRef.current;
    if (!el || deckEmpty) return;
    const fit = () => {
      const max = isEmotionsCard ? 36 : 24;
      el.style.overflowWrap = 'normal';
      el.style.wordBreak = 'normal';
      let fitted = false;
      for (let size = max; size >= 14; size -= 1) {
        el.style.fontSize = `${size}px`;
        if (el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) { fitted = true; break; }
      }
      if (!fitted) el.style.overflowWrap = 'anywhere';
    };
    fit();
    const raf = requestAnimationFrame(fit);
    return () => cancelAnimationFrame(raf);
  }, [state.isFlipped, currentCardGlobalIndex, deckEmpty, isEmotionsCard, currentQuestion?.question]);

  const catColor = currentCategory?.color ?? (isEmotionsCard ? '#f43f5e' : '#f59e0b');
  const backColor = darkenColor(catColor, 0.5);

  const activeBg = BACKGROUNDS.find((b) => b.id === activeBackgroundId);
  const backStyle: CSSProperties = activeBg
    ? activeBg.kind === 'photo'
      ? { backgroundImage: activeBg.css, backgroundSize: 'cover', backgroundPosition: 'center', border: `2px solid ${backColor}` }
      : { background: activeBg.css, border: `2px solid ${backColor}` }
    : { backgroundColor: '#94a3b8', border: `2px solid ${backColor}` };

  const handleCardTap = useCallback(() => {
    if (suppressTouchClickRef.current) {
      suppressTouchClickRef.current = false;
      return;
    }
    toggleFlip();
  }, [toggleFlip]);

  return (
    <div className="screen-enter app-screen relative flex flex-col safe-top safe-bottom overflow-clip">
      {/* Header */}
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 px-2 py-3 border-b border-slate-800/50">
        <div className="flex items-start gap-2">
        <button
          onClick={onBack}
          aria-label="Vissza"
          className="mt-[6px] w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800/80 text-slate-300 active:scale-90 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
          <ControlButton
            icon={shuffleMode === 'button' ? <TapIcon className="w-7 h-7" /> : <ShakeIcon className="w-7 h-7" />}
            label="Keverés váltás 3s"
            labelClassName="text-[#7b899c]"
            onClick={handleShufflePressEnd}
            onHoldStart={handleShufflePressStart}
            onHoldEnd={handleShufflePressEnd}
            disabled={!canShuffle}
          />
        </div>
        <div className="relative flex h-[3.25rem] min-w-0 items-center justify-evenly whitespace-nowrap">
          <span className="text-sm font-semibold text-[#e6ebf2]">
            {deckEmpty ? totalCards : cardNumber} / {totalCards}
          </span>
          <span className="text-[17px] font-bold text-[#56c7f9] flex items-center gap-0.5">
            <ShellFanIcon className="w-6 h-6 text-amber-400/80" />
            {totalPoints}
          </span>
          {drawLocked && (
            <span className="absolute left-0 right-0 top-full mt-0.5 flex items-center justify-center gap-0.5 text-[10px] text-[#636f80]">
              <Hourglass className="w-2.5 h-2.5" />
              {secondsLeft}s
            </span>
          )}
        </div>
        <div className="flex items-start gap-2">
          <button
            onClick={toggleFavorite}
            disabled={!state.isFlipped || deckEmpty}
            className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${!state.isFlipped || deckEmpty ? 'opacity-30 cursor-not-allowed' : ''}`}
            aria-label="Kedvencekhez adás"
          >
            <span className="relative w-[3.25rem] h-[3.25rem] flex items-center justify-center rounded-2xl border bg-slate-800/80 border-slate-700/50">
              <svg viewBox="0 0 24 24" className="w-6 h-6">
                <path
                  d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                  fill={isFavorite ? 'rgba(244,114,182,0.35)' : 'none'}
                  stroke={isFavorite ? '#f9a8d4' : '#cbd5e1'}
                  strokeWidth="1.8"
                />
              </svg>
              <span data-testid="favorite-count" className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-rose-300">
                {favoriteCount}
              </span>
            </span>
            <span className="text-[10px] text-[#7b899c] font-medium">Kedvenc</span>
          </button>
          <button
            onClick={onHome}
            aria-label="Főoldal"
            className="mt-[6px] w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800/80 text-slate-300 active:scale-90 transition-transform"
          >
            <Home className="w-5 h-5" />
          </button>
        </div>
      </div>
        {shakeHint && (
          <p className="text-center text-[10px] text-amber-400/80 mt-1">Rázd meg a telefont a keveréshez!</p>
        )}

      {/* Card area */}
      <div ref={shuffleAreaRef} data-shuffle-phase={shuffle.phase} className="game-card-area relative flex flex-col items-center px-2 pt-2.5 pb-2">
        {shuffleAnim && shuffleBacks.slice(1).map((g, i) => (
          <div
            key={i}
            data-testid="shuffle-back"
            data-category-id={g.categoryId}
            className={`game-card-slot shuffle-wander-anim shuffle-${shuffle.phase} absolute left-0 right-0 mx-auto top-2.5 rounded-3xl overflow-hidden pointer-events-none`}
            style={{ animationDelay: shuffle.phase === 'lift' ? `${(i + 1) * 0.2}s` : '0s', ...g.vars }}
          >
            <ShuffleCardBack back={g} style={backStyle} />
          </div>
        ))}
        {tableEmpty && !deckEmpty && !shuffleAnim ? (
          <div
            className="game-card-slot flex flex-col items-center justify-center text-center text-slate-500 text-xs font-[350] select-none"
          >
            <span>Koppints a</span>
            <span>paklira</span>
          </div>
        ) : deckEmpty ? (
          <div data-testid="empty-deck" className={`game-card-slot flex flex-col items-center justify-center ${zeroShake ? 'zero-shake-anim' : ''}`}>
            <span className="relative text-[13rem] font-[350] text-slate-700 leading-none select-none">0
              <span aria-hidden="true" className="absolute left-1/2 top-1/2 h-[2px] w-[90%] -translate-x-1/2 -translate-y-1/2 -rotate-[55deg] bg-current" />
            </span>
          </div>
        ) : (
          <div data-testid="game-card" ref={cardWrapRef} className={`game-card-slot card-perspective ${
                shuffleAnim ? `shuffle-wander-anim shuffle-${shuffle.phase} pointer-events-none`
                : sweepAnim === 'left' ? 'sweep-left-anim' : sweepAnim === 'up' ? 'sweep-up-anim'
                : sweepAnim === 'downLeft' ? 'sweep-down-left-anim' : sweepAnim === 'downRight' ? 'sweep-down-right-anim' : ''
              } ${dealAnim === 'left' ? 'deal-left-anim' : dealAnim === 'right' ? 'deal-right-anim' : ''}`} style={shuffleAnim ? shuffleBacks[0]?.vars : {}}>
            <div
              className={`card-inner relative w-full h-full ${state.isFlipped ? 'flipped' : ''} ${shuffleAnim || dealAnim ? 'shuffling' : ''} ${shakeAnim ? 'shake-anim' : ''}`}
              onClick={handleCardTap}
              onTouchStart={(e) => {
                if (shuffle.isActive()) return;
                suppressTouchClickRef.current = false;
                const t = e.touches[0]!;
                const rect = e.currentTarget.getBoundingClientRect();
                const EDGE = 50;
                const inEdge = t.clientX - rect.left < EDGE || rect.right - t.clientX < EDGE
                  || t.clientY - rect.top < EDGE || rect.bottom - t.clientY < EDGE;
                const box = questionBoxRef.current;
                const scrollable = !!box && box.scrollHeight > box.clientHeight + 1;
                const pageScrollable = document.documentElement.scrollHeight > window.innerHeight + 1;
                touchStartRef.current = { x: t.clientX, y: t.clientY, time: Date.now(), guarded: (scrollable && !inEdge) || pageScrollable };
              }}
              onTouchEnd={(e) => {
                if (shuffle.isActive()) { touchStartRef.current = null; return; }
                const start = touchStartRef.current;
                if (!start || sweepAnim) return;
                const t = e.changedTouches[0]!;
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                touchStartRef.current = null;
                if (Math.hypot(dx, dy) > 10) suppressTouchClickRef.current = true;
                if (start.guarded) {
                  const dt = Math.max(1, Date.now() - start.time);
                  const speed = Math.hypot(dx, dy) / dt;
                  if (speed < 0.8) return;
                }
                if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
                  if (dx > 0) handleRightSweep();
                  else drawFromDeck();
                } else if (dy < -60 && Math.abs(dy) > Math.abs(dx)) {
                  handleUpSweep();
                }
              }}
              onTouchCancel={() => { touchStartRef.current = null; suppressTouchClickRef.current = true; }}
            >
              {/* Card back (shown when not flipped) */}
              {shuffleAnim && shuffleBacks[0] ? (
                <div data-testid="shuffle-back" data-category-id={shuffleBacks[0].categoryId} className="card-face card-front-face rounded-3xl overflow-hidden">
                  <ShuffleCardBack back={shuffleBacks[0]} style={backStyle} />
                </div>
              ) : isEmotionsCard ? (
                <div
                  className="card-face card-front-face rounded-3xl overflow-hidden cursor-pointer"
                  style={{ border: `2px solid ${backColor}` }}
                >
                  {currentQuestion?.imageUrl && (
                    <img
                      key={currentQuestion.imageUrl}
                      src={currentQuestion.imageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                      draggable={false}
                    />
                  )}
                  <p className="absolute top-5 left-12 right-12 text-xs font-medium uppercase tracking-wider text-center truncate text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                    {currentCategory?.name ?? ''}
                  </p>
                </div>
              ) : (
                <div
                  className="card-face card-front-face rounded-3xl flex flex-col items-center justify-center cursor-pointer overflow-hidden"
                  style={backStyle}
                >
                  <svg
                    className="absolute inset-0 w-full h-full opacity-[0.18]"
                    viewBox="0 0 200 280"
                    fill="none"
                    preserveAspectRatio="xMidYMid meet"
                  >
                    <circle cx="100" cy="140" r="90" stroke={backColor} strokeWidth="2" />
                    <circle cx="100" cy="140" r="70" stroke={backColor} strokeWidth="2" />
                    <circle cx="100" cy="140" r="50" stroke={backColor} strokeWidth="2" />
                    <circle cx="100" cy="140" r="30" stroke={backColor} strokeWidth="2" />
                    <circle cx="100" cy="140" r="10" stroke={backColor} strokeWidth="2" />
                    <path d="M20 60 Q100 20 180 60" stroke={backColor} strokeWidth="1.5" fill="none" />
                    <path d="M20 220 Q100 260 180 220" stroke={backColor} strokeWidth="1.5" fill="none" />
                    <path d="M40 40 L160 40" stroke={backColor} strokeWidth="1" />
                    <path d="M40 240 L160 240" stroke={backColor} strokeWidth="1" />
                  </svg>
                  <div className="relative z-10 flex flex-col items-center">
                    <p className="text-slate-600 text-xs mt-3">Koppints a felfordításhoz</p>
                  </div>
                </div>
              )}

              {/* Card front (shown when flipped) */}
              {isEmotionsCard ? (
                <div
                  className="card-face card-back-face rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 flex flex-col items-center justify-center p-4 cursor-pointer overflow-hidden"
                  style={{ border: `2px solid ${backColor}` }}
                >
                  <p className="absolute top-4 right-4 text-xs font-medium tracking-wider text-right text-amber-400">
                    <span className="inline-flex items-center gap-0.5">
                      <ShellFanIcon className="w-6 h-6" />
                      {currentPoints > 0 ? ` ${currentPoints}` : ''}
                    </span>
                  </p>
                  <div className="absolute top-7 bottom-3 left-3 right-3 flex items-center justify-center">
                    <div
                      ref={questionBoxRef}
                      className="w-full max-h-full overflow-y-auto no-scrollbar text-center leading-tight text-slate-100 font-bold whitespace-pre-wrap break-words"
                    >
                      {currentQuestion?.question ?? ''}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="card-face card-back-face rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 flex flex-col items-center justify-center p-4 cursor-pointer overflow-hidden"
                  style={{ border: `2px solid ${backColor}` }}
                >
                  <p className="absolute top-5 left-12 right-12 text-xs font-medium uppercase tracking-wider text-center truncate" style={{ color: currentCategory?.color ?? '#f59e0b' }}>
                    {currentCategory?.name ?? ''}
                  </p>
                  <p className="absolute top-4 right-4 text-xs font-medium tracking-wider text-right text-slate-400">
                    <span className="inline-flex items-center gap-0.5">
                      <ShellFanIcon className="w-6 h-6" />{currentPoints > 0 ? ` ${currentPoints}` : ''}
                    </span>
                  </p>
                  <div className="absolute top-7 bottom-3 left-3 right-3 flex items-center justify-center">
                    <div
                      ref={questionBoxRef}
                      className="w-full max-h-full overflow-y-auto no-scrollbar text-center leading-relaxed text-slate-100 font-medium whitespace-pre-wrap break-words"
                    >
                      {currentQuestion?.question ?? ''}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Progress dots */}
        <div className="flex items-center gap-1.5 mt-4 h-2" aria-hidden={deckEmpty}>
            {!deckEmpty && Array.from({ length: 10 }).map((_, i) => {
              const filled = Math.round(((state.currentCardIndex + 1) / totalCards) * 10);
              const isActive = i === filled - 1;
              return (
                <div
                  key={i}
                  className={`rounded-full transition-all ${isActive ? 'w-2 h-2 bg-amber-400' : i < filled ? 'w-1.5 h-1.5 bg-amber-400/50' : 'w-1.5 h-1.5 bg-slate-700'}`}
                />
              );
            })}
          </div>
      </div>

      {/* Bottom area: deck icons in the middle third */}
      <div className="flex-1 grid grid-rows-[1fr_auto_1fr] w-full min-h-28 pb-4">
        <div />
        <div className="flex items-center justify-between px-8">
          <DeckIcon
            icon={<Layers className="w-[43px] h-[43px]" strokeWidth={1.8} />}
            label="Kész"
            count={doneCount}
            onClick={goPrevAnimated}
            tone="amber"
          />
          <DeckIcon
            icon={<Layers className="w-[43px] h-[43px]" strokeWidth={1.8} />}
            label="Dobott"
            count={discardCount}
            onClick={discardCurrent}
            tone="rose"
          />
          <DeckIcon
            icon={<Layers className="w-[43px] h-[43px]" strokeWidth={1.8} />}
            label="Pakli"
            count={deckCount}
            onClick={drawFromDeck}
            tone="emerald"
          />
        </div>
        <div />
      </div>
    </div>
  );
}

interface ControlButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  onHoldStart?: () => void;
  onHoldEnd?: () => void;
  active?: boolean;
  disabled?: boolean;
  activeClassName?: string;
  labelClassName?: string;
}

function ControlButton({ icon, label, onClick, onHoldStart, onHoldEnd, active, disabled, activeClassName, labelClassName = 'text-slate-500' }: ControlButtonProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        aria-label={label}
        onClick={onClick}
        onPointerDown={() => onHoldStart?.()}
        onPointerCancel={() => onHoldEnd?.()}
        disabled={disabled}
        className={`
          w-[3.25rem] h-[3.25rem] flex items-center justify-center rounded-2xl border transition-all active:scale-90
          ${active
            ? (activeClassName ?? 'bg-rose-500/20 border-rose-500/50 text-rose-400')
            : 'bg-slate-800/80 border-slate-700/50 text-slate-300 hover:bg-slate-700/80'
          }
          ${disabled ? 'opacity-30 cursor-not-allowed' : ''}
        `}
      >
        {icon}
      </button>
      <span className={`${label === 'Keverés váltás 3s' ? 'whitespace-nowrap' : 'max-w-16'} text-center text-[10px] leading-tight ${labelClassName} font-medium`}>{label}</span>
    </div>
  );
}

function ShuffleCardBack({ back, style }: { back: ShuffleBack; style: CSSProperties }) {
  return (
    <div className="absolute inset-0 rounded-3xl overflow-hidden" style={{ ...style, border: `2px solid ${back.color}` }}>
      {back.imageUrl ? <img src={back.imageUrl} alt="" className="w-full h-full object-cover" draggable={false} /> : (
        <svg className="absolute inset-0 w-full h-full opacity-[0.18]" viewBox="0 0 200 280" fill="none">
          {[90, 70, 50, 30, 10].map((r) => <circle key={r} cx="100" cy="140" r={r} stroke={back.color} strokeWidth="2" />)}
          <path d="M20 60 Q100 20 180 60 M20 220 Q100 260 180 220 M40 40 L160 40 M40 240 L160 240" stroke={back.color} strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
}

interface DeckIconProps {
  icon: React.ReactNode;
  label: string;
  showLabel?: boolean;
  count: number;
  onClick: () => void;
  tone: 'emerald' | 'rose' | 'amber';
}

function DeckIcon({ icon, label, showLabel = true, count, onClick, tone }: DeckIconProps) {
  const toneClasses = {
    emerald: 'text-emerald-400/70 hover:text-emerald-300 border-emerald-500/20',
    rose: 'text-rose-400/70 hover:text-rose-300 border-rose-500/20',
    amber: 'text-amber-400/70 hover:text-amber-300 border-amber-500/20',
  };
  return (
    <button
      onClick={onClick}
      className={`relative w-14 h-14 rounded-2xl border flex items-center justify-center transition-all active:scale-90 ${toneClasses[tone]}`}
    >
      {icon}
      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="min-w-[21px] h-[21px] px-1 rounded-full bg-slate-900 flex items-center justify-center text-sm font-light text-slate-100">
          {count}
        </span>
      </span>
      {showLabel && (
        <span className="absolute -bottom-4 text-[9px] text-slate-500 font-medium">{label}</span>
      )}
    </button>
  );
}

function TapIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 12.5V7a2 2 0 0 1 4 0v4.5" />
      <path d="M14 11.5a1.5 1.5 0 0 1 3 0V15a5.5 5.5 0 0 1-5.5 5.5h-1A5.5 5.5 0 0 1 5 15v-1a1.5 1.5 0 0 1 3 0v-1.5h2" />
      <path d="M9.2 5a2.8 2.8 0 0 1 5.6 0" />
      <path d="M7.6 5a4.4 4.4 0 0 1 8.8 0" />
    </svg>
  );
}

function ShakeIcon({ className }: { className?: string }) {
  return (
    <span className={`relative inline-block ${className ?? ''}`}>
      <Hand className="w-full h-full" strokeWidth={1.8} />
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M2.8 4.2c1.5 1 1.5 2.5 0 3.5" />
        <path d="M21.2 15.8c1.5 1 1.5 2.5 0 3.5" />
      </svg>
    </span>
  );
}
