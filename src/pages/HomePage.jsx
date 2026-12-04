import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, Download, PenTool, Monitor, Settings, ArrowUpRight } from 'lucide-react';
import ArrowIcon from '../components/ArrowIcon';
import ProjectCard from '../components/ProjectCard';
import TechMarquee, { TECH_ITEMS } from '../components/TechMarquee';

import { usePortfolio } from '../context/PortfolioContext';
import '../styles/hero.css';
import '../styles/projects.css';
import '../styles/faq.css';
import './home.css';

// Custom animated +/× icon
function FaqToggleIcon({ isOpen }) {
  return (
    <span className={`faq-icon ${isOpen ? 'faq-icon--open' : ''}`} aria-hidden="true">
      <span className="faq-icon__line faq-icon__line--h" />
      <span className="faq-icon__line faq-icon__line--v" />
    </span>
  );
}

// FAQ Accordion Item wrapped in individual scroll reveal
function FAQItem({ item, isOpen, onToggle }) {
  return (
    <div className="reveal-card">
      <div className={`faq-ref-item ${isOpen ? 'open' : ''}`}>
        <button
          type="button"
          className="faq-ref-trigger"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={`${item.id}-collapse`}
          id={`${item.id}-trigger`}
        >
          <span className="faq-ref-question">{item.question}</span>
          <div className="faq-ref-bubble" aria-hidden="true">
            <FaqToggleIcon isOpen={isOpen} />
          </div>
        </button>
        <div
          id={`${item.id}-collapse`}
          className="faq-ref-collapse"
          role="region"
          aria-labelledby={`${item.id}-trigger`}
        >
          <div className="faq-ref-inner">
            <p className="faq-ref-answer">{item.answer}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Editorial statement with inline image chips — zero React re-renders on scroll
function InlineImageStatement({ aboutSnippet }) {
  const containerRef = useRef(null);
  const wordRefs = useRef([]);

  const s = aboutSnippet || {};
  const segments = [
    { type: 'text', content: s.text1 || "Design isn't just what I do —" },
    { type: 'image', src: s.chip1 || '/assets/portrait-burgundy.png', alt: 'Portrait', label: 'Designer' },
    { type: 'text', content: s.text2 || "it's how I think. I'm" },
    { type: 'image', src: s.chip2 || '/assets/mockup-nadvora-monitor.png', alt: 'Nadvora project', label: 'Work' },
    { type: 'text', content: s.text3 || "Muhammed K, a product designer & front-end developer who believes" },
    { type: 'image', src: s.chip3 || '/assets/mockup-styleora.jpg', alt: 'Styleora project', label: 'Work' },
    { type: 'text', content: s.text4 || "great products start with" },
    { type: 'image', src: s.chip4 || '/assets/mockup-mahora-mobile.png', alt: 'Mahora project', label: 'Work' },
    { type: 'text', content: s.text5 || "understanding people, not pixels." },
  ];

  // Precompute flat character indices once per render
  const { renderedSegments, totalChars } = React.useMemo(() => {
    let charCounter = 0;
    const mapped = segments.map((seg) => {
      if (seg.type === 'image') return seg;
      const words = seg.content.split(' ').map((word) => {
        const startIdx = charCounter;
        charCounter += word.length + 1;
        return { word, startIdx };
      });
      return { type: 'text', words };
    });
    return { renderedSegments: mapped, totalChars: charCounter };
  }, [s.text1, s.text2, s.text3, s.text4, s.text5, s.chip1, s.chip2, s.chip3, s.chip4]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const spread = 24;
    let isVisible = false;
    let rafId = null;

    const updateColors = () => {
      rafId = null;
      const rect = el.getBoundingClientRect();
      const windowH = window.innerHeight;
      const start = windowH * 0.9;
      const end = -windowH * 0.15;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      const activePos = progress * (totalChars + spread);

      wordRefs.current.forEach((node) => {
        if (!node) return;
        const idx = Number(node.dataset.charIndex || 0);
        const raw = Math.min(1, Math.max(0, (activePos - idx) / spread));
        const smooth = raw * raw * (3 - 2 * raw);
        const val = Math.round(180 - 168 * smooth);
        node.style.color = `rgb(${val},${val},${val})`;
      });
    };

    const scheduleUpdate = () => {
      if (!isVisible || rafId !== null) return;
      rafId = requestAnimationFrame(updateColors);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          scheduleUpdate();
          window.addEventListener('scroll', scheduleUpdate, { passive: true });
        } else {
          window.removeEventListener('scroll', scheduleUpdate);
        }
      },
      { rootMargin: '120px 0px 120px 0px', threshold: 0 }
    );

    observer.observe(el);
    // Initial paint pass
    updateColors();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [totalChars]);

  wordRefs.current = [];
  let wordRefIdx = 0;

  return (
    <h2 className="about-editorial-statement" ref={containerRef}>
      {renderedSegments.map((seg, segIdx) => {
        if (seg.type === 'image') {
          return (
            <span key={`img-${segIdx}`} className="about-inline-img-chip" aria-hidden="true">
              <img src={seg.src} alt={seg.alt} className="about-inline-chip-img" loading="lazy" />
            </span>
          );
        }
        return (
          <span key={`txt-${segIdx}`}>
            {seg.words.map((item, wi) => {
              const refIndex = wordRefIdx++;
              return (
                <span
                  key={wi}
                  ref={(node) => {
                    wordRefs.current[refIndex] = node;
                  }}
                  data-char-index={item.startIdx}
                  style={{
                    color: 'rgb(180,180,180)',
                    display: 'inline-block',
                    whiteSpace: 'nowrap',
                    marginRight: '0.28em',
                  }}
                >
                  {item.word}
                </span>
              );
            })}
          </span>
        );
      })}
    </h2>
  );
}

