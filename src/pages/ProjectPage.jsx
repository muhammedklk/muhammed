import { Link, Navigate, useParams } from 'react-router-dom';
import { Icon } from '../components/SvgSprite.jsx';
import { useContent } from '../context/ContentContext.jsx';

export function ProjectPage() {
  const { slug } = useParams();
  const { content } = useContent();
  const projects = content.works.projects || [];
  const idx = projects.findIndex(p => p.slug === slug);
  if (idx === -1) return <Navigate to="/works" replace />;

  const p = projects[idx];
  const next = projects[(idx + 1) % projects.length];
  const coverSrc = p.coverImage || `/assets/${p.id}.webp`;
  const nextCover = next.coverImage || `/assets/${next.id}.webp`;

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
      {p.note && <p className="note reveal-text">{p.note}</p>}
      <img className="feature reveal" src={coverSrc} alt={p.alt || p.name} fetchPriority="high" />
      <div className="split block">
        <h2 className="reveal-text">{p.headline}</h2>
        <div className="entries">
          <section className="reveal"><h3>The brief</h3><p>{p.brief}</p></section>
          <section className="reveal"><h3>Design decisions</h3><p>{p.decision}</p></section>
          <section className="reveal"><h3>What I built</h3><p>{p.delivery}</p></section>
        </div>
      </div>
      {p.detailImage && (
        <img className="detail reveal" src={p.detailImage} loading="lazy" alt={p.detail || p.name} />
      )}
      <Link className="next reveal" to={`/works/${next.slug}`}>
        <div>
          <span className="mini">
            <img src={content.global.markImage || '/assets/mark.svg'} alt="" />
            {content.works.nextProjectLabel || 'Next project'}
          </span>
          <h2>{next.name}</h2>
        </div>
        <img src={nextCover} loading="lazy" alt="" />
      </Link>
    </section>
  );
}
