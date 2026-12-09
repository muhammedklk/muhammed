import { createContext, useContext, useEffect, useRef, useState } from 'react';

const MotionContext = createContext({ paused: false, reduced: false, toggleMotion: () => {} });

export function MotionProvider({ children }) {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setReduced(mq.matches);
      setPaused(mq.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('paused', paused);
    if (paused) {
      document.querySelectorAll('.reveal,.reveal-text,.reveal-fade').forEach(el => {
        el.style.transitionDelay = '';
        el.classList.add('in');
        el.setAttribute('data-in', '1');
        el.getAnimations().forEach(a => a.finish());
      });
      document.querySelectorAll('.accordion details').forEach(d => d.getAnimations().forEach(a => a.finish()));
    } else {
      root.classList.add('anim-on');
    }
  }, [paused]);

  const toggleMotion = () => setPaused(p => !p);

  return (
    <MotionContext.Provider value={{ paused, reduced, pausedRef, toggleMotion }}>
      {children}
    </MotionContext.Provider>
  );
}

export const useMotion = () => useContext(MotionContext);