const HERO_TECH_BADGES = [
  { id: 'figma', className: 'hero-squircle--left-1', rotate: -38, floatY: '-7px', duration: '5s', delay: '0s' },
  { id: 'reactjs', className: 'hero-squircle--left-2', rotate: -34, floatY: '7px', duration: '5.8s', delay: '0.4s' },
  { id: 'bootstrap', className: 'hero-squircle--left-3', rotate: -42, floatY: '-6px', duration: '5.4s', delay: '0.8s' },
  { id: 'html5', className: 'hero-squircle--right-1', rotate: 36, floatY: '-7px', duration: '5.2s', delay: '0.2s' },
  { id: 'css3', className: 'hero-squircle--right-2', rotate: 38, floatY: '8px', duration: '6s', delay: '0.7s' },
  { id: 'javascript', className: 'hero-squircle--right-3', rotate: 40, floatY: '-6px', duration: '5.5s', delay: '1.1s' },
];

const GREETING_PHRASES = [
  { prefix: 'Hai, Iam ', highlight: 'Muhammed K' },
  { prefix: 'Iam a ', highlight: 'UI/UX Designer' },
  { prefix: 'Iam a ', highlight: 'Front-End Developer' },
];

// Isolated typing pill component so typing never re-renders the whole page
const HeroStatusPill = React.memo(function HeroStatusPill() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  const currentPhrase = GREETING_PHRASES[phraseIndex];
  const fullGreeting = currentPhrase.prefix + currentPhrase.highlight;

  useEffect(() => {
    let timeout;
    if (!isDeleting && typedCount < fullGreeting.length) {
      timeout = setTimeout(() => setTypedCount((c) => c + 1), 70);
    } else if (!isDeleting && typedCount === fullGreeting.length) {
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && typedCount > 0) {
      timeout = setTimeout(() => setTypedCount((c) => c - 1), 36);
    } else if (isDeleting && typedCount === 0) {
      timeout = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((idx) => (idx + 1) % GREETING_PHRASES.length);
      }, 300);
    }
    return () => clearTimeout(timeout);
  }, [typedCount, isDeleting, fullGreeting.length]);

  const typedPrefix = fullGreeting.slice(0, Math.min(typedCount, currentPhrase.prefix.length));
  const typedName = typedCount > currentPhrase.prefix.length
    ? fullGreeting.slice(currentPhrase.prefix.length, typedCount)
    : '';

  return (
    <div className="hero-status-pill" aria-label={fullGreeting}>
      <span className="hero-status-icon-circle" aria-hidden="true">
        <Settings size={14} strokeWidth={2} />
      </span>
      <span className="hero-status-text">
        <span>{typedPrefix}</span>
        <span className="hero-status-name">{typedName}</span>
        <span className="hero-typing-cursor" aria-hidden="true" />
      </span>
    </div>
  );
});

