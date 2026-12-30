import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext.jsx';
import { DEFAULT_CONTENT } from '../data/defaultContent.js';
import { ImageField } from '../components/admin/ImageField.jsx';
import '../styles/admin.css';

const TOKEN_KEY = 'mk_admin_bearer';

const TABS = [
  ['global', 'Global & Footer', '/'],
  ['home', 'Home Page', '/'],
  ['works', 'Works & Projects', '/works'],
  ['about', 'About Page', '/about'],
  ['services', 'Services Page', '/services'],
  ['contact', 'Contact Page', '/contact'],
  ['media', 'Media & Security', '/']
];

const moveItem = (arr, index, dir) => {
  const next = [...arr];
  const target = index + dir;
  if (target < 0 || target >= next.length) return next;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};

export default function AdminPage() {
  const { content, version, syncing, saveContent, resetContent } = useContent();

  const [token, setToken] = useState(() => {
    try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; }
  });
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('home');
  const [draft, setDraft] = useState(() => structuredClone(content));
  const [dirty, setDirty] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [selectedProjIdx, setSelectedProjIdx] = useState(0);
  const [showPreview, setShowPreview] = useState(true);
  const [previewRoute, setPreviewRoute] = useState('/');
  const [toast, setToast] = useState({ msg: '', isError: false });

  const [libraryItems, setLibraryItems] = useState([]);
  const [libraryTargetCb, setLibraryTargetCb] = useState(null);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });

  const iframeRef = useRef(null);
  const autoSaveTimer = useRef(0);
  const toastTimer = useRef(0);
  const editSeqRef = useRef(0);

  const showToast = (msg, isError = false) => {
    setToast({ msg, isError });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast({ msg: '', isError: false }), 3200);
  };

  useEffect(() => {
    const check = async () => {
      try {
        const headers = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await fetch('/api/auth', { headers, credentials: 'include' });
        const data = await res.json();
        setAuthenticated(Boolean(data.authenticated));
      } catch {
        setAuthenticated(false);
      } finally {
        setAuthChecked(true);
      }
    };
    check();
  }, [token]);

  useEffect(() => {
    if (!dirty) {
      setDraft(structuredClone(content));
    }
  }, [content, dirty]);

  useEffect(() => () => {
    clearTimeout(autoSaveTimer.current);
    clearTimeout(toastTimer.current);
  }, []);

  const updateDraft = updater => {
    editSeqRef.current += 1;
    setDraft(prev => {
      const clone = structuredClone(prev);
      updater(clone);
      return clone;
    });
    setDirty(true);
  };

  useEffect(() => {
    if (!authenticated || !autoSave || !dirty) return;
    clearTimeout(autoSaveTimer.current);
    const seq = editSeqRef.current;
    const snapshot = draft;
    autoSaveTimer.current = setTimeout(async () => {
      try {
        await saveContent(snapshot, token);
        if (editSeqRef.current === seq) setDirty(false);
        showToast('Saved & synced live!');
      } catch (err) {
        showToast(err.message || 'Auto-save failed', true);
      }
    }, 1150);
    return () => clearTimeout(autoSaveTimer.current);
  }, [draft, dirty, autoSave, authenticated, saveContent, token]);

  const handlePublish = async () => {
    clearTimeout(autoSaveTimer.current);
    const seq = editSeqRef.current;
    try {
      await saveContent(draft, token);
      if (editSeqRef.current === seq) setDirty(false);
      showToast('Published to MongoDB & synced live!');
    } catch (err) {
      showToast(err.message || 'Publish failed', true);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset ALL portfolio content back to factory defaults in MongoDB?')) return;
    clearTimeout(autoSaveTimer.current);
    try {
      const res = await resetContent(token);
      setDraft(structuredClone(res.content));
      setDirty(false);
      showToast('Restored default portfolio content');
    } catch (err) {
      showToast(err.message || 'Reset failed', true);
    }
  };

  const handleLogin = async e => {
    e.preventDefault();
    setAuthError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok || !data.authenticated) throw new Error(data.error || 'Invalid password');
      if (data.token) {
        try { sessionStorage.setItem(TOKEN_KEY, data.token); } catch {}
        setToken(data.token);
      }
      setAuthenticated(true);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try { sessionStorage.removeItem(TOKEN_KEY); } catch {}
    await fetch('/api/auth', { method: 'DELETE', credentials: 'include' }).catch(() => {});
    setToken('');
    setAuthenticated(false);
  };

  const fetchMediaLibrary = async () => {
    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/media?list=1', { headers, credentials: 'include' });
      const data = await res.json();
      if (res.ok && Array.isArray(data.items)) setLibraryItems(data.items);
    } catch {}
  };

  const openLibrary = cb => {
    fetchMediaLibrary();
    setLibraryTargetCb(() => cb);
  };

  const handleDeleteMedia = async id => {
    if (!window.confirm('Delete this uploaded file from MongoDB?')) return;
    try {
      const headers = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      await fetch(`/api/media?id=${encodeURIComponent(id)}`, { method: 'DELETE', headers, credentials: 'include' });
      fetchMediaLibrary();
      showToast('Deleted media file');
    } catch {
      showToast('Could not delete media', true);
    }
  };

  const handlePasswordChange = async e => {
    e.preventDefault();
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ action: 'change_password', ...pwdForm })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password.');
      setPwdForm({ currentPassword: '', newPassword: '' });
      showToast('Admin password updated in MongoDB!');
    } catch (err) {
      showToast(err.message || 'Failed to update password', true);
    }
  };

  const selectTab = id => {
    setTab(id);
    const meta = TABS.find(t => t[0] === id);
    if (meta && meta[2]) setPreviewRoute(meta[2]);
    if (id === 'media') fetchMediaLibrary();
  };

  const activeProj = useMemo(() => {
    const list = draft.works.projects || [];
    if (!list.length) return null;
    return list[Math.min(selectedProjIdx, list.length - 1)];
  }, [draft.works.projects, selectedProjIdx]);

  if (!authChecked) {
    return <div className="adm-loading">Connecting to Admin Studio...</div>;
  }

  if (!authenticated) {
    return (
      <div className="adm-login-wrap">
        <form className="adm-login-card" onSubmit={handleLogin}>
          <div className="adm-login-top">
            <img src={content.global.markImage || '/assets/mark.svg'} alt="" />
            <strong>{content.global.siteName} · Portfolio CMS</strong>
          </div>
          <h1>Admin Studio</h1>
          <p>Sign in to edit every page, section, project, and image with instant real-time MongoDB sync.</p>
          <label className="adm-field">
            <span>Admin Password</span>
            <div className="adm-pwd-wrap">
              <input
                type={showPassword ? 'text' : 'password'}
                className="adm-input"
                required
                autoFocus
                autoComplete="current-password"
                value={password}
                placeholder="Enter admin password"
                onChange={e => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="adm-pwd-toggle"
                onClick={() => setShowPassword(s => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>
          {authError && <p style={{ color: '#b42318', marginTop: 10, fontSize: '.85rem' }}>{authError}</p>}
          <button
            type="submit"
            className="adm-btn primary"
            disabled={loggingIn}
            style={{ width: '100%', marginTop: 16, minHeight: 44 }}
          >
            {loggingIn ? 'Signing in...' : 'Open Admin Panel'}
          </button>
          <div className="adm-login-foot">
            <Link to="/">← Back to live portfolio</Link>
            <span>MongoDB Real-Time Sync</span>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="adm-shell">
      <div className="adm-topbar">
        <div className="adm-brand">
          <img src={draft.global.markImage || '/assets/mark.svg'} alt="" />
          <strong>Admin Studio</strong>
          <span className={`adm-sync-pill${dirty ? ' dirty' : ''}`}>
            <i />
            {syncing ? 'Syncing to MongoDB...' : dirty ? 'Unsaved changes' : `Live Sync · v${String(version).slice(-5)}`}
          </span>
        </div>

        <div className="adm-top-actions">
          <label className="adm-auto-toggle" title="Automatically publish changes while editing">
            <input type="checkbox" checked={autoSave} onChange={e => setAutoSave(e.target.checked)} />
            Auto-sync Live
          </label>
          <button type="button" className="adm-btn" onClick={() => setShowPreview(s => !s)}>
            {showPreview ? 'Hide Preview' : 'Show Live Preview'}
          </button>
          {dirty && (
            <button
              type="button"
              className="adm-btn"
              onClick={() => { setDraft(structuredClone(content)); setDirty(false); showToast('Changes discarded'); }}
            >
              Discard
            </button>
          )}
          <button type="button" className="adm-btn primary" disabled={syncing} onClick={handlePublish}>
            {syncing ? 'Publishing...' : 'Publish Live'}
          </button>
          <a className="adm-btn" href="/" target="_blank" rel="noopener noreferrer">View Site ↗</a>
          <button type="button" className="adm-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className={`adm-workspace${showPreview ? ' with-preview' : ''}`}>
        <aside className="adm-sidebar">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`adm-tab${tab === id ? ' active' : ''}`}
              onClick={() => selectTab(id)}
            >
              <span>{label}</span>
              <small>{tab === id ? '●' : ''}</small>
            </button>
          ))}

          <div className="adm-side-links">
            <span style={{ fontSize: '.74rem', fontWeight: 600, color: '#788287', paddingInline: 10 }}>PREVIEW ROUTE</span>
            {[['Home', '/'], ['Works', '/works'], ['About', '/about'], ['Services', '/services'], ['Contact', '/contact']].map(([lbl, r]) => (
              <a
                key={r}
                href={r}
                onClick={e => { e.preventDefault(); setShowPreview(true); setPreviewRoute(r); }}
              >
                <span>{lbl}</span>
                <span>{previewRoute === r ? 'Active' : '→'}</span>
              </a>
            ))}
          </div>
        </aside>

        <div className="adm-main">
          {tab === 'global' && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Brand Identity, Navigation &amp; Preloader</h2>
                    <p>Applies live across every route header, title, preloader, and AI chatbot.</p>
                  </div>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Site Name</span>
                    <input className="adm-input" value={draft.global.siteName} onChange={e => updateDraft(d => { d.global.siteName = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Role Title</span>
                    <input className="adm-input" value={draft.global.roleTitle} onChange={e => updateDraft(d => { d.global.roleTitle = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Header CTA Button</span>
                    <input className="adm-input" value={draft.global.navCtaLabel} onChange={e => updateDraft(d => { d.global.navCtaLabel = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Preloader Subtitle</span>
                    <input className="adm-input" value={draft.global.preloaderSub} onChange={e => updateDraft(d => { d.global.preloaderSub = e.target.value; })} />
                  </label>
                </div>
                <label className="adm-check">
                  <input type="checkbox" checked={draft.global.preloaderEnabled !== false} onChange={e => updateDraft(d => { d.global.preloaderEnabled = e.target.checked; })} />
                  Enable opening Pixel CRT Preloader on fresh visits &amp; reloads
                </label>
                <div className="adm-grid-2">
                  <ImageField label="Signature Logo" value={draft.global.signatureImage} defaultValue={DEFAULT_CONTENT.global.signatureImage} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.global.signatureImage = v; })} />
                  <ImageField label="Orange Pixel Mark / Favicon" value={draft.global.markImage} defaultValue={DEFAULT_CONTENT.global.markImage} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.global.markImage = v; })} />
                </div>
                <ImageField label="Downloadable CV / Resume PDF" value={draft.global.cvUrl} defaultValue={DEFAULT_CONTENT.global.cvUrl} token={token} acceptPdf onChange={v => updateDraft(d => { d.global.cvUrl = v; })} />
                <div className="adm-item-list">
                  <span style={{ fontSize: '.8rem', fontWeight: 600 }}>Header Navigation Links</span>
                  {draft.global.navItems.map((nav, i) => (
                    <div key={i} className="adm-grid-2">
                      <input className="adm-input" value={nav.label} placeholder="Label" onChange={e => updateDraft(d => { d.global.navItems[i].label = e.target.value; })} />
                      <input className="adm-input" value={nav.to} placeholder="/route" onChange={e => updateDraft(d => { d.global.navItems[i].to = e.target.value; })} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Contact Handles &amp; Global Footer</h2>
                    <p>Synced to the footer, Contact page, and Portfolio AI Assistant.</p>
                  </div>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Email Address</span>
                    <input className="adm-input" value={draft.global.email} onChange={e => updateDraft(d => { d.global.email = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>WhatsApp Display Number</span>
                    <input className="adm-input" value={draft.global.whatsappNumber} onChange={e => updateDraft(d => { d.global.whatsappNumber = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>WhatsApp URL</span>
                    <input className="adm-input" value={draft.global.whatsappUrl} onChange={e => updateDraft(d => { d.global.whatsappUrl = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>LinkedIn URL</span>
                    <input className="adm-input" value={draft.global.linkedinUrl} onChange={e => updateDraft(d => { d.global.linkedinUrl = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>GitHub URL</span>
                    <input className="adm-input" value={draft.global.githubUrl} onChange={e => updateDraft(d => { d.global.githubUrl = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Footer Location</span>
                    <input className="adm-input" value={draft.global.footer.locationText} onChange={e => updateDraft(d => { d.global.footer.locationText = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Footer Availability Pill</span>
                    <input className="adm-input" value={draft.global.footer.status} onChange={e => updateDraft(d => { d.global.footer.status = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Footer Big Heading</span>
                    <input className="adm-input" value={draft.global.footer.heading} onChange={e => updateDraft(d => { d.global.footer.heading = e.target.value; })} />
                  </label>
                </div>
                <label className="adm-field">
                  <span>Footer Description</span>
                  <input className="adm-input" value={draft.global.footer.description} onChange={e => updateDraft(d => { d.global.footer.description = e.target.value; })} />
                </label>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Copyright Name</span>
                    <input className="adm-input" value={draft.global.footer.copyrightName} onChange={e => updateDraft(d => { d.global.footer.copyrightName = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Start Project Link Text</span>
                    <input className="adm-input" value={draft.global.footer.startProjectLabel} onChange={e => updateDraft(d => { d.global.footer.startProjectLabel = e.target.value; })} />
                  </label>
                </div>
                <ImageField label="Footer Mailbox Artwork" value={draft.global.footer.postImage} defaultValue={DEFAULT_CONTENT.global.footer.postImage} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.global.footer.postImage = v; })} />
              </div>
            </>
          )}

          {tab === 'home' && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Hero Section</h2>
                    <p>Main landing copy, CTA buttons, meadow artwork, and sound/motion toggles.</p>
                  </div>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Status Badge</span>
                    <input className="adm-input" value={draft.home.hero.statusText} onChange={e => updateDraft(d => { d.home.hero.statusText = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Heading Line 1</span>
                    <input className="adm-input" value={draft.home.hero.line1} onChange={e => updateDraft(d => { d.home.hero.line1 = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Heading Line 2 Prefix</span>
                    <input className="adm-input" value={draft.home.hero.line2Prefix} onChange={e => updateDraft(d => { d.home.hero.line2Prefix = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Underlined Highlight Word</span>
                    <input className="adm-input" value={draft.home.hero.highlightWord} onChange={e => updateDraft(d => { d.home.hero.highlightWord = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Intro Bold Name</span>
                    <input className="adm-input" value={draft.home.hero.introStrong} onChange={e => updateDraft(d => { d.home.hero.introStrong = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Intro Prefix</span>
                    <input className="adm-input" value={draft.home.hero.introPrefix} onChange={e => updateDraft(d => { d.home.hero.introPrefix = e.target.value; })} />
                  </label>
                </div>
                <label className="adm-field">
                  <span>Intro Description Text</span>
                  <textarea className="adm-textarea" value={draft.home.hero.introSuffix} onChange={e => updateDraft(d => { d.home.hero.introSuffix = e.target.value; })} />
                </label>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Primary CTA Label</span>
                    <input className="adm-input" value={draft.home.hero.primaryBtnLabel} onChange={e => updateDraft(d => { d.home.hero.primaryBtnLabel = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Secondary CV CTA Label</span>
                    <input className="adm-input" value={draft.home.hero.secondaryBtnLabel} onChange={e => updateDraft(d => { d.home.hero.secondaryBtnLabel = e.target.value; })} />
                  </label>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-check">
                    <input type="checkbox" checked={draft.home.hero.showMusicToggle !== false} onChange={e => updateDraft(d => { d.home.hero.showMusicToggle = e.target.checked; })} />
                    Show Music Toggle Button
                  </label>
                  <label className="adm-check">
                    <input type="checkbox" checked={draft.home.hero.showMotionToggle !== false} onChange={e => updateDraft(d => { d.home.hero.showMotionToggle = e.target.checked; })} />
                    Show Pause Animations Button
                  </label>
                </div>
                <ImageField label="Hero Meadow Background Artwork" value={draft.home.hero.meadowImage} defaultValue={DEFAULT_CONTENT.home.hero.meadowImage} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.home.hero.meadowImage = v; })} />
                <ImageField label="Downloadable CV / Resume PDF" value={draft.global.cvUrl} defaultValue={DEFAULT_CONTENT.global.cvUrl} token={token} acceptPdf onChange={v => updateDraft(d => { d.global.cvUrl = v; })} />
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Selected Work Section</h2>
                    <p>Configure headings and how many featured projects display on Home.</p>
                  </div>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Section Heading</span>
                    <input className="adm-input" value={draft.home.selectedWork.heading} onChange={e => updateDraft(d => { d.home.selectedWork.heading = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Top Link Label</span>
                    <input className="adm-input" value={draft.home.selectedWork.topLinkLabel} onChange={e => updateDraft(d => { d.home.selectedWork.topLinkLabel = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Bottom Button Label</span>
                    <input className="adm-input" value={draft.home.selectedWork.bottomBtnLabel} onChange={e => updateDraft(d => { d.home.selectedWork.bottomBtnLabel = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Max Featured Cards</span>
                    <input type="number" min="1" max="12" className="adm-input" value={draft.home.selectedWork.featuredCount} onChange={e => updateDraft(d => { d.home.selectedWork.featuredCount = Number(e.target.value || 4); })} />
                  </label>
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Home About Intro &amp; Interactive Tools Bowl</h2>
                    <p>3-column portrait, floating tools pearls, and bio text.</p>
                  </div>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Eyebrow Label</span>
                    <input className="adm-input" value={draft.home.intro.eyebrow} onChange={e => updateDraft(d => { d.home.intro.eyebrow = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Bio Link Label</span>
                    <input className="adm-input" value={draft.home.intro.linkLabel} onChange={e => updateDraft(d => { d.home.intro.linkLabel = e.target.value; })} />
                  </label>
                </div>
                <label className="adm-field">
                  <span>Section Heading</span>
                  <input className="adm-input" value={draft.home.intro.heading} onChange={e => updateDraft(d => { d.home.intro.heading = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Paragraph 1</span>
                  <textarea className="adm-textarea" value={draft.home.intro.paragraph1} onChange={e => updateDraft(d => { d.home.intro.paragraph1 = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Paragraph 2</span>
                  <textarea className="adm-textarea" value={draft.home.intro.paragraph2} onChange={e => updateDraft(d => { d.home.intro.paragraph2 = e.target.value; })} />
                </label>
                <div className="adm-grid-2">
                  <ImageField label="Home Portrait Photo" value={draft.home.intro.portraitImage} defaultValue={DEFAULT_CONTENT.home.intro.portraitImage} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.home.intro.portraitImage = v; })} />
                  <ImageField label="Tools Bowl Background Image" value={draft.home.intro.bowlMeadowImage} defaultValue={DEFAULT_CONTENT.home.intro.bowlMeadowImage} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.home.intro.bowlMeadowImage = v; })} />
                </div>
                <div className="adm-card-head" style={{ paddingTop: 6 }}>
                  <div>
                    <h2>Tools Bowl Floating Pearls ({draft.home.intro.bowlTools.length})</h2>
                  </div>
                  <button type="button" className="adm-btn" onClick={() => updateDraft(d => { d.home.intro.bowlTools.push({ id: `tool-${Date.now()}`, name: 'New Tool', icon: '/assets/tools/figma.svg' }); })}>+ Add Pearl</button>
                </div>
                <div className="adm-item-list">
                  {draft.home.intro.bowlTools.map((tool, idx) => (
                    <div key={idx} className="adm-subcard">
                      <div className="adm-subcard-top">
                        <strong>{tool.name || `Pearl ${idx + 1}`}</strong>
                        <div className="adm-sub-actions">
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.home.intro.bowlTools = moveItem(d.home.intro.bowlTools, idx, -1); })}>↑</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.home.intro.bowlTools = moveItem(d.home.intro.bowlTools, idx, 1); })}>↓</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.home.intro.bowlTools.splice(idx, 1); })}>Delete</button>
                        </div>
                      </div>
                      <div className="adm-grid-2">
                        <input className="adm-input" value={tool.name} placeholder="Tool Name" onChange={e => updateDraft(d => { d.home.intro.bowlTools[idx].name = e.target.value; })} />
                        <ImageField label="Pearl Icon" value={tool.icon} defaultValue={`/assets/tools/${tool.id}.svg`} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.home.intro.bowlTools[idx].icon = v; })} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Home Services Preview &amp; Accordion</h2>
                    <p>Left heading &amp; expandable service items.</p>
                  </div>
                  <button type="button" className="adm-btn" onClick={() => updateDraft(d => { d.home.servicesSection.items.push({ title: 'New Service', body: 'Describe deliverable and timeline.' }); })}>+ Add Item</button>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Heading</span>
                    <input className="adm-input" value={draft.home.servicesSection.heading} onChange={e => updateDraft(d => { d.home.servicesSection.heading = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Link Label</span>
                    <input className="adm-input" value={draft.home.servicesSection.linkLabel} onChange={e => updateDraft(d => { d.home.servicesSection.linkLabel = e.target.value; })} />
                  </label>
                </div>
                <label className="adm-field">
                  <span>Description</span>
                  <input className="adm-input" value={draft.home.servicesSection.description} onChange={e => updateDraft(d => { d.home.servicesSection.description = e.target.value; })} />
                </label>
                <div className="adm-item-list">
                  {draft.home.servicesSection.items.map((item, idx) => (
                    <div key={idx} className="adm-subcard">
                      <div className="adm-subcard-top">
                        <strong>{item.title || `Item ${idx + 1}`}</strong>
                        <div className="adm-sub-actions">
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.home.servicesSection.items = moveItem(d.home.servicesSection.items, idx, -1); })}>↑</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.home.servicesSection.items = moveItem(d.home.servicesSection.items, idx, 1); })}>↓</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.home.servicesSection.items.splice(idx, 1); })}>Delete</button>
                        </div>
                      </div>
                      <input className="adm-input" value={item.title} onChange={e => updateDraft(d => { d.home.servicesSection.items[idx].title = e.target.value; })} />
                      <textarea className="adm-textarea" value={item.body} onChange={e => updateDraft(d => { d.home.servicesSection.items[idx].body = e.target.value; })} />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'works' && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Works Page Labels</h2>
                  </div>
                  <button
                    type="button"
                    className="adm-btn accent"
                    onClick={() => updateDraft(d => {
                      const uid = `project-${Date.now()}`;
                      d.works.projects.unshift({
                        id: uid,
                        slug: uid,
                        name: 'New Project',
                        category: 'Web design',
                        group: 'Websites',
                        role: 'UI/UX design & front-end development',
                        link: 'https://example.com',
                        coverImage: '/assets/finora.webp',
                        alt: 'New project preview',
                        detailImage: '',
                        detail: '',
                        headline: 'Designing and building the product',
                        brief: 'Describe the client challenge and user goals.',
                        decision: 'Explain the UX architecture and layout choices.',
                        delivery: 'List what was shipped in Figma and code.',
                        note: '',
                        stack: ['Figma', 'React'],
                        summary: 'New portfolio project case study.',
                        tags: ['website', 'design'],
                        featured: true
                      });
                      setSelectedProjIdx(0);
                    })}
                  >
                    + Add New Project
                  </button>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Works Page Heading</span>
                    <input className="adm-input" value={draft.works.heading} onChange={e => updateDraft(d => { d.works.heading = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Card Hover Badge Text</span>
                    <input className="adm-input" value={draft.works.viewProjectLabel} onChange={e => updateDraft(d => { d.works.viewProjectLabel = e.target.value; })} />
                  </label>
                </div>
                <div className="adm-proj-pills">
                  {draft.works.projects.map((p, idx) => (
                    <button
                      key={p.id || p.slug || idx}
                      type="button"
                      className={`adm-proj-pill${idx === selectedProjIdx ? ' active' : ''}`}
                      onClick={() => { setSelectedProjIdx(idx); setPreviewRoute(`/works/${p.slug}`); }}
                    >
                      {p.name || 'Untitled'}
                    </button>
                  ))}
                </div>
              </div>

              {activeProj && (
                <div className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Editing Project: {activeProj.name}</h2>
                      <p>Updates Works grid, Case Study `/works/{activeProj.slug}`, Home cards &amp; AI Agent.</p>
                    </div>
                    <div className="adm-sub-actions">
                      <button
                        type="button"
                        className="adm-btn"
                        disabled={selectedProjIdx === 0}
                        onClick={() => {
                          updateDraft(d => {
                            const [picked] = d.works.projects.splice(selectedProjIdx, 1);
                            if (picked) d.works.projects.unshift(picked);
                          });
                          setSelectedProjIdx(0);
                        }}
                      >
                        Top
                      </button>
                      <button type="button" className="adm-btn" onClick={() => { updateDraft(d => { d.works.projects = moveItem(d.works.projects, selectedProjIdx, -1); }); setSelectedProjIdx(Math.max(0, selectedProjIdx - 1)); }}>Move ←</button>
                      <button type="button" className="adm-btn" onClick={() => { updateDraft(d => { d.works.projects = moveItem(d.works.projects, selectedProjIdx, 1); }); setSelectedProjIdx(Math.min(draft.works.projects.length - 1, selectedProjIdx + 1)); }}>Move →</button>
                      <button
                        type="button"
                        className="adm-btn danger"
                        onClick={() => {
                          if (draft.works.projects.length <= 1) return showToast('Keep at least 1 project', true);
                          if (!window.confirm(`Delete "${activeProj.name}"?`)) return;
                          updateDraft(d => { d.works.projects.splice(selectedProjIdx, 1); });
                          setSelectedProjIdx(Math.max(0, selectedProjIdx - 1));
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="adm-grid-2">
                    <label className="adm-field">
                      <span>Project Name</span>
                      <input className="adm-input" value={activeProj.name} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].name = e.target.value; })} />
                    </label>
                    <label className="adm-field">
                      <span>URL Slug (`/works/...`)</span>
                      <input className="adm-input" value={activeProj.slug} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'); })} />
                    </label>
                    <label className="adm-field">
                      <span>Category Label</span>
                      <input className="adm-input" value={activeProj.category} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].category = e.target.value; })} />
                    </label>
                    <label className="adm-field">
                      <span>Filter Group</span>
                      <select className="adm-select" value={activeProj.group} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].group = e.target.value; })}>
                        <option>Websites</option>
                        <option>Products</option>
                        <option>E-commerce</option>
                      </select>
                    </label>
                    <label className="adm-field">
                      <span>Role</span>
                      <input className="adm-input" value={activeProj.role} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].role = e.target.value; })} />
                    </label>
                    <label className="adm-field">
                      <span>Live Website URL</span>
                      <input className="adm-input" value={activeProj.link} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].link = e.target.value; })} />
                    </label>
                  </div>

                  <label className="adm-check">
                    <input type="checkbox" checked={activeProj.featured !== false} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].featured = e.target.checked; })} />
                    Featured in Home “Selected work”
                  </label>

                  <div className="adm-grid-2">
                    <ImageField label="Cover Image" value={activeProj.coverImage} defaultValue={`/assets/${activeProj.id}.webp`} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.works.projects[selectedProjIdx].coverImage = v; })} />
                    <ImageField label="Secondary Detail Image (Optional)" value={activeProj.detailImage} defaultValue="" token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.works.projects[selectedProjIdx].detailImage = v; })} />
                  </div>

                  <div className="adm-grid-2">
                    <label className="adm-field">
                      <span>Cover Alt Text</span>
                      <input className="adm-input" value={activeProj.alt || ''} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].alt = e.target.value; })} />
                    </label>
                    <label className="adm-field">
                      <span>Detail Image Alt Text</span>
                      <input className="adm-input" value={activeProj.detail || ''} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].detail = e.target.value; })} />
                    </label>
                  </div>

                  <label className="adm-field">
                    <span>Case Study Story Headline</span>
                    <input className="adm-input" value={activeProj.headline} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].headline = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Optional Callout Note (e.g. Demo Login hint)</span>
                    <input className="adm-input" value={activeProj.note || ''} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].note = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>The Brief</span>
                    <textarea className="adm-textarea" value={activeProj.brief} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].brief = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Design Decisions</span>
                    <textarea className="adm-textarea" value={activeProj.decision} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].decision = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>What I Built</span>
                    <textarea className="adm-textarea" value={activeProj.delivery} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].delivery = e.target.value; })} />
                  </label>

                  <div className="adm-grid-2">
                    <label className="adm-field">
                      <span>Tech Stack (comma separated, for AI Agent)</span>
                      <input className="adm-input" value={(activeProj.stack || []).join(', ')} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].stack = e.target.value.split(',').map(s => s.trim()).filter(Boolean); })} />
                    </label>
                    <label className="adm-field">
                      <span>AI Search Tags (comma separated)</span>
                      <input className="adm-input" value={(activeProj.tags || []).join(', ')} onChange={e => updateDraft(d => { d.works.projects[selectedProjIdx].tags = e.target.value.toLowerCase().split(',').map(s => s.trim()).filter(Boolean); })} />
                    </label>
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'about' && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>About Page Intro</h2>
                  </div>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Top Badge Location</span>
                    <input className="adm-input" value={draft.about.badge} onChange={e => updateDraft(d => { d.about.badge = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Display Heading</span>
                    <input className="adm-input" value={draft.about.heading} onChange={e => updateDraft(d => { d.about.heading = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Primary CTA Label</span>
                    <input className="adm-input" value={draft.about.ctaLabel} onChange={e => updateDraft(d => { d.about.ctaLabel = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>CV Download Label</span>
                    <input className="adm-input" value={draft.about.cvLabel} onChange={e => updateDraft(d => { d.about.cvLabel = e.target.value; })} />
                  </label>
                </div>
                <label className="adm-field">
                  <span>Bio Paragraph 1</span>
                  <textarea className="adm-textarea" value={draft.about.paragraph1} onChange={e => updateDraft(d => { d.about.paragraph1 = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Bio Paragraph 2</span>
                  <textarea className="adm-textarea" value={draft.about.paragraph2} onChange={e => updateDraft(d => { d.about.paragraph2 = e.target.value; })} />
                </label>
                <ImageField label="About Portrait Photo" value={draft.about.portraitImage} defaultValue={DEFAULT_CONTENT.about.portraitImage} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.about.portraitImage = v; })} />
                <ImageField label="Downloadable CV / Resume PDF" value={draft.global.cvUrl} defaultValue={DEFAULT_CONTENT.global.cvUrl} token={token} acceptPdf onChange={v => updateDraft(d => { d.global.cvUrl = v; })} />
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Experience Section</h2>
                  </div>
                  <button type="button" className="adm-btn" onClick={() => updateDraft(d => { d.about.experience.push({ period: '2026', company: 'New Company', role: 'UI/UX Designer', details: '' }); })}>+ Add Role</button>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Section Heading</span>
                    <input className="adm-input" value={draft.about.experienceHeading} onChange={e => updateDraft(d => { d.about.experienceHeading = e.target.value; })} />
                  </label>
                  <ImageField label="Section Illustration Icon" value={draft.about.experienceIcon} defaultValue={DEFAULT_CONTENT.about.experienceIcon} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.about.experienceIcon = v; })} />
                </div>
                <div className="adm-item-list">
                  {draft.about.experience.map((exp, idx) => (
                    <div key={idx} className="adm-subcard">
                      <div className="adm-subcard-top">
                        <strong>{exp.company || `Experience ${idx + 1}`}</strong>
                        <div className="adm-sub-actions">
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.experience = moveItem(d.about.experience, idx, -1); })}>↑</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.experience = moveItem(d.about.experience, idx, 1); })}>↓</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.experience.splice(idx, 1); })}>Delete</button>
                        </div>
                      </div>
                      <div className="adm-grid-2">
                        <input className="adm-input" value={exp.period} placeholder="Period & Location" onChange={e => updateDraft(d => { d.about.experience[idx].period = e.target.value; })} />
                        <input className="adm-input" value={exp.company} placeholder="Company" onChange={e => updateDraft(d => { d.about.experience[idx].company = e.target.value; })} />
                      </div>
                      <input className="adm-input" value={exp.role} placeholder="Role" onChange={e => updateDraft(d => { d.about.experience[idx].role = e.target.value; })} />
                      <textarea className="adm-textarea" value={exp.details} placeholder="Work details" onChange={e => updateDraft(d => { d.about.experience[idx].details = e.target.value; })} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Education Section</h2>
                  </div>
                  <button type="button" className="adm-btn" onClick={() => updateDraft(d => { d.about.education.push({ period: '2026', title: 'New Degree / Diploma' }); })}>+ Add Education</button>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Section Heading</span>
                    <input className="adm-input" value={draft.about.educationHeading} onChange={e => updateDraft(d => { d.about.educationHeading = e.target.value; })} />
                  </label>
                  <ImageField label="Section Illustration Icon" value={draft.about.educationIcon} defaultValue={DEFAULT_CONTENT.about.educationIcon} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.about.educationIcon = v; })} />
                </div>
                <div className="adm-item-list">
                  {draft.about.education.map((ed, idx) => (
                    <div key={idx} className="adm-subcard">
                      <div className="adm-subcard-top">
                        <strong>{ed.title || `Education ${idx + 1}`}</strong>
                        <div className="adm-sub-actions">
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.education = moveItem(d.about.education, idx, -1); })}>↑</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.education = moveItem(d.about.education, idx, 1); })}>↓</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.education.splice(idx, 1); })}>Delete</button>
                        </div>
                      </div>
                      <div className="adm-grid-2">
                        <input className="adm-input" value={ed.period} placeholder="Year · Institute" onChange={e => updateDraft(d => { d.about.education[idx].period = e.target.value; })} />
                        <input className="adm-input" value={ed.title} placeholder="Course / Degree" onChange={e => updateDraft(d => { d.about.education[idx].title = e.target.value; })} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Tools Groups &amp; Icons</h2>
                  </div>
                  <button type="button" className="adm-btn" onClick={() => updateDraft(d => { d.about.toolGroups.push({ title: 'New Category', items: [{ id: `t-${Date.now()}`, label: 'New Tool', icon: '/assets/tools/figma.svg' }] }); })}>+ Add Group</button>
                </div>
                <div className="adm-grid-2">
                  <label className="adm-field">
                    <span>Tools Heading</span>
                    <input className="adm-input" value={draft.about.toolsHeading} onChange={e => updateDraft(d => { d.about.toolsHeading = e.target.value; })} />
                  </label>
                  <label className="adm-field">
                    <span>Tools Description</span>
                    <input className="adm-input" value={draft.about.toolsDescription} onChange={e => updateDraft(d => { d.about.toolsDescription = e.target.value; })} />
                  </label>
                </div>
                <div className="adm-item-list">
                  {draft.about.toolGroups.map((grp, gi) => (
                    <div key={gi} className="adm-subcard">
                      <div className="adm-subcard-top">
                        <strong>Group: {grp.title}</strong>
                        <div className="adm-sub-actions">
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.toolGroups[gi].items.push({ id: `t-${Date.now()}`, label: 'Tool', icon: '/assets/tools/figma.svg' }); })}>+ Tool</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.toolGroups.splice(gi, 1); })}>Delete Group</button>
                        </div>
                      </div>
                      <input className="adm-input" value={grp.title} onChange={e => updateDraft(d => { d.about.toolGroups[gi].title = e.target.value; })} />
                      {grp.items.map((tool, ti) => (
                        <div key={ti} className="adm-grid-2" style={{ alignItems: 'center' }}>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <input className="adm-input" value={tool.label} onChange={e => updateDraft(d => { d.about.toolGroups[gi].items[ti].label = e.target.value; })} />
                            <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.about.toolGroups[gi].items.splice(ti, 1); })}>×</button>
                          </div>
                          <ImageField label="Logo" value={tool.icon} defaultValue={`/assets/tools/${tool.id}.svg`} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.about.toolGroups[gi].items[ti].icon = v; })} />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'services' && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Services Hero Intro</h2>
                  </div>
                </div>
                <label className="adm-field">
                  <span>Display Heading</span>
                  <input className="adm-input" value={draft.services.heading} onChange={e => updateDraft(d => { d.services.heading = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Standfirst Copy</span>
                  <textarea className="adm-textarea" value={draft.services.standfirst} onChange={e => updateDraft(d => { d.services.standfirst = e.target.value; })} />
                </label>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>What I Do (Sticky Stage + Floating Icons)</h2>
                  </div>
                  <button type="button" className="adm-btn" onClick={() => updateDraft(d => { d.services.items.push({ name: 'New Service', sym: 'svc-uiux', art: '/assets/service-uiux.png', body: 'Describe deliverable.', linkTo: '/works', linkLabel: 'See works' }); })}>+ Add Service</button>
                </div>
                <label className="adm-field">
                  <span>Sticky Column Heading</span>
                  <input className="adm-input" value={draft.services.whatHeading} onChange={e => updateDraft(d => { d.services.whatHeading = e.target.value; })} />
                </label>
                <div className="adm-item-list">
                  {draft.services.items.map((svc, idx) => (
                    <div key={idx} className="adm-subcard">
                      <div className="adm-subcard-top">
                        <strong>{svc.name || `Service ${idx + 1}`}</strong>
                        <div className="adm-sub-actions">
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.services.items = moveItem(d.services.items, idx, -1); })}>↑</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.services.items = moveItem(d.services.items, idx, 1); })}>↓</button>
                          <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.services.items.splice(idx, 1); })}>Delete</button>
                        </div>
                      </div>
                      <div className="adm-grid-2">
                        <label className="adm-field">
                          <span>Service Name</span>
                          <input className="adm-input" value={svc.name} onChange={e => updateDraft(d => { d.services.items[idx].name = e.target.value; })} />
                        </label>
                        <label className="adm-field">
                          <span>Small Line Icon Preset</span>
                          <select className="adm-select" value={svc.sym} onChange={e => updateDraft(d => { d.services.items[idx].sym = e.target.value; })}>
                            <option value="svc-uiux">UI/UX Pen Nib</option>
                            <option value="svc-web">Website Frame</option>
                            <option value="svc-code">Code Brackets</option>
                            <option value="svc-dash">Dashboard Grid</option>
                          </select>
                        </label>
                        <label className="adm-field">
                          <span>Link Route</span>
                          <input className="adm-input" value={svc.linkTo} onChange={e => updateDraft(d => { d.services.items[idx].linkTo = e.target.value; })} />
                        </label>
                        <label className="adm-field">
                          <span>Link Text</span>
                          <input className="adm-input" value={svc.linkLabel} onChange={e => updateDraft(d => { d.services.items[idx].linkLabel = e.target.value; })} />
                        </label>
                      </div>
                      <textarea className="adm-textarea" value={svc.body} onChange={e => updateDraft(d => { d.services.items[idx].body = e.target.value; })} />
                      <ImageField label="Stage Pixel Icon Illustration" value={svc.art} defaultValue={DEFAULT_CONTENT.services.items[idx]?.art || '/assets/service-uiux.png'} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.services.items[idx].art = v; })} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>How We’ll Work Accordion</h2>
                  </div>
                  <button type="button" className="adm-btn" onClick={() => updateDraft(d => { d.services.howItems.push({ title: 'Next step', body: '' }); })}>+ Add Step</button>
                </div>
                <label className="adm-field">
                  <span>Section Heading</span>
                  <input className="adm-input" value={draft.services.howHeading} onChange={e => updateDraft(d => { d.services.howHeading = e.target.value; })} />
                </label>
                <div className="adm-item-list">
                  {draft.services.howItems.map((step, idx) => (
                    <div key={idx} className="adm-subcard">
                      <div className="adm-subcard-top">
                        <strong>{step.title || `Step ${idx + 1}`}</strong>
                        <button type="button" className="adm-btn-sm" onClick={() => updateDraft(d => { d.services.howItems.splice(idx, 1); })}>Delete</button>
                      </div>
                      <input className="adm-input" value={step.title} onChange={e => updateDraft(d => { d.services.howItems[idx].title = e.target.value; })} />
                      <textarea className="adm-textarea" value={step.body} onChange={e => updateDraft(d => { d.services.howItems[idx].body = e.target.value; })} />
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'contact' && (
            <div className="adm-card">
              <div className="adm-card-head">
                <div>
                  <h2>Contact Page Form &amp; Artwork</h2>
                  <p>Edit all copy, field labels, inquiry dropdown services, and floating card image.</p>
                </div>
              </div>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Status Line</span>
                  <input className="adm-input" value={draft.contact.status} onChange={e => updateDraft(d => { d.contact.status = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Display Heading</span>
                  <input className="adm-input" value={draft.contact.heading} onChange={e => updateDraft(d => { d.contact.heading = e.target.value; })} />
                </label>
              </div>
              <label className="adm-field">
                <span>Intro Copy</span>
                <input className="adm-input" value={draft.contact.intro} onChange={e => updateDraft(d => { d.contact.intro = e.target.value; })} />
              </label>
              <div className="adm-grid-2">
                <label className="adm-field">
                  <span>Name Field Label</span>
                  <input className="adm-input" value={draft.contact.nameLabel} onChange={e => updateDraft(d => { d.contact.nameLabel = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Email Field Label</span>
                  <input className="adm-input" value={draft.contact.emailLabel} onChange={e => updateDraft(d => { d.contact.emailLabel = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Mobile Number Field Label</span>
                  <input className="adm-input" value={draft.contact.phoneLabel} onChange={e => updateDraft(d => { d.contact.phoneLabel = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Service Select Label</span>
                  <input className="adm-input" value={draft.contact.needLabel} onChange={e => updateDraft(d => { d.contact.needLabel = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Details Field Label</span>
                  <input className="adm-input" value={draft.contact.detailsLabel} onChange={e => updateDraft(d => { d.contact.detailsLabel = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Details Placeholder</span>
                  <input className="adm-input" value={draft.contact.detailsPlaceholder} onChange={e => updateDraft(d => { d.contact.detailsPlaceholder = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>Email Draft Button Label</span>
                  <input className="adm-input" value={draft.contact.emailBtnLabel} onChange={e => updateDraft(d => { d.contact.emailBtnLabel = e.target.value; })} />
                </label>
                <label className="adm-field">
                  <span>WhatsApp Button Label</span>
                  <input className="adm-input" value={draft.contact.waBtnLabel} onChange={e => updateDraft(d => { d.contact.waBtnLabel = e.target.value; })} />
                </label>
              </div>
              <label className="adm-field">
                <span>Dropdown Service Options (one per line)</span>
                <textarea
                  className="adm-textarea"
                  value={(draft.contact.serviceOptions || []).join('\n')}
                  onChange={e => updateDraft(d => { d.contact.serviceOptions = e.target.value.split('\n').map(s => s.trim()).filter(Boolean); })}
                />
              </label>
              <label className="adm-field">
                <span>Bottom Helper Note</span>
                <input className="adm-input" value={draft.contact.note} onChange={e => updateDraft(d => { d.contact.note = e.target.value; })} />
              </label>
              <ImageField label="Right Side Picture Card Artwork" value={draft.contact.pictureImage} defaultValue={DEFAULT_CONTENT.contact.pictureImage} token={token} onOpenLibrary={openLibrary} onChange={v => updateDraft(d => { d.contact.pictureImage = v; })} />
            </div>
          )}

          {tab === 'media' && (
            <>
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>CV / Resume (PDF Upload)</h2>
                    <p>Upload your updated CV PDF — updates Hero, About, and Chatbot Download CV links live.</p>
                  </div>
                </div>
                <ImageField label="Active Portfolio CV / Resume PDF" value={draft.global.cvUrl} defaultValue={DEFAULT_CONTENT.global.cvUrl} token={token} acceptPdf onChange={v => updateDraft(d => { d.global.cvUrl = v; })} />
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>MongoDB Media Library ({libraryItems.length})</h2>
                    <p>Uploaded images and PDFs stored persistently in MongoDB.</p>
                  </div>
                  <button type="button" className="adm-btn" onClick={fetchMediaLibrary}>Refresh</button>
                </div>
                {!libraryItems.length ? (
                  <p style={{ fontSize: '.88rem', color: '#5b6367' }}>No custom files uploaded yet. Upload any image or CV across the tabs above.</p>
                ) : (
                  <div className="adm-media-grid">
                    {libraryItems.map(item => (
                      <div key={item.id} className="adm-lib-card">
                        {item.contentType.includes('pdf') ? (
                          <div className="adm-thumb" style={{ width: '100%', height: 76 }}><span className="adm-pdf-badge">PDF</span></div>
                        ) : (
                          <img src={item.url} alt={item.filename} />
                        )}
                        <small style={{ fontSize: '.74rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.filename}</small>
                        <button type="button" className="adm-btn-sm" onClick={() => handleDeleteMedia(item.id)}>Delete</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Admin Password &amp; Factory Reset</h2>
                    <p>Password changes save securely hashed inside MongoDB.</p>
                  </div>
                </div>
                <form className="adm-grid-2" onSubmit={handlePasswordChange}>
                  <label className="adm-field">
                    <span>Current Password</span>
                    <input type="password" className="adm-input" required value={pwdForm.currentPassword} onChange={e => setPwdForm(f => ({ ...f, currentPassword: e.target.value }))} />
                  </label>
                  <label className="adm-field">
                    <span>New Password (min 6 chars)</span>
                    <input type="password" className="adm-input" required minLength={6} value={pwdForm.newPassword} onChange={e => setPwdForm(f => ({ ...f, newPassword: e.target.value }))} />
                  </label>
                  <button type="submit" className="adm-btn primary" style={{ width: 'fit-content' }}>Update Admin Password</button>
                </form>
                <div style={{ paddingTop: 10, borderTop: '1px solid #edf0ee', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <span style={{ fontSize: '.84rem', color: '#5b6367' }}>Restore the original seeded copy, projects, and default asset paths:</span>
                  <button type="button" className="adm-btn danger" onClick={handleReset}>Reset Portfolio to Defaults</button>
                </div>
              </div>
            </>
          )}
        </div>

        {showPreview && (
          <div className="adm-preview-pane">
            <div className="adm-preview-bar">
              <span>Live Preview: <strong>{previewRoute}</strong></span>
              <button type="button" className="adm-btn-sm" onClick={() => { if (iframeRef.current) iframeRef.current.src = previewRoute; }}>Reload Frame</button>
            </div>
            <iframe ref={iframeRef} title="Portfolio Live Preview" src={previewRoute} />
          </div>
        )}
      </div>

      {libraryTargetCb && (
        <div className="adm-modal-backdrop" onClick={() => setLibraryTargetCb(null)}>
          <div className="adm-modal" onClick={e => e.stopPropagation()}>
            <div className="adm-subcard-top">
              <strong>Select Uploaded Image from MongoDB</strong>
              <button type="button" className="adm-btn-sm" onClick={() => setLibraryTargetCb(null)}>Close</button>
            </div>
            <div className="adm-media-grid">
              {libraryItems.filter(i => !i.contentType.includes('pdf')).map(item => (
                <button
                  key={item.id}
                  type="button"
                  className="adm-lib-card"
                  onClick={() => {
                    libraryTargetCb(item.url);
                    setLibraryTargetCb(null);
                  }}
                >
                  <img src={item.url} alt={item.filename} />
                  <small style={{ fontSize: '.74rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.filename}</small>
                </button>
              ))}
              {!libraryItems.filter(i => !i.contentType.includes('pdf')).length && (
                <p style={{ fontSize: '.86rem', color: '#5b6367' }}>No uploaded images in library yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {toast.msg && (
        <div className={`adm-toast${toast.isError ? ' err' : ''}`}>{toast.msg}</div>
      )}
    </div>
  );
}
