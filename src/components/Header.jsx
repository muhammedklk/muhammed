import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from './SvgSprite.jsx';
import { useContent } from '../context/ContentContext.jsx';

export function Header() {
  const { pathname } = useLocation();
  const { content } = useContent();
  const { siteName, signatureImage, navItems, navCtaLabel } = content.global;

  const [stuck, setStuck] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onClick = e => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const onKey = e => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        menuRef.current?.focus();
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const isCurrent = to => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(to + '/');
  };

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className={`wrap${stuck ? ' stuck' : ''}`}>
        <Link to="/" className="logo" aria-label={`${siteName}, home`}>
          <img src={signatureImage || '/assets/signature.svg'} alt={siteName} />
        </Link>
        <nav id="nav" aria-label="Primary" className={menuOpen ? 'show' : ''}>
          {navItems.map(item => (
            <Link key={item.to} to={item.to} aria-current={isCurrent(item.to) ? 'page' : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="end">
          <Link className="pill talk" to="/contact">
            {navCtaLabel} <Icon name="chat" />
          </Link>
          <button
            ref={menuRef}
            className="menu"
            type="button"
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            aria-controls="nav"
            onClick={() => setMenuOpen(o => !o)}
          >
            <i />
            <i />
          </button>
        </div>
      </header>
    </>
  );
}
