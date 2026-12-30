import { Link } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection.jsx';
import { ToolsBowl } from '../components/ToolsBowl.jsx';
import { ProjectCard } from '../components/ProjectCard.jsx';
import { Accordion } from '../components/Accordion.jsx';
import { useContent } from '../context/ContentContext.jsx';

export function HomePage() {
  const { content } = useContent();
  const { global, home, works } = content;
  const markUrl = global.markImage || '/assets/mark.svg';
  const allProjects = works.projects || [];
  const featured = allProjects.filter(p => p.featured !== false);
  const count = Math.max(1, Number(home.selectedWork.featuredCount || 4));
  const shownProjects = (featured.length ? featured : allProjects).slice(0, count);
  const paddedTotal = String(allProjects.length).padStart(2, '0');

  return (
    <>
      <HeroSection />

      <section className="wrap block selected" id="work">
        <div className="heading reveal-text">
          <h2>
            <img src={markUrl} alt="" />
            {home.selectedWork.heading}
          </h2>
          <Link className="textlink" to="/works">
            {home.selectedWork.topLinkLabel} <sup>{paddedTotal}</sup>
          </Link>
        </div>
        <div className="projects">
          {shownProjects.map((p, i) => (
            <ProjectCard key={p.id || p.slug || i} project={p} index={i} />
          ))}
        </div>
        <div className="center reveal">
          <Link className="pill" to="/works">{home.selectedWork.bottomBtnLabel}</Link>
        </div>
      </section>

      <section className="wrap block split intro">
        <div className="photo reveal">
          <img src={home.intro.portraitImage || '/assets/portrait.webp'} width="1100" height="1100" loading="lazy" alt={global.siteName} />
        </div>
        <ToolsBowl />
        <div className="bio">
          <div className="mini reveal-text">
            <img src={markUrl} alt="" />{home.intro.eyebrow}
          </div>
          <h2 className="reveal-text">{home.intro.heading}</h2>
          <p className="reveal-text">{home.intro.paragraph1}</p>
          <p className="reveal-text">{home.intro.paragraph2}</p>
          <Link to="/about" className="textlink reveal-text">{home.intro.linkLabel}</Link>
        </div>
      </section>

      <section className="wrap block split">
        <div>
          <h2 className="reveal-text">{home.servicesSection.heading}</h2>
          <p className="reveal-text">{home.servicesSection.description}</p>
          <Link className="textlink reveal-text" to="/services">{home.servicesSection.linkLabel}</Link>
        </div>
        <Accordion items={home.servicesSection.items} />
      </section>
    </>
  );
}
