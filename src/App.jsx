import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useMatch } from 'react-router-dom';
import { MotionProvider, useMotion } from './context/MotionContext.jsx';
import { AudioProvider } from './context/AudioContext.jsx';
import { useScrollReveal } from './hooks/useScrollReveal.js';
import { SvgSprite } from './components/SvgSprite.jsx';
import { Preloader } from './components/Preloader.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { ChatAgent } from './components/ChatAgent.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { WorksPage } from './pages/WorksPage.jsx';
import { ProjectPage } from './pages/ProjectPage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { ServicesPage } from './pages/ServicesPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { PROJECTS } from './data/portfolioData.js';

function PortfolioShell({ preDone }) {
  const { pathname, hash } = useLocation();
  const { reduced } = useMotion();
  const projectMatch = useMatch('/works/:slug');

  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const isContact = cleanPath === '/contact';

  useEffect(() => {
    let bodyClass = 'inner works-page';
    let title = 'Muhammed K — UI/UX Designer & Front-End Developer';
    let desc = 'UI/UX design and front-end development by Muhammed K in Kerala, India. Selected websites, dashboards and e-commerce projects.';

    if (cleanPath === '/') {
      bodyClass = 'home';
    } else if (cleanPath === '/works') {
      bodyClass = 'inner works-page';
      title = 'Works — Muhammed K';
      desc = 'Six selected projects across hospitality, travel, personal finance, events and e-commerce.';
    } else if (projectMatch?.params?.slug) {
      const p = PROJECTS.find(item => item.slug === projectMatch.params.slug);
      bodyClass = 'inner works-page';
      if (p) {
        title = `${p.name} — Muhammed K`;
        desc = `${p.headline}. ${p.category} by Muhammed K.`;
      }
    } else if (cleanPath === '/about') {
      bodyClass = 'inner about-page';
      title = 'About — Muhammed K';
      desc = 'Meet Muhammed K, a UI/UX designer and front-end developer based in Kerala, India.';
    } else if (cleanPath === '/services') {
      bodyClass = 'inner services-page';
      title = 'Services — Muhammed K';
      desc = 'UI/UX design, websites, dashboard redesign and front-end development. See the process and deliverables.';
    } else if (cleanPath === '/contact') {
      bodyClass = 'inner contact-page';
      title = 'Contact — Muhammed K';
      desc = 'Send a project brief to Muhammed K via email or WhatsApp.';
    }

    document.body.id = 'top';
    document.body.className = bodyClass;
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [cleanPath, projectMatch]);

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, [cleanPath, hash, reduced]);

  useScrollReveal(cleanPath, preDone);

  return (
    <>
      <SvgSprite />
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/works" element={<WorksPage />} />
          <Route path="/works/:slug" element={<ProjectPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer key={cleanPath} small={isContact} />
      <ChatAgent />
    </>
  );
}

export default function App() {
  const [preDone, setPreDone] = useState(() => document.documentElement.classList.contains('no-pre'));

  return (
    <MotionProvider>
      <AudioProvider>
        <BrowserRouter>
          <Preloader onLift={() => setPreDone(true)} />
          <PortfolioShell preDone={preDone} />
        </BrowserRouter>
      </AudioProvider>
    </MotionProvider>
  );
}
