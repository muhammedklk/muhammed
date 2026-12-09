import { Link, Navigate, useParams } from 'react-router-dom';
import { Icon } from '../components/SvgSprite.jsx';
import { PROJECTS } from '../data/portfolioData.js';

export function ProjectPage() {
  const { slug } = useParams();
  const idx = PROJECTS.findIndex(p => p.slug === slug);
  if (idx === -1) return <Navigate to="/works" replace />;

  const p = PROJECTS[idx];
  const next = PROJECTS[(idx + 1) % PROJECTS.length];

  return (
    <section key={p.slug} className="wrap block story">
      <Link to="/works" className="mini reveal-text">
        <Icon name="grid" />All works
      </Link>
      <div className="storytitle reveal-text">
        <h1 className="display">{p.name}<span className="dot">.</span></h1>
        <a className="pill" href={p.link} target="_blank" rel="noopener noreferrer">Visit website</a>
      </div>
      <p className="meta reveal-text">{p.category} · {p.role}</p>
      {p.id === 'finora' && (
        <p className="note reveal-text">Choose “Fill Demo Login” on the sign-in screen to explore the dashboard.</p>
      )}
      <img className="feature reveal" src={`/assets/${p.id}.webp`} alt={p.alt} fetchPriority="high" />
      <div className="split block">
        <h2 className="reveal-text">{p.headline}</h2>
        <div className="entries">
          <section className="reveal"><h3>The brief</h3><p>{p.brief}</p></section>
          <section className="reveal"><h3>Design decisions</h3><p>{p.decision}</p></section>
          <section className="reveal"><h3>What I built</h3><p>{p.delivery}</p></section>
        </div>
      </div>
      {p.detail && (
        <img className="detail reveal" src={`/assets/${p.id}-detail.webp`} loading="lazy" alt={p.detail} />
      )}
      <Link className="next reveal" to={`/works/${next.slug}`}>
        <div>
          <span className="mini">
            <img src="/assets/mark.svg" alt="" />Next project
          </span>
          <h2>{next.name}</h2>
        </div>
        <img src={`/assets/${next.id}.webp`} loading="lazy" alt="" />
      </Link>
    </section>
  );
}