export default function HomePage() {
  const { personalInfo, projects, faqItems, homeContent } = usePortfolio();
  const [openFaqId, setOpenFaqId] = useState(null);

  const featuredList = (projects || []).filter(p => p.featured);
  const featuredProjects = featuredList.length > 0 ? featuredList : (projects || []).slice(0, 4);

  const hero = homeContent?.hero || {};
  const aboutSnip = homeContent?.aboutSnippet || {};
  const servSec = homeContent?.servicesSection || {};
  const worksSec = homeContent?.worksSection || {};
  const faqSec = homeContent?.faqSection || {};

  useEffect(() => {
    document.title = 'MUHAMMED K — UI/UX Designer & Front-End Developer Portfolio';
  }, []);

  const toggleFaq = (id) => setOpenFaqId((prev) => (prev === id ? null : id));

  const renderSquircleGroup = (badges) =>
    badges.map((badge) => {
      const tech = TECH_ITEMS.find((item) => item.id === badge.id);
      if (!tech) return null;
      return (
        <div
          key={badge.id}
          className={`hero-squircle ${badge.className}`}
          style={{
            '--squircle-rot': `${badge.rotate}deg`,
            '--squircle-float-y': badge.floatY,
            '--squircle-dur': badge.duration,
            '--squircle-delay': badge.delay,
          }}
          title={tech.name}
        >
          <span
            className="hero-squircle-inner"
            style={{ transform: `rotate(${-badge.rotate}deg)` }}
          >
            {tech.icon}
          </span>
        </div>
      );
    });

  return (
    <>
      {/* ============================
          HERO SECTION — CLEAN EDITORIAL WITH FLOATING DESIGN & CODE ICONS
      ============================ */}
      <section className="hero-wrapper" aria-label="Hero">
        {/* 6 Floating Tilted Squircle Official Brand Logos (3 Left, 3 Right) */}
        <div className="hero-floating-icons" aria-hidden="true">
          <div className="hero-floating-group hero-floating-group--left">
            {renderSquircleGroup(HERO_TECH_BADGES.slice(0, 3))}
          </div>
          <div className="hero-floating-group hero-floating-group--right">
            {renderSquircleGroup(HERO_TECH_BADGES.slice(3, 6))}
          </div>
        </div>

        <div className="hero-stage-card">
          <div className="container">
            <div className="hero-simple-content reveal-blur">
              {/* Isolated Typing Pill Badge */}
              <HeroStatusPill />

              {/* Main Heading */}
              <h1 className="hero-main-title">
                <span className="title-line">Creating bold visual</span>
                <span className="title-line">narratives that inspire</span>
                <span className="title-line">
                  and <span className="hero-title-accent">engage.</span>
                </span>
              </h1>

              {/* Subtitle */}
              <p className="hero-description">
                {(hero.subtext && !hero.subtext.startsWith('I blend human-centered design'))
                  ? hero.subtext
                  : 'Transforming ideas into intuitive interfaces that elevate brands and engage users.'}
              </p>

              {/* Single Dark CTA Button */}
              <div className="hero-actions-group">
                <Link to="/contact" className="hero-talk-btn" id="hero-cta-btn">
                  <span>{hero.ctaText || "Let's Talk"}</span>
                  <ArrowUpRight size={17} strokeWidth={2} className="hero-talk-arrow" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================
          ABOUT SECTION — SIMPLE EDITORIAL
      ============================ */}
      <section className="about-editorial-section" id="about-preview" aria-label="About Muhammed K">
        <div className="container">
          <div className="about-editorial-wrap text-center reveal-blur">
            <span className="about-editorial-eyebrow">{aboutSnip.tag || '( ABOUT )'}</span>
            <InlineImageStatement aboutSnippet={aboutSnip} />
            <div className="about-editorial-actions">
              <Link to="/about" className="btn-talk-dark" id="about-read-story-btn">
                <span>{aboutSnip.readStoryText || 'Read Full Story'}</span>
                <ArrowIcon size={14} />
              </Link>
              <a
                href={personalInfo.cvPath}
                download="MuhammedK-CV.pdf"
                className="about-btn-resume"
                id="about-download-cv-btn"
              >
                <Download size={15} />
                <span>{aboutSnip.downloadCvText || 'DOWNLOAD CV'}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ============================
          SERVICES SECTION — INDIVIDUAL CARD REVEALS
      ============================ */}
      <section className="services-section" id="services" aria-label="How Can I Assist You">
        <div className="container">
          <div className="services-header text-center reveal-blur">
            <span className="section-tag-editorial">{servSec.tag || '( SERVICES )'}</span>
            <h2 className="services-main-headline">
              {(() => {
                const hl = servSec.headline || 'Crafting Intuitive Products Across Every Dimension.';
                if (hl.includes('Every Dimension')) {
                  const prefix = hl.replace(/\.?\s*Every Dimension\.?/i, '').trim();
                  return (
                    <>
                      {prefix}{' '}
                      <span className="services-headline-accent">Every Dimension</span>.
                    </>
                  );
                }
                return hl;
              })()}
            </h2>
            <p className="services-main-desc">
              {servSec.subtitle || 'I create intuitive digital experiences through human-centered UI/UX design, modern web development, and front-end engineering solutions.'}
            </p>
          </div>

          <div className="row g-4">
            {((servSec.cards && servSec.cards.length > 0) ? servSec.cards : [
              {
                number: "01",
                theme: "theme-violet",
                category: "Interface & Systems",
                title: "UI/UX Design",
                tags: ["Figma Systems", "User Research", "Interactive Prototypes", "Design Handoff"],
                linkText: "EXPLORE DESIGN WORKS",
                linkUrl: "/works"
              },
              {
                number: "02",
                theme: "theme-blue",
                category: "Visual & Responsive",
                title: "Web Design",
                tags: ["Responsive Layouts", "Micro-Animations", "Design Tokens", "Brand Direction"],
                linkText: "EXPLORE WEB PROJECTS",
                linkUrl: "/works"
              },
              {
                number: "03",
                theme: "theme-emerald",
                category: "Code & 3D Engineering",
                title: "Frontend Development",
                tags: ["React.js Apps", "Three.js / WebGL", "Modern CSS3", "Performance & SEO"],
                linkText: "START A PROJECT",
                linkUrl: "/contact"
              }
            ]).map((card, idx) => {
              const icons = [PenTool, Monitor, Code2];
              const Icon = icons[idx % icons.length] || PenTool;
              const delayClass = idx % 3 === 1 ? 'reveal-card--d1' : idx % 3 === 2 ? 'reveal-card--d2' : '';
              return (
                <div key={idx} className={`col-lg-4 col-md-6 col-12 reveal-card ${delayClass}`.trim()}>
                  <div className={`service-bento-card ${card.theme || 'theme-violet'}`}>
                    <div className="service-bento-top">
                      <div className="service-glyph-box">
                        <Icon size={22} />
                      </div>
                      <span className="service-badge-pill">{card.number}</span>
                    </div>
                    <div className="service-bento-content">
                      <span className="service-category-tag">{card.category}</span>
                      <h3 className="service-bento-title">{card.title}</h3>
                    </div>
                    <div className="service-bento-tags">
                      {(card.tags || []).map((tag, ti) => (
                        <span key={ti} className="service-subtag">{tag}</span>
                      ))}
                    </div>
                    <div className="service-bento-footer">
                      <Link to={card.linkUrl || '/works'} className="service-bento-link">
                        <span>{card.linkText || 'EXPLORE'}</span>
                        <ArrowIcon size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================
          TECH STACK MARQUEE (Right to Left)
      ============================ */}
      <TechMarquee />

      {/* ============================
          FEATURED WORKS — INDIVIDUAL CARD REVEALS
      ============================ */}
      <section className="featured-works-section" id="works-preview" aria-label="Selected Works">
        <div className="container">
          <div className="row align-items-end works-header-row reveal-blur">
            <div className="col-lg-9 col-md-12">
              <span className="section-tag-editorial">{worksSec.tag || '( SELECTED WORKS )'}</span>
              <h2 className="works-headline">
                {(worksSec.headline || 'Selected Works & Case Studies.').replace('Case Studies', '')}
                <span className="works-headline-accent">Case Studies</span>.
              </h2>
              <p className="works-sub-description">
                {worksSec.subtitle || 'A curated collection of commercial UI/UX designs and digital systems.'}
              </p>
            </div>
            <div className="col-lg-3 col-md-12 d-flex justify-content-lg-end align-items-end mt-4 mt-lg-0">
              <Link to="/works" className="works-all-btn" id="all-works-link">
                <span>{worksSec.buttonText || 'EXPLORE ALL WORKS'}</span>
                <ArrowIcon size={18} className="works-btn-arrow" />
              </Link>
            </div>
          </div>

          {/* 2-Column Showcase Grid */}
          <div className="row g-4 works-gallery-grid">
            {featuredProjects.map((project, idx) => (
              <div key={project.id} className="col-lg-6 col-12">
                <ProjectCard project={project} index={idx} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================
          FAQ SECTION — INDIVIDUAL CARD REVEALS
      ============================ */}
      <section className="faq-ref-section" id="faq" aria-label="Frequently asked questions">
        <div className="container">
          <div className="faq-ref-header reveal-blur">
            <span className="section-tag-editorial">{faqSec.tag || '( FAQ )'}</span>
            <h2 className="faq-ref-headline">{faqSec.headline || 'Frequently Asked Questions.'}</h2>
            <p className="faq-ref-sub">{faqSec.subtitle || 'Everything you need to know before kicking off a project together.'}</p>
          </div>

          <div className="faq-ref-list">
            {faqItems.map((item) => (
              <FAQItem
                key={item.id}
                item={item}
                isOpen={openFaqId === item.id}
                onToggle={() => toggleFaq(item.id)}
              />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
