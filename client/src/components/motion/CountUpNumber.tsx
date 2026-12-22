import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

interface CountUpNumberProps {
  value: number;
  decimals?: number;
  className?: string;
  durationMs?: number;
}

/**
 * Smoothly eases numeric transitions (averages, readings, counts) with cubic ease-out,
 * inspired by React Bits CountUp, preserving tabular-nums stability.
 */
export function CountUpNumber({
  value,
  decimals = 0,
  className = '',
  durationMs = 520,
}: CountUpNumberProps) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState<number>(value);
  const fromRef = useRef<number>(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (shouldReduceMotion) {
      fromRef.current = value;
      setDisplay(value);
      return;
    }

    const startValue = fromRef.current;
    const delta = value - startValue;
    if (Math.abs(delta) < 0.001) {
      setDisplay(value);
      return;
    }

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Ease out quint for silky deceleration
      const eased = 1 - Math.pow(1 - t, 4);
      const next = startValue + delta * eased;
      setDisplay(next);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = value;
        setDisplay(value);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      fromRef.current = display;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, durationMs, shouldReduceMotion]);

  return (
    <span className={`tabular-nums ${className}`}>
      {display.toFixed(decimals)}
    </span>
  );
}
