import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useMatch } from 'react-router-dom';
import { ContentProvider, useContent } from './context/ContentContext.jsx';
import { MotionProvider, useMotion } from './context/MotionContext.jsx';
import { AudioProvider } from './context/AudioContext.jsx';
import { useScrollReveal } from './hooks/useScrollReveal.js';
import { useLenis } from './hooks/useLenis.js';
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

const AdminPage = lazy(() => import('./pages/AdminPage.jsx'));

function PortfolioShell({ preDone }) {
  const { pathname, hash } = useLocation();
  const { reduced } = useMotion();
  const { content, version } = useContent();
  const projectMatch = useMatch('/works/:slug');

  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const isAdmin = cleanPath === '/admin' || cleanPath.startsWith('/admin/');
  const isContact = cleanPath === '/contact';
  const lenisRef = useLenis({ disabled: isAdmin, preDone });

  useEffect(() => {
    const siteName = content.global.siteName || 'Muhammed K';
    const roleTitle = content.global.roleTitle || 'UI/UX Designer & Front-End Developer';
    let bodyClass = 'inner works-page';
    let title = `${siteName} — ${roleTitle}`;
    let desc = 'UI/UX design and front-end development by Muhammed K in Kerala, India. Selected websites, dashboards and e-commerce projects.';

    if (isAdmin) {
      bodyClass = 'admin-page';
      title = `Admin Studio — ${siteName}`;
      desc = 'Real-time portfolio content and media manager.';
    } else if (cleanPath === '/') {
      bodyClass = 'home';
    } else if (cleanPath === '/works') {
      bodyClass = 'inner works-page';
      title = `Works — ${siteName}`;
      desc = 'Six selected projects across hospitality, travel, personal finance, events and e-commerce.';
    } else if (projectMatch?.params?.slug) {
      const p = (content.works.projects || []).find(item => item.slug === projectMatch.params.slug);
      bodyClass = 'inner works-page';
      if (p) {
        title = `${p.name} — ${siteName}`;
        desc = `${p.headline}. ${p.category} by ${siteName}.`;
      }
    } else if (cleanPath === '/about') {
      bodyClass = 'inner about-page';
      title = `About — ${siteName}`;
      desc = `Meet ${siteName}, a UI/UX designer and front-end developer based in Kerala, India.`;
    } else if (cleanPath === '/services') {
      bodyClass = 'inner services-page';
      title = `Services — ${siteName}`;
      desc = 'UI/UX design, websites, dashboard redesign and front-end development. See the process and deliverables.';
    } else if (cleanPath === '/contact') {
      bodyClass = 'inner contact-page';
      title = `Contact — ${siteName}`;
      desc = `Send a project brief to ${siteName} via email or WhatsApp.`;
    }

    document.body.id = 'top';
    document.body.className = bodyClass;
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
  }, [cleanPath, isAdmin, projectMatch, content.global.siteName, content.global.roleTitle, content.works.projects]);

  useEffect(() => {
    if (isAdmin) {
      window.scrollTo(0, 0);
      return;
    }
    const lenis = lenisRef.current;
    if (hash) {
      const id = hash.slice(1);
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (!el) return;
        if (lenis) lenis.scrollTo(el, { offset: -96 });
        else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      });
    } else {
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
      window.scrollTo(0, 0);
    }
  }, [cleanPath, hash, reduced, isAdmin, lenisRef]);

  useScrollReveal(isAdmin ? 'admin' : cleanPath, preDone, version);

  if (isAdmin) {
    return (
      <Suspense fallback={<div className="adm-loading">Loading Admin Studio...</div>}>
        <Routes>
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </Suspense>
    );
  }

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

function RootRouter() {
  const isAdminRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
  const [preDone, setPreDone] = useState(
    () => isAdminRoute || document.documentElement.classList.contains('no-pre')
  );

  useEffect(() => {
    if (isAdminRoute) {
      document.documentElement.classList.remove('pre-lock');
      document.documentElement.classList.add('no-pre');
    }
  }, [isAdminRoute]);

  return (
    <BrowserRouter>
      {!isAdminRoute && <Preloader onLift={() => setPreDone(true)} />}
      <PortfolioShell preDone={preDone} />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <MotionProvider>
        <AudioProvider>
          <RootRouter />
        </AudioProvider>
      </MotionProvider>
    </ContentProvider>
  );
}
