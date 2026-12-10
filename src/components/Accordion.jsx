import { useRef } from 'react';
import { Icon } from './SvgSprite.jsx';
import { useMotion } from '../context/MotionContext.jsx';

const EASE = 'cubic-bezier(.22,.78,.2,1)';

export function Accordion({ items, defaultOpenIndex = 0 }) {
  const { paused, reduced } = useMotion();
  const rootRef = useRef(null);
  const animMap = useRef(new WeakMap());

  const cancelAnims = el => {
    const s = animMap.current.get(el);
    if (!s) return;
    if (s.active) { s.active.cancel(); s.active = null; }
    if (s.body) { s.body.cancel(); s.body = null; }
  };

  const closeItem = details => {
    if (!details || !details.open || details.classList.contains('closing')) return;
    cancelAnims(details);
    if (paused || reduced) { details.open = false; return; }
    const summary = details.querySelector('summary');
    const content = details.querySelector('p');
    if (!summary) { details.open = false; return; }
    details.classList.add('closing');
    const startH = details.offsetHeight;
    const endH = summary.offsetHeight;
    details.style.height = startH + 'px';
    details.style.overflow = 'hidden';
    const anim = details.animate(
      [{ height: startH + 'px' }, { height: endH + 'px' }],
      { duration: 300, easing: EASE }
    );
    let body = null;
    if (content) {
      body = content.animate(
        [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-6px)' }],
        { duration: 200, easing: EASE, fill: 'forwards' }
      );
    }
    animMap.current.set(details, { active: anim, body });
    anim.onfinish = anim.oncancel = () => {
      details.open = false;
      details.classList.remove('closing');
      details.style.height = details.style.overflow = '';
      if (body) body.cancel();
      animMap.current.delete(details);
    };
  };

  const openItem = details => {
    cancelAnims(details);
    if (paused || reduced) { details.open = true; return; }
    details.classList.remove('closing');
    const summary = details.querySelector('summary');
    const content = details.querySelector('p');
    if (!summary) { details.open = true; return; }
    const startH = details.offsetHeight;
    details.style.height = startH + 'px';
    details.style.overflow = 'hidden';
    details.open = true;
    const endH = details.scrollHeight;
    const anim = details.animate(
      [{ height: startH + 'px' }, { height: endH + 'px' }],
      { duration: 340, easing: EASE }
    );
    let body = null;
    if (content) {
      body = content.animate(
        [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 280, delay: 40, easing: EASE, fill: 'both' }
      );
    }
    animMap.current.set(details, { active: anim, body });
    anim.onfinish = anim.oncancel = () => {
      details.style.height = details.style.overflow = '';
      if (body) body.cancel();
      animMap.current.delete(details);
    };
  };

  const handleSummaryClick = (e, idx) => {
    const allDetails = rootRef.current ? [...rootRef.current.querySelectorAll('details')] : [];
    const details = allDetails[idx];
    if (!details) return;
    if (paused || reduced) {
      if (!details.open) allDetails.forEach((other, i) => { if (i !== idx) other.open = false; });
      return;
    }
    e.preventDefault();
    if (!details.open || details.classList.contains('closing')) {
      allDetails.forEach((other, i) => { if (i !== idx) closeItem(other); });
      openItem(details);
    } else {
      closeItem(details);
    }
  };

  return (
    <div ref={rootRef} className="accordion">
      {items.map((item, i) => {
        const heading = Array.isArray(item) ? item[0] : item.title;
        const copy = Array.isArray(item) ? item[1] : item.body;
        return (
          <details key={`${heading}-${i}`} className="reveal" open={i === defaultOpenIndex}>
            <summary onClick={e => handleSummaryClick(e, i)}>
              {heading} <Icon name="plus" />
            </summary>
            <p>{copy}</p>
          </details>
        );
      })}
    </div>
  );
}
