import React, { useEffect, useRef, useState } from 'react';
import '../styles/preloader.css';

export const PRELOADER_SESSION_KEY = 'portfolio_preloader_seen';

export function safeGetSessionFlag(key) {
  try {
    return window.sessionStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

export function safeSetSessionFlag(key, value) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function prefersReducedMotion() {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

export function shouldSkipPreloader() {
  if (typeof window === 'undefined') return true;
  if (window.location.pathname.startsWith('/admin')) return true;
  if (prefersReducedMotion()) return true;
  return false;
}

// Timing constants (ms) — total sequence ~1.86s
const TIMING = {
  WORDS_EXIT_AT: 780,
  NAME_REVEAL_AT: 960,
  CURTAIN_LIFT_AT: 1520,
  COMPLETE_AT: 1860,
  FAILSAFE_AT: 2500,
};

export default function Preloader({ onRevealStart, onComplete }) {
  const [phase, setPhase] = useState('words');
  const completedRef = useRef(false);
  const revealStartedRef = useRef(false);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const finishImmediately = () => {
      if (!revealStartedRef.current) {
        revealStartedRef.current = true;
        onRevealStartRef.current?.();
      }
      if (!completedRef.current) {
        completedRef.current = true;
        safeSetSessionFlag(PRELOADER_SESSION_KEY, 'true');
        onCompleteRef.current?.();
      }
    };

    if (shouldSkipPreloader()) {
      finishImmediately();
      return undefined;
    }

    const timers = [];

    timers.push(
      window.setTimeout(() => {
        setPhase('words-exit');
      }, TIMING.WORDS_EXIT_AT)
    );

    timers.push(
      window.setTimeout(() => {
        setPhase('name');
      }, TIMING.NAME_REVEAL_AT)
    );

    timers.push(
      window.setTimeout(() => {
        setPhase('lifting');
        safeSetSessionFlag(PRELOADER_SESSION_KEY, 'true');
        if (!revealStartedRef.current) {
          revealStartedRef.current = true;
          onRevealStartRef.current?.();
        }
      }, TIMING.CURTAIN_LIFT_AT)
    );

    timers.push(
      window.setTimeout(() => {
        finishImmediately();
      }, TIMING.COMPLETE_AT)
    );

    // Safety fallback so the overlay always clears even if a frame is delayed
    timers.push(
      window.setTimeout(() => {
        finishImmediately();
      }, TIMING.FAILSAFE_AT)
    );

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  if (shouldSkipPreloader() && phase === 'words') {
    return null;
  }

  return (
    <div
      className={`intro-overlay is-${phase}`}
      role="status"
      aria-live="polite"
      aria-label="Muhammed K Portfolio"
    >
      <div className="intro-stage">
        <div className="intro-words-mask" aria-hidden="true">
          <div className="intro-words-line">
            <span className="intro-word-clip">
              <span className="intro-word intro-word--1">Design.</span>
            </span>
            <span className="intro-word-clip">
              <span className="intro-word intro-word--2">Build.</span>
            </span>
            <span className="intro-word-clip">
              <span className="intro-word intro-word--3">Refine.</span>
            </span>
          </div>
        </div>

        <div className="intro-name-stage" aria-hidden="true">
          <span className="intro-name-text">Muhammed K</span>
          <span className="intro-name-block" />
        </div>
      </div>
    </div>
  );
}
