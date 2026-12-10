import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { useMotion } from '../context/MotionContext.jsx';

export function useLenis({ disabled, preDone }) {
  const { paused, reduced } = useMotion();
  const lenisRef = useRef(null);

  useEffect(() => {
    if (disabled || paused || reduced) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      if (window.__mkLenis) delete window.__mkLenis;
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
      autoRaf: true
    });

    lenisRef.current = lenis;
    window.__mkLenis = lenis;

    if (!preDone) lenis.stop();

    return () => {
      lenis.destroy();
      if (lenisRef.current === lenis) lenisRef.current = null;
      if (window.__mkLenis === lenis) delete window.__mkLenis;
    };
  }, [disabled, paused, reduced]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (preDone) lenis.start();
    else lenis.stop();
  }, [preDone]);

  return lenisRef;
}
