import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/SvgSprite.jsx';
import { PROFILE } from '../data/portfolioData.js';

export function ContactPage() {
  const [feedback, setFeedback] = useState('');
  const [note, setNote] = useState('Review your message in the app before sending.');
  const emailRef = useRef(null);
  const timerRef = useRef(0);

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

  const handleSubmit = event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const subject = 'Project enquiry — ' + fields.get('service');
    const phone = String(fields.get('phone') || '').trim();
    const message =
      'Hi Muhammed,\n\n' +
      String(fields.get('details') || '').trim() +
      '\n\n' +
      String(fields.get('name') || '').trim() +
      '\n' +
      String(fields.get('email') || '').trim() +
      (phone ? '\n' + phone : '');
    const wa = event.nativeEvent?.submitter?.value === 'whatsapp';
    const url = wa
      ? `${PROFILE.whatsappUrl}?text=${encodeURIComponent(subject + '\n\n' + message)}`
      : `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    if (wa) window.open(url, '_blank', 'noopener,noreferrer');
    else window.location.href = url;
    setNote(
      wa
        ? 'Review your draft in WhatsApp before sending.'
        : 'Send from your email app. If it didn’t open, copy the address above and paste your brief into a new email.'
    );
  };

  return (
    <section className="wrap contact-grid">
      <div className="write">
        <div className="status reveal-text">Available for projects worldwide</div>
        <div className="reveal-text">
          <h1 className="display">Get in touch<span className="dot">.</span></h1>
        </div>
        <p className="reveal-text">Tell me what you’re building and when you’d like to launch.</p>
        <div className="contact reveal">
          <a ref={emailRef} href={`mailto:${PROFILE.email}`} className="email">{PROFILE.email}</a>
          <button type="button" className="copy" aria-label="Copy email address" onClick={copyEmail}>
            <Icon name="copy" />
          </button>
          <span role="status" className="feedback">{feedback}</span>
        </div>

        <form className="reveal" onSubmit={handleSubmit}>
          <div className="pair">
            <label>
              Your name
              <input name="name" autoComplete="name" required maxLength={80} />
            </label>
            <label>
              Email address
              <input type="email" name="email" autoComplete="email" required maxLength={150} />
            </label>
          </div>
          <div className="pair">
            <label>
              Mobile number
              <input type="tel" name="phone" autoComplete="tel" inputMode="tel" maxLength={25} />
            </label>
            <label>
              What do you need?
              <select name="service">
                <option>UI/UX design</option>
                <option>Website design</option>
                <option>Front-end development</option>
                <option>Dashboard redesign</option>
                <option>Design and development</option>
                <option>Other enquiry</option>
              </select>
            </label>
          </div>
          <label>
            Project details
            <textarea
              name="details"
              required
              rows="3"
              maxLength={1200}
              placeholder="Goals, timeline and any links you’d like to share"
            />
          </label>
          <div className="actions">
            <button className="pill" type="submit" value="email">Open email draft</button>
            <button type="submit" value="whatsapp" className="textlink">Use WhatsApp</button>
          </div>
          <p className="note" aria-live="polite">{note}</p>
        </form>
      </div>

      <div className="picture reveal">
        <img src="/assets/post.webp" alt="" width="900" height="900" />
      </div>
    </section>
  );
}
