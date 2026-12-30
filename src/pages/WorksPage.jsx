import { useRef, useState } from 'react';
import { Icon } from '../components/SvgSprite.jsx';
import { ProjectCard } from '../components/ProjectCard.jsx';
import { useMotion } from '../context/MotionContext.jsx';
import { useContent } from '../context/ContentContext.jsx';

const GROUPS = ['All', 'Websites', 'Products', 'E-commerce'];

export function WorksPage() {
  const { paused, reduced } = useMotion();
  const { content } = useContent();
  const projects = content.works.projects || [];
  const [group, setGroup] = useState('All');
  const [layout, setLayout] = useState('grid');
  const cardRefs = useRef([]);

  const visibleCount = projects.filter(p => group === 'All' || p.group === group).length;

  const handleFilter = nextGroup => {
    setGroup(nextGroup);
    if (paused || reduced) {
      cardRefs.current.forEach(el => {
        if (el) {
          el.classList.add('in');
          el.setAttribute('data-in', '1');
        }
      });
      return;
    }
    requestAnimationFrame(() => {
      let idx = 0;
      projects.forEach((p, i) => {
        const show = nextGroup === 'All' || p.group === nextGroup;
        const el = cardRefs.current[i];
        if (!el || !show) return;
        el.classList.add('in');
        el.setAttribute('data-in', '1');
        const fx = el.animate(
          [{ opacity: 0, transform: 'translate3d(0,28px,0) scale(.97)' }, { opacity: 1, transform: 'none' }],
          { duration: 520, delay: Math.min(idx * 70, 280), easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }
        );
        fx.onfinish = () => fx.cancel();
        idx++;
      });
    });
  };

  return (
    <section className="wrap block catalogue">
      <div className="reveal-text">
        <h1 className="display">{content.works.heading}<span className="dot">.</span></h1>
      </div>
      <div className="filters reveal">
        <div className="tags" role="group" aria-label="Filter projects">
          {GROUPS.map((label, i) => {
            const count = i === 0 ? projects.length : projects.filter(p => p.group === label).length;
            return (
              <button
                key={label}
                type="button"
                data-group={label}
                aria-pressed={group === label}
                onClick={() => handleFilter(label)}
              >
                {label} <sup>{count}</sup>
              </button>
            );
          })}
        </div>
        <div className="view" role="group" aria-label="Project layout">
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={layout === 'grid'}
            data-view="grid"
            onClick={() => setLayout('grid')}
          >
            <Icon name="grid" />
          </button>
          <button
            type="button"
            aria-label="List view"
            aria-pressed={layout === 'list'}
            data-view="list"
            onClick={() => setLayout('list')}
          >
            <Icon name="list" />
          </button>
        </div>
      </div>

      <p className="sr" aria-live="polite" id="count">
        {visibleCount} {visibleCount === 1 ? 'project' : 'projects'}
      </p>

      <div className={`projects${layout === 'list' ? ' list' : ''}`}>
        {projects.map((p, i) => (
          <ProjectCard
            key={p.id || p.slug || i}
            ref={el => { cardRefs.current[i] = el; }}
            project={p}
            index={i}
            hidden={group !== 'All' && p.group !== group}
          />
        ))}
      </div>
    </section>
  );
}
