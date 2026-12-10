import { useEffect } from 'react';
import { useMotion } from '../context/MotionContext.jsx';

export function useScrollReveal(routeKey, preDone, contentVersion = 0) {
  const { paused } = useMotion();

  useEffect(() => {
    const animNodes = [...document.querySelectorAll('.reveal,.reveal-text,.reveal-fade')];
    document.querySelectorAll('.tool-group').forEach(g =>
      g.querySelectorAll('.tool').forEach((t, idx) => {
        t.style.transitionDelay = Math.min(idx * 42, 280) + 'ms';
      })
    );

    if (paused) {
      animNodes.forEach(el => {
        el.style.transitionDelay = '';
        el.classList.add('in');
        el.setAttribute('data-in', '1');
      });
      return;
    }

    if (!preDone) return;

    const remaining = new Set(animNodes.filter(el => !el.hasAttribute('data-in')));
    const timers = [];

    const showReveal = (el, delay = 0) => {
      remaining.delete(el);
      el.style.transitionDelay = delay + 'ms';
      el.classList.add('in');
      el.setAttribute('data-in', '1');
      const id = setTimeout(() => { el.style.transitionDelay = ''; }, 960 + delay);
      timers.push(id);
    };

    const observer = new IntersectionObserver(entries => {
      let batch = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        const rect = entry.target.getBoundingClientRect();
        const delay = rect.top > window.innerHeight * 0.35 ? Math.min(batch * 95, 380) : Math.min(batch * 65, 240);
        batch++;
        showReveal(entry.target, delay);
      });
    }, { rootMargin: '0px 0px -30px 0px', threshold: 0.02 });

    const flushBottom = () => {
      if (!remaining.size) return;
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 40) {
        let i = 0;
        [...remaining].forEach(el => {
          observer.unobserve(el);
          showReveal(el, Math.min(i * 70, 280));
          i++;
        });
        removeEventListener('scroll', flushBottom);
      }
    };

    const rafId = requestAnimationFrame(() => {
      remaining.forEach(el => observer.observe(el));
      addEventListener('scroll', flushBottom, { passive: true });
      flushBottom();
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      removeEventListener('scroll', flushBottom);
      timers.forEach(clearTimeout);
    };
  }, [routeKey, preDone, paused, contentVersion]);
}
