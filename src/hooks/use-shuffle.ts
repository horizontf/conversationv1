import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export function randomShuffleLayer(cardCount: number) {
  return Math.floor(Math.random() * cardCount) + 1;
}

// Every leg finishes before the next starts: layer changes happen at the
// sideways endpoint, never while a card crosses another card.
export function useShuffleLayers(area: RefObject<HTMLDivElement | null>, phase: string) {
  useEffect(() => {
    if (phase !== 'wander') return;
    const cards = Array.from(area.current?.querySelectorAll<HTMLElement>('.shuffle-wander-anim') ?? []);
    const animations = new Set<Animation>();
    let stopped = false;
    cards.forEach((card) => {
      if (!card.animate) return;
      const distance = Number(card.style.getPropertyValue('--shuffle-x')) || 40;
      let leg = 0;
      let from = 'translateX(0%) scale(0.8)';
      const move = () => {
        if (stopped) return;
        const x = [distance, 0, -distance, 0][leg % 4] ?? 0;
        const to = `translateX(${x}%) scale(0.8)`;
        const animation = card.animate([{ transform: from }, { transform: to }], {
          duration: 500, easing: 'ease-in-out', fill: 'forwards',
        });
        animations.add(animation);
        animation.onfinish = () => {
          if (stopped) return;
          card.style.transform = to;
          if (leg % 2 === 0) card.style.zIndex = String(randomShuffleLayer(cards.length));
          animation.cancel();
          animations.delete(animation);
          from = to;
          leg += 1;
          move();
        };
      };
      move();
    });
    return () => {
      stopped = true;
      animations.forEach((animation) => animation.cancel());
      cards.forEach((card) => { card.style.removeProperty('transform'); });
    };
  }, [area, phase]);
}

// One cycle is six seconds; the last second is a locked landing.
export function useShuffle(onLanding: () => void, onFinish: () => void) {
  const [phase, setPhase] = useState<'idle' | 'lift' | 'wander' | 'return'>('idle');
  const phaseRef = useRef(phase);
  const cycles = useRef(0);
  const deadline = useRef(0);
  const landingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const liftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbacks = useRef({ onLanding, onFinish });
  callbacks.current = { onLanding, onFinish };

  const schedule = useCallback(() => {
    if (landingTimer.current) clearTimeout(landingTimer.current);
    if (finishTimer.current) clearTimeout(finishTimer.current);
    landingTimer.current = setTimeout(() => {
      callbacks.current.onLanding();
      phaseRef.current = 'return';
      setPhase('return');
    }, deadline.current - Date.now() - 1000);
    finishTimer.current = setTimeout(() => {
      phaseRef.current = 'idle';
      cycles.current = 0;
      setPhase('idle');
      callbacks.current.onFinish();
    }, deadline.current - Date.now());
  }, []);

  const request = useCallback(() => {
    if (phaseRef.current === 'return' || cycles.current >= 4) return false;
    if (phaseRef.current === 'idle') {
      phaseRef.current = 'lift';
      setPhase('lift');
      cycles.current = 1;
      deadline.current = Date.now() + 6000;
      liftTimer.current = setTimeout(() => {
        phaseRef.current = 'wander';
        setPhase('wander');
      }, 1800);
    } else {
      cycles.current += 1;
      deadline.current += 6000;
    }
    schedule();
    return true;
  }, [schedule]);

  useEffect(() => () => {
    if (liftTimer.current) clearTimeout(liftTimer.current);
    if (landingTimer.current) clearTimeout(landingTimer.current);
    if (finishTimer.current) clearTimeout(finishTimer.current);
  }, []);

  return { phase, request, isActive: () => phaseRef.current !== 'idle' };
}