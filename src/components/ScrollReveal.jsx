import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const REVEAL_SELECTOR =
  '.reveal-up, .reveal-on-scroll, .reveal-stagger, .reveal-subtle, .reveal-blur, .reveal-scale, .reveal-card, [data-reveal]';

/**
 * High-Performance ScrollReveal Manager
 * - Uses lightweight IntersectionObserver with zero scroll listeners
 * - Watches DOM additions so dynamically mounted cards also reveal smoothly
 */
export default function ScrollReveal() {
  const { pathname } = useLocation();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -24px 0px',
        threshold: 0.08,
      }
    );

    const observeElements = () => {
      const elements = document.querySelectorAll(REVEAL_SELECTOR);
      elements.forEach((el) => {
        if (el.classList.contains('is-revealed')) return;
        observer.observe(el);
      });
    };

    observeElements();

    let rafId = null;
    const targetNode = document.getElementById('main-content') || document.body;
    const mutationObserver = new MutationObserver(() => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        observeElements();
      });
    });

    mutationObserver.observe(targetNode, {
      childList: true,
      subtree: true,
    });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}

/**
 * Reusable Wrapper component for individual elements
 */
export function Reveal({ children, delay, type = 'up', subtle, className = '', ...props }) {
  const delayClass = delay ? `reveal-delay-${delay}` : '';
  const typeClass = subtle ? 'reveal-subtle' : `reveal-${type}`;
  return (
    <div className={`${typeClass} ${delayClass} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
