import { Link } from 'react-router-dom';
import { Icon } from '../components/SvgSprite.jsx';
import { useContent } from '../context/ContentContext.jsx';

export function AboutPage() {
  const { content } = useContent();
  const { global, about } = content;

  return (
    <>
      <section className="wrap block split about-intro">
        <div className="photo reveal">
          <img src={about.portraitImage || '/assets/portrait.webp'} width="1100" height="1100" loading="lazy" alt={global.siteName} />
        </div>
        <div className="bio">
          <div className="mini reveal-text">
            <img src={global.markImage || '/assets/mark.svg'} alt="" />{about.badge}
          </div>
          <div className="reveal-text">
            <h1 className="display">{about.heading}<span className="dot">.</span></h1>
          </div>
          <p className="reveal-text">{about.paragraph1}</p>
          <p className="reveal-text">{about.paragraph2}</p>
          <div className="actions reveal">
            <Link className="pill" to="/contact">{about.ctaLabel}</Link>
            <a className="cv" href={global.cvUrl || '/assets/Muhammed-K-CV.pdf'} download="Muhammed-K-CV.pdf">
              <Icon name="download" />{about.cvLabel}
            </a>
          </div>
        </div>
      </section>

      <section className="wrap split block">
        <div className="split-head">
          <h2 className="reveal-text">{about.experienceHeading}</h2>
          <img className="section-icon reveal" src={about.experienceIcon || '/assets/experience.png'} width="512" height="512" loading="lazy" alt="" />
        </div>
        <div className="entries">
          {about.experience.map((item, idx) => (
            <section key={`${item.company}-${idx}`} className="reveal">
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
          <h2 className="reveal-text">{about.educationHeading}</h2>
          <img className="section-icon reveal" src={about.educationIcon || '/assets/education.png'} width="512" height="512" loading="lazy" alt="" />
        </div>
        <div className="entries">
          {about.education.map((ed, idx) => (
            <section key={`${ed.title}-${idx}`} className="reveal">
              <small>{ed.period}</small>
              <h3>{ed.title}</h3>
            </section>
          ))}
        </div>
      </section>

      <section className="wrap block split" id="tools">
        <div>
          <h2 className="reveal-text">{about.toolsHeading}</h2>
          <p className="reveal-text">{about.toolsDescription}</p>
        </div>
        <div className="tools-groups">
          {about.toolGroups.map((group, gi) => (
            <section key={`${group.title}-${gi}`} className="tool-group reveal">
              <h3>{group.title}</h3>
              <div className="tools-list">
                {group.items.map((tool, ti) => (
                  <span key={`${tool.id}-${ti}`} className="tool" data-id={tool.id}>
                    <span className="tool-ico">
                      <img src={tool.icon || `/assets/tools/${tool.id}.svg`} alt="" width="18" height="18" loading="lazy" />
                    </span>
                    {tool.label}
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
