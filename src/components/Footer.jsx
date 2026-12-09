import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './SvgSprite.jsx';
import { PROFILE } from '../data/portfolioData.js';

function getISTTime() {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date()) + ' IST';
}

export function Footer({ small = false }) {
  const [timeStr, setTimeStr] = useState(getISTTime);
  const [feedback, setFeedback] = useState('');
  const emailRef = useRef(null);
  const timerRef = useRef(0);

  useEffect(() => {
    const id = setInterval(() => setTimeStr(getISTTime()), 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setFeedback('Email copied');
    } catch {
      if (emailRef.current) {
        const range = document.createRange();
        range.selectNodeContents(emailRef.current);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      setFeedback('Address selected. Copy to clipboard.');
    }
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFeedback(''), 3500);
  };

  const scrollTop = e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const year = new Date().getFullYear();

  const socialAndBase = (
    <>
      <div className="social reveal">
        {!small && <Link to="/contact">Start a project</Link>}
        <a href={PROFILE.whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
      <div className="base reveal-text">
        <span>© <span id="year">{year}</span> {PROFILE.name}</span>
        <span>Kerala, India <time>{timeStr}</time></span>
        <a href="#top" onClick={scrollTop}>Back to top</a>
      </div>
    </>
  );

  if (small) {
    return (
      <footer className="smallfoot">
        <div className="wrap">{socialAndBase}</div>
      </footer>
    );
  }

  return (
    <footer id="contact">
      <img className="post reveal-fade" src="/assets/post.webp" width="900" height="900" alt="" loading="lazy" />
      <div className="wrap">
        <div className="status reveal-text">Available for projects worldwide</div>
        <h2 className="reveal-text"><Link to="/contact">Let’s talk<span>.</span></Link></h2>
        <p className="reveal-text">Tell me what you’re building, your timeline and where you need help.</p>
        <div className="contact reveal">
          <a ref={emailRef} href={`mailto:${PROFILE.email}`} className="email">{PROFILE.email}</a>
          <button type="button" className="copy" aria-label="Copy email address" title="Copy email address" onClick={copyEmail}>
            <Icon name="copy" />
          </button>
          <span role="status" className="feedback">{feedback}</span>
        </div>
        {socialAndBase}
      </div>
    </footer>
  );
}
