import { Link } from 'react-router-dom';
import { Icon } from '../components/SvgSprite.jsx';
import { PROFILE, TOOL_GROUPS } from '../data/portfolioData.js';

export function AboutPage() {
  return (
    <>
      <section className="wrap block split about-intro">
        <div className="photo reveal">
          <img src="/assets/portrait.webp" width="1100" height="1100" loading="lazy" alt="Muhammed K" />
        </div>
        <div className="bio">
          <div className="mini reveal-text">
            <img src="/assets/mark.svg" alt="" />Kerala, India
          </div>
          <div className="reveal-text">
            <h1 className="display">Hi, I’m Muhammed<span className="dot">.</span></h1>
          </div>
          <p className="reveal-text">
            I’m a UI/UX designer and front-end developer. My favourite moment in a project is opening the first working version on my phone. That’s when I see which labels are too long, which buttons are hard to reach and which steps I can remove.
          </p>
          <p className="reveal-text">
            My work ranges from restaurant menus and music auditions to the tables and forms people use at work every day.
          </p>
          <div className="actions reveal">
            <Link className="pill" to="/contact">Let’s talk</Link>
            <a className="cv" href={PROFILE.cv} download>
              <Icon name="download" />Download CV
            </a>
          </div>
        </div>
      </section>

      <section className="wrap split block">
        <div className="split-head">
          <h2 className="reveal-text">Experience</h2>
          <img className="section-icon reveal" src="/assets/experience.png" width="512" height="512" loading="lazy" alt="" />
        </div>
        <div className="entries">
          {PROFILE.experience.map(item => (
            <section key={item.company} className="reveal">
              <small>{item.period}</small>
              <h3>{item.company}</h3>
              <b>{item.role}</b>
              <p>{item.details}</p>
            </section>
          ))}
        </div>
      </section>

      <section className="wrap split block">
        <div className="split-head">
          <h2 className="reveal-text">Education</h2>
          <img className="section-icon reveal" src="/assets/education.png" width="512" height="512" loading="lazy" alt="" />
        </div>
        <div className="entries">
          {PROFILE.education.map(ed => (
            <section key={ed.title} className="reveal">
              <small>{ed.period}</small>
              <h3>{ed.title}</h3>
            </section>
          ))}
        </div>
      </section>

      <section className="wrap block split" id="tools">
        <div>
          <h2 className="reveal-text">Tools</h2>
          <p className="reveal-text">The design, front-end, AI and shipping tools I use every day.</p>
        </div>
        <div className="tools-groups">
          {TOOL_GROUPS.map(([heading, items]) => (
            <section key={heading} className="tool-group reveal">
              <h3>{heading}</h3>
              <div className="tools-list">
                {items.map(([id, label]) => (
                  <span key={id} className="tool" data-id={id}>
                    <span className="tool-ico">
                      <img src={`/assets/tools/${id}.svg`} alt="" width="18" height="18" loading="lazy" />
                    </span>
                    {label}
                  </span>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
