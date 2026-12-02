"use client";

import { useCallback, useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-media-query";

type RotationOptions = {
  /** Auto-advance interval in milliseconds. */
  intervalMs?: number;
  /** Set to false while the component is hidden by a breakpoint so only the visible variant rotates. */
  active?: boolean;
};

type RotationState = { index: number; previous: number | null };

/**
 * Shared rotation state for the desktop announcement ticker and the mobile
 * floating advertisement: 6–8 s auto-advance, pause on hover/focus, manual
 * navigation that restarts the timer, and no auto-advance at all when the
 * visitor prefers reduced motion.
 */
export function useCampaignRotation(count: number, { intervalMs = 7000, active = true }: RotationOptions = {}) {
  const safeCount = Math.max(0, count);
  const [state, setState] = useState<RotationState>({ index: 0, previous: null });
  const [paused, setPaused] = useState(false);
  const [manualTick, setManualTick] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  const activeIndex = safeCount ? state.index % safeCount : 0;
  const previousIndex =
    state.previous !== null && safeCount > 1 && state.previous % safeCount !== activeIndex
      ? state.previous % safeCount
      : null;

  // Keep the index valid if the campaign list shrinks underneath us.
  useEffect(() => {
    if (safeCount && state.index >= safeCount) {
      setState({ index: state.index % safeCount, previous: null });
    }
  }, [safeCount, state.index]);

  useEffect(() => {
    if (safeCount <= 1 || paused || !active || reducedMotion) return;
    const timer = window.setInterval(() => {
      setState((current) => {
        const index = safeCount ? current.index % safeCount : 0;
        return { index: (index + 1) % safeCount, previous: index };
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [safeCount, paused, active, reducedMotion, intervalMs, manualTick]);

  const goTo = useCallback(
    (target: number) => {
      if (!safeCount) return;
      const normalised = ((target % safeCount) + safeCount) % safeCount;
      setState((current) => {
        const index = current.index % safeCount;
        return normalised === index ? current : { index: normalised, previous: index };
      });
      setManualTick((tick) => tick + 1);
    },
    [safeCount]
  );

  const next = useCallback(() => {
    setState((current) => {
      const index = safeCount ? current.index % safeCount : 0;
      return { index: (index + 1) % safeCount, previous: index };
    });
    setManualTick((tick) => tick + 1);
  }, [safeCount]);

  const prev = useCallback(() => {
    setState((current) => {
      const index = safeCount ? current.index % safeCount : 0;
      return { index: (index - 1 + safeCount) % safeCount, previous: index };
    });
    setManualTick((tick) => tick + 1);
  }, [safeCount]);

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => setPaused(false), []);

  return { activeIndex, previousIndex, count: safeCount, goTo, next, prev, paused, pause, resume };
}
