import { Link } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection.jsx';
import { ToolsBowl } from '../components/ToolsBowl.jsx';
import { ProjectCard } from '../components/ProjectCard.jsx';
import { Accordion } from '../components/Accordion.jsx';
import { HOME_SERVICES, PROJECTS } from '../data/portfolioData.js';

export function HomePage() {
  return (
    <>
      <HeroSection />

      <section className="wrap block selected" id="work">
        <div className="heading reveal-text">
          <h2>
            <img src="/assets/mark.svg" alt="" />
            Selected work
          </h2>
          <Link className="textlink" to="/works">
            All works <sup>06</sup>
          </Link>
        </div>
        <div className="projects">
          {PROJECTS.slice(0, 4).map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} />
          ))}
        </div>
        <div className="center reveal">
          <Link className="pill" to="/works">View all works</Link>
        </div>
      </section>

      <section className="wrap block split intro">
        <div className="photo reveal">
          <img src="/assets/portrait.webp" width="1100" height="1100" loading="lazy" alt="Muhammed K" />
        </div>
        <ToolsBowl />
        <div className="bio">
          <div className="mini reveal-text">
            <img src="/assets/mark.svg" alt="" />About me
          </div>
          <h2 className="reveal-text">I work on both sides of the screen.</h2>
          <p className="reveal-text">
            I’m based in Kerala, India. At Duplex Solutions, I redesigned the BizDot ERP dashboard and its internal pages, then built those changes into the existing front end.
          </p>
          <p className="reveal-text">
            I’ve also designed websites for clients in Saudi Arabia, the UAE and Qatar.
          </p>
          <Link to="/about" className="textlink reveal-text">More about me</Link>
        </div>
      </section>

      <section className="wrap block split">
        <div>
          <h2 className="reveal-text">Services</h2>
          <p className="reveal-text">Start with a design problem or take a website from first sketch to launch.</p>
          <Link className="textlink reveal-text" to="/services">Explore services</Link>
        </div>
        <Accordion items={HOME_SERVICES} />
      </section>
    </>
  );
}
