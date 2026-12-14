import { useCallback, useEffect, useRef, useState } from 'react';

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