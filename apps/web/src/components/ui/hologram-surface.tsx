'use client';

import { useEffect, useRef, type HTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

type HologramSurfaceProps = HTMLAttributes<HTMLDivElement>;

/**
 * A lightweight, pointer-driven foil highlight inspired by tactile card UI.
 * It only writes CSS variables, keeping animation outside React's render loop.
 */
export function HologramSurface({ className, onPointerLeave, onPointerMove, ...props }: HologramSurfaceProps) {
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      reduceMotionRef.current = mediaQuery.matches;
    };

    updatePreference();
    mediaQuery.addEventListener('change', updatePreference);
    return () => mediaQuery.removeEventListener('change', updatePreference);
  }, []);

  return (
    <div
      className={cn('fera-hologram', className)}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (reduceMotionRef.current || event.defaultPrevented) return;

        const bounds = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width) * 100;
        const y = ((event.clientY - bounds.top) / bounds.height) * 100;
        event.currentTarget.style.setProperty('--holo-x', `${Math.min(100, Math.max(0, x))}%`);
        event.currentTarget.style.setProperty('--holo-y', `${Math.min(100, Math.max(0, y))}%`);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        event.currentTarget.style.removeProperty('--holo-x');
        event.currentTarget.style.removeProperty('--holo-y');
      }}
      {...props}
    />
  );
}
