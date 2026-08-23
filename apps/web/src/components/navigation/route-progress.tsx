'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

type ProgressState = 'idle' | 'loading' | 'complete';

export function RouteProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const [state, setState] = useState<ProgressState>('idle');
  const stateRef = useRef<ProgressState>('idle');
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const updateState = (nextState: ProgressState) => {
    stateRef.current = nextState;
    setState(nextState);
  };

  const finish = () => {
    if (stateRef.current !== 'loading') return;
    updateState('complete');
    resetTimer.current = setTimeout(() => updateState('idle'), 240);
  };

  useEffect(() => {
    finish();
    // The App Router pathname and query string are the route completion signal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  useEffect(() => {
    const clearTimers = () => {
      if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const destination = new URL(anchor.href, window.location.href);
      if (
        destination.origin !== window.location.origin ||
        destination.protocol !== window.location.protocol ||
        `${destination.pathname}${destination.search}` ===
          `${window.location.pathname}${window.location.search}`
      ) {
        return;
      }

      clearTimers();
      updateState('loading');
      // Query-only navigations do not change usePathname, so they need a safe fallback.
      fallbackTimer.current = setTimeout(finish, 1_200);
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      clearTimers();
    };
    // Event listeners are installed once; mutable state lives in refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="route-progress" data-state={state} aria-hidden="true">
      <div className="route-progress__bar" />
    </div>
  );
}
