import { useEffect, useRef, useState } from 'react';
import { Icon } from '../components/SvgSprite.jsx';
import { useContent } from '../context/ContentContext.jsx';

export function ContactPage() {
  const { content } = useContent();
  const { global, contact } = content;

  const [feedback, setFeedback] = useState('');
  const [note, setNote] = useState(contact.note || 'Review your message in the app before sending.');
  const emailRef = useRef(null);
  const timerRef = useRef(0);

  useEffect(() => {
    setNote(contact.note || 'Review your message in the app before sending.');
  }, [contact.note]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(global.email);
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
      `Hi ${global.siteName.split(' ')[0] || 'Muhammed'},\n\n` +
      String(fields.get('details') || '').trim() +
      '\n\n' +
      String(fields.get('name') || '').trim() +
      '\n' +
      String(fields.get('email') || '').trim() +
      (phone ? '\n' + phone : '');
    const wa = event.nativeEvent?.submitter?.value === 'whatsapp';
    const url = wa
      ? `${global.whatsappUrl}?text=${encodeURIComponent(subject + '\n\n' + message)}`
      : `mailto:${global.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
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
        <div className="status reveal-text">{contact.status}</div>
        <div className="reveal-text">
          <h1 className="display">{contact.heading}<span className="dot">.</span></h1>
        </div>
        <p className="reveal-text">{contact.intro}</p>
        <div className="contact reveal">
          <a ref={emailRef} href={`mailto:${global.email}`} className="email">{global.email}</a>
          <button type="button" className="copy" aria-label="Copy email address" onClick={copyEmail}>
            <Icon name="copy" />
          </button>
          <span role="status" className="feedback">{feedback}</span>
        </div>

        <form className="reveal" onSubmit={handleSubmit}>
          <div className="pair">
            <label>
              {contact.nameLabel}
              <input name="name" autoComplete="name" required maxLength={80} />
            </label>
            <label>
              {contact.emailLabel}
              <input type="email" name="email" autoComplete="email" required maxLength={150} />
            </label>
          </div>
          <div className="pair">
            <label>
              {contact.phoneLabel}
              <input type="tel" name="phone" autoComplete="tel" inputMode="tel" maxLength={25} />
            </label>
            <label>
              {contact.needLabel}
              <select name="service">
                {(contact.serviceOptions || []).map((opt, idx) => (
                  <option key={`${opt}-${idx}`}>{opt}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            {contact.detailsLabel}
            <textarea
              name="details"
              required
              rows="3"
              maxLength={1200}
              placeholder={contact.detailsPlaceholder}
            />
          </label>
          <div className="actions">
            <button className="pill" type="submit" value="email">{contact.emailBtnLabel}</button>
            <button type="submit" value="whatsapp" className="textlink">{contact.waBtnLabel}</button>
          </div>
          <p className="note" aria-live="polite">{note}</p>
        </form>
      </div>

      <div className="picture reveal">
        <img src={contact.pictureImage || '/assets/post.webp'} alt="" width="900" height="900" />
      </div>
    </section>
  );
}
