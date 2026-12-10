import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './SvgSprite.jsx';
import { useContent } from '../context/ContentContext.jsx';

function getISTTime() {
  return (
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit'
    }).format(new Date()) + ' IST'
  );
}

export function Footer({ small = false }) {
  const { content } = useContent();
  const { email, whatsappUrl, linkedinUrl, githubUrl, footer } = content.global;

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
      await navigator.clipboard.writeText(email);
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
    if (window.__mkLenis) {
      window.__mkLenis.scrollTo(0);
    } else {
      window.scrollTo({
        top: 0,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }
  };

  const year = new Date().getFullYear();

  const socialAndBase = (
    <>
      <div className="social reveal">
        {!small && <Link to="/contact">{footer.startProjectLabel}</Link>}
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={githubUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
      <div className="base reveal-text">
        <span>© <span id="year">{year}</span> {footer.copyrightName}</span>
        <span>{footer.locationText} <time>{timeStr}</time></span>
        <a href="#top" onClick={scrollTop}>{footer.backToTopLabel}</a>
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
      <img
        className="post reveal-fade"
        src={footer.postImage || '/assets/post.webp'}
        width="900"
        height="900"
        alt=""
        loading="lazy"
      />
      <div className="wrap">
        <div className="status reveal-text">{footer.status}</div>
        <h2 className="reveal-text"><Link to="/contact">{footer.heading}<span>.</span></Link></h2>
        <p className="reveal-text">{footer.description}</p>
        <div className="contact reveal">
          <a ref={emailRef} href={`mailto:${email}`} className="email">{email}</a>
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
