import { useEffect, useState } from 'react';
import { formatCountdown } from '../utils/format';
import { getServerNowMs } from '../utils/serverTime';

export interface CountdownState {
  remainingSeconds: number;
  formatted: string;
  isExpired: boolean;
}

/**
 * Counts down to `targetIso` using server-synchronized clock offset.
 */
export function useCountdown(
  targetIso: string | null | undefined,
  onExpire?: () => void
): CountdownState {
  const computeRemaining = (iso: string | null | undefined): number => {
    if (!iso) return 0;
    const targetMs = Date.parse(iso);
    if (!Number.isFinite(targetMs)) return 0;
    return Math.max(0, Math.floor((targetMs - getServerNowMs()) / 1000));
  };

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    computeRemaining(targetIso)
  );

  useEffect(() => {
    const initial = computeRemaining(targetIso);
    setRemainingSeconds(initial);

    if (!targetIso || initial <= 0) {
      return;
    }

    let firedExpire = false;
    const timer = window.setInterval(() => {
      const next = computeRemaining(targetIso);
      setRemainingSeconds(next);
      if (next <= 0 && !firedExpire) {
        firedExpire = true;
        window.clearInterval(timer);
        onExpire?.();
      }
    }, 500);

    return () => {
      window.clearInterval(timer);
    };
  }, [targetIso]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    remainingSeconds,
    formatted: formatCountdown(remainingSeconds),
    isExpired: Boolean(targetIso) && remainingSeconds <= 0,
  };
}
