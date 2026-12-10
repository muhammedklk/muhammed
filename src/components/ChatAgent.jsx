import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAudio } from '../context/AudioContext.jsx';
import { useMotion } from '../context/MotionContext.jsx';
import { useContent } from '../context/ContentContext.jsx';

const STORE_KEY = 'mk_chat_v1';

const normalize = s => s.toLowerCase().replace(/[^\w\s\u0D00-\u0D7F]/g, ' ').replace(/\s+/g, ' ').trim();
const isManglishQuery = text =>
  /[\u0D00-\u0D7F]|\b(entha|enth|aaran|aara|evide|evde|undo|venam|vendath|kanikku|kanikk|parayu|paray|cheyth|cheyyum|tharo|tha|nanni|sugham|namaskaram|ethra|paisa|rate|kittumo|enthokke|ith|ath|ningal|nee|njan|poyi|pola)\b/i.test(text);

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function formatMd(raw) {
  const lines = raw.split('\n');
  let html = '';
  let inUl = false;
  const inline = s =>
    escapeHtml(s)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inUl) { html += '</ul>'; inUl = false; }
      continue;
    }
    if (/^[-•]\s+/.test(line)) {
      if (!inUl) { html += '<ul>'; inUl = true; }
      html += '<li>' + inline(line.replace(/^[-•]\s+/, '')) + '</li>';
    } else {
      if (inUl) { html += '</ul>'; inUl = false; }
      html += '<p>' + inline(line) + '</p>';
    }
  }
  if (inUl) html += '</ul>';
  return html;
}

function drawMiniCRT(ctx, size, time, mood) {
  if (!ctx) return;
  const U = size / 16;
  const p = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x * U, y * U, w * U, h * U);
  };
  ctx.clearRect(0, 0, size, size);
  p(1, 14, 14, 2, '#6ec73a');
  p(3, 14, 10, 1, '#479424');
  p(2, 1, 11, 13, '#fa5e1d');
  p(2, 1, 10, 1, '#ff9848');
  p(13, 2, 1, 11, '#cf4108');
  p(2, 13, 11, 1, '#d9480d');
  p(8, 12, 4, 1, '#252c30');
  p(3, 12, 1, 1, '#adff49');
  p(3, 2, 9, 8, '#cf4108');
  p(4, 3, 7, 7, '#1d2326');
  p(4, 3, 1, 1, '#2d373c');

  if (mood === 'thinking') {
    const idx = Math.floor(time / 180) % 3;
    p(5, 6, 1, idx === 0 ? 2 : 1, '#fff19d');
    p(7, 6, 1, idx === 1 ? 2 : 1, '#ffd449');
    p(9, 6, 1, idx === 2 ? 2 : 1, '#ff7119');
  } else if (mood === 'heart') {
    p(5, 4, 2, 1, '#ff7119'); p(8, 4, 2, 1, '#ff7119');
    p(4, 5, 7, 1, '#ff7119');
    p(5, 6, 5, 1, '#ff9f78');
    p(6, 7, 3, 1, '#ff7119');
    p(7, 8, 1, 1, '#ff7119');
    p(6, 5, 1, 1, '#fff19d');
  } else if (mood === 'talking') {
    p(5, 4, 1, 2, '#fff19d'); p(9, 4, 1, 2, '#fff19d');
    const openM = Math.sin(time * 0.025) > 0;
    p(6, 7, 3, openM ? 2 : 1, '#fff19d');
  } else {
    const blink = (time % 3800) > 3620;
    if (blink) {
      p(5, 5, 2, 1, '#fff19d'); p(8, 5, 2, 1, '#fff19d');
    } else {
      p(5, 4, 1, 2, '#fff19d'); p(9, 4, 1, 2, '#fff19d');
    }
    p(6, 7, 3, 1, '#fff19d');
  }
}

function drawHeadSky(skyCanvas, time) {
  if (!skyCanvas) return;
  const sctx = skyCanvas.getContext('2d');
  if (!sctx) return;
  const W = skyCanvas.width;
  const H = skyCanvas.height;
  sctx.clearRect(0, 0, W, H);
  const px = (x, y, w, h, col) => {
    sctx.fillStyle = col;
    sctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const drawCloud = (cx, cy, u) => {
    px(cx + 2 * u, cy, 5 * u, u, '#ffffffcc');
    px(cx + u, cy + u, 8 * u, u, '#ffffffd8');
    px(cx, cy + 2 * u, 11 * u, 2 * u, '#ffffffe4');
    px(cx + u, cy + 3 * u, 9 * u, u, '#e2f4ff');
  };
  const c1 = ((time * 0.012 + 240) % (W + 120)) - 70;
  const c2 = ((time * 0.008 + 70) % (W + 100)) - 60;
  drawCloud(c1, 8, 4);
  drawCloud(c2, 34, 3);
  [[92, 18, 0], [235, 14, 1.8], [304, 48, 3.2], [176, 52, 4.4]].forEach(([sx, sy, ph]) => {
    const v = Math.sin(time * 0.0045 + ph);
    if (v > 0.1) {
      px(sx, sy, 3, 3, '#fffcd7');
      if (v > 0.65) {
        px(sx - 3, sy, 9, 3, '#fffcd7');
        px(sx, sy - 3, 3, 9, '#fffcd7');
      }
    }
  });
  const bx = Math.round(284 + Math.sin(time * 0.0022) * 18);
  const by = Math.round(30 + Math.cos(time * 0.0031) * 7);
  const open = Math.sin(time * 0.02) > -0.2;
  px(bx, by - 2, 2, 6, '#2c241c');
  if (open) {
    px(bx - 5, by - 3, 5, 4, '#ff7119'); px(bx + 2, by - 3, 5, 4, '#ff7119');
    px(bx - 3, by + 1, 3, 2, '#ffd449'); px(bx + 2, by + 1, 3, 2, '#ffd449');
  } else {
    px(bx - 2, by - 3, 2, 4, '#ffd449'); px(bx + 2, by - 3, 2, 4, '#ffd449');
  }
}

export function ChatAgent() {
  const navigate = useNavigate();
  const { paused, toggleMotion } = useMotion();
  const { playing, toggleSound } = useAudio();
  const { content } = useContent();

  const PROJECTS = content.works.projects || [];
  const PROFILE = {
    name: content.global.siteName,
    title: content.global.roleTitle,
    location: content.global.location,
    email: content.global.email,
    whatsapp: content.global.whatsappNumber,
    whatsappUrl: content.global.whatsappUrl,
    linkedin: content.global.linkedinUrl,
    github: content.global.githubUrl,
    cv: content.global.cvUrl,
    experience: content.about.experience || [],
    education: content.about.education || [],
    toolGroups: content.about.toolGroups || [],
    services: (content.services.items || []).map(s => [s.name, s.body]),
    workflow: (content.services.howItems || []).map((w, i) => `${i + 1}. ${w.title} — ${w.body}`)
  };

  const [store, setStore] = useState(() => {
    try { sessionStorage.removeItem(STORE_KEY); } catch {}
    return { open: false, history: [], ctx: { lastProject: null, lastTopic: null, brief: '' } };
  });

  const [inputVal, setInputVal] = useState('');
  const [streamingState, setStreamingState] = useState({ active: false, phase: 'idle', partial: '' });
  const [statusText, setStatusText] = useState('AI Agent · Ready to help');
  const [copiedKey, setCopiedKey] = useState('');

  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);
  const skyRef = useRef(null);
  const headCrtRef = useRef(null);
  const fabCrtRef = useRef(null);

  const moodRef = useRef({ mood: 'idle', until: 0 });
  const streamRef = useRef({ timer: 0, cancel: null });
  const openRef = useRef(store.open);
  openRef.current = store.open;
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    let raf = 0;
    let time = 0;
    let prev = 0;

    const drawAll = () => {
      const m = moodRef.current;
      let activeMood = m.mood;
      if (m.until && performance.now() >= m.until && m.mood === 'heart') {
        m.mood = 'idle';
        m.until = 0;
        activeMood = 'idle';
      }
      if (fabCrtRef.current) drawMiniCRT(fabCrtRef.current.getContext('2d'), fabCrtRef.current.width, time, activeMood);
      if (openRef.current) {
        if (headCrtRef.current) drawMiniCRT(headCrtRef.current.getContext('2d'), headCrtRef.current.width, time, activeMood);
        if (skyRef.current) drawHeadSky(skyRef.current, time);
      }
    };

    const loop = now => {
      raf = 0;
      if (pausedRef.current || document.hidden || !openRef.current) return;
      if (!prev) prev = now - 32;
      if (now - prev >= 32) {
        time += Math.min(80, now - prev);
        prev = now;
        drawAll();
      }
      raf = requestAnimationFrame(loop);
    };

    const wake = () => {
      drawAll();
      if (!raf && openRef.current && !pausedRef.current && !document.hidden) raf = requestAnimationFrame(loop);
    };

    document.addEventListener('visibilitychange', wake);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [store.open, paused, streamingState.phase, statusText]);

  const setMood = (mood, holdMs = 0, label = '') => {
    moodRef.current = { mood, until: holdMs ? performance.now() + holdMs : 0 };
    if (label) setStatusText(label);
  };

  const scrollToBottom = (force = false) => {
    const el = bodyRef.current;
    if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 95;
    if (force || near) el.scrollTop = el.scrollHeight;
  };

  useEffect(() => {
    scrollToBottom(true);
  }, [store.history.length, store.open]);

  useEffect(() => {
    if (streamingState.active) scrollToBottom(false);
  }, [streamingState.partial, streamingState.active]);

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape' && store.open) {
        setStore(s => ({ ...s, open: false }));
        fabRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [store.open]);

  useEffect(() => () => {
    clearTimeout(streamRef.current.timer);
  }, []);

  const buildAnswer = (userText, currentCtx) => {
    const nextCtx = { ...currentCtx };
    const q = normalize(userText);
    const ml = isManglishQuery(userText);
    const words = new Set(q.split(' ').filter(Boolean));
    const hasAny = arr => arr.some(k => q.includes(k) || words.has(k));

    if (hasAny(['pause animation', 'stop animation', 'freeze animation', 'animation stop'])) {
      if (!paused) toggleMotion();
      return {
        nextCtx,
        res: {
          text: ml ? 'Animations ഇപ്പോൾ pause ചെയ്തിട്ടുണ്ട്. വീണ്ടും play ആക്കാൻ താഴത്തെ Play ബട്ടൺ അമർത്താം.' : 'Animations are paused now. You can resume them anytime with the Play button.',
          chips: [{ label: 'Show selected projects', prompt: 'Show your selected projects' }]
        }
      };
    }

    if (hasAny(['play music', 'music on', 'turn on music', 'ambient music', 'paattu', 'song'])) {
      if (!playing) toggleSound();
      return {
        nextCtx,
        res: {
          text: ml ? 'Ambient music ഓൺ ആക്കിയിട്ടുണ്ട്. മറ്റ് പേജുകളിലേക്ക് മാറിയാലും താഴേക്ക് സ്ക്രോൾ ചെയ്താലും ഇത് തുടർന്നും പ്ലേ ആകും!' : 'Ambient music is now playing — and in this React app it continues smoothly across scrolling and page changes.',
          chips: [{ label: 'View Works', to: '/works' }, { label: 'Ask about projects', prompt: 'Tell me about Finora' }]
        }
      };
    }

    if (hasAny(['open works', 'go to works', 'works page', 'all works']) && q.split(' ').length <= 5) {
      return {
        nextCtx,
        res: {
          text: `Here is a quick jump to all **${PROJECTS.length} portfolio case studies** across the catalogue.`,
          cards: PROJECTS.slice(0, 3),
          chips: [{ label: 'Open Works page', to: '/works', primary: true }, { label: 'Filter E-commerce', prompt: 'Show e-commerce projects' }]
        }
      };
    }

    if (hasAny(['open about', 'go to about', 'about page'])) {
      return {
        nextCtx,
        res: {
          text: 'Muhammed K is a **UI/UX Designer & Front-End Developer** from Kerala, India with experience at **Duplex Solutions Co** and **Febno Technologies**.',
          chips: [{ label: 'Open About page', to: '/about', primary: true }, { label: 'Download CV', download: PROFILE.cv }]
        }
      };
    }

    if (hasAny(['need a website', 'build a website', 'want a website', 'need an app', 'redesign my', 'website venam', 'app venam', 'project discuss', 'freelance', 'hire you', 'available for', 'cost', 'pricing', 'price', 'rate', 'budget', 'quote', 'ethra', 'paisa'])) {
      nextCtx.lastTopic = 'hire';
      nextCtx.brief = userText.trim();
      const briefMsg = `Hi Muhammed, I visited your portfolio and would like to discuss a project: "${userText.trim()}"`;
      const waHref = `${PROFILE.whatsappUrl}?text=${encodeURIComponent(briefMsg)}`;
      const mailHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent('Project enquiry via Portfolio AI')}&body=${encodeURIComponent(briefMsg)}`;
      return {
        nextCtx,
        res: {
          text: ml
            ? `തീർച്ചയായും! **${PROFILE.name}** പുതിയ freelance & design/front-end പ്രോജക്റ്റുകൾക്കായി ഇപ്പോൾ ലഭ്യമാണ് (**Kerala, India · Worldwide**).\n\n- പ്രോജക്റ്റിന്റെ scope, പേജുകൾ, ഫീച്ചറുകൾ എന്നിവ അനുസരിച്ചാണ് കോസ്റ്റും ടൈംലൈനും നിശ്ചയിക്കുന്നത്.\n- താഴെ കാണുന്ന ബട്ടൺ വഴി ഈ ഡീറ്റെയിൽസോടെ തന്നെ നേരിട്ട് **WhatsApp**-ലോ **Email**-ലോ മെസ്സേജ് അയക്കാം:`
            : `Great news — **${PROFILE.name}** is currently available for freelance & product engagements worldwide.\n\n**How projects are scoped:**\n- We align on pages, core user flows, visual design vs front-end code scope, and target timeline.\n- You can send your brief directly below with this message pre-filled:`,
          chips: [
            { label: 'Send via WhatsApp ↗', href: waHref, external: true, primary: true },
            { label: 'Open Email Draft', href: mailHref, external: true },
            { label: 'Open Contact Page', to: '/contact' },
            { label: 'Download CV', download: PROFILE.cv }
          ]
        }
      };
    }

    const isFollowUp = nextCtx.lastProject && hasAny(['this project', 'that project', 'live link', 'live site', 'demo', 'link', 'tech', 'stack', 'built with', 'details', 'more about it', 'ithinte', 'athinte', 'more']);
    const exactProj = PROJECTS.find(p =>
      q.includes(p.id) ||
      q.includes(p.name.toLowerCase()) ||
      (Array.isArray(p.tags) && p.tags.some(t => words.has(t) && t.length > 3 && !['website', 'design', 'store', 'food', 'app'].includes(t)))
    );
    const activeProj = exactProj || (isFollowUp ? PROJECTS.find(p => p.id === nextCtx.lastProject) : null);

    if (activeProj) {
      nextCtx.lastProject = activeProj.id;
      nextCtx.lastTopic = 'project';
      const askStack = hasAny(['stack', 'tech', 'tool', 'built with', 'use', 'code', 'framework', 'react']);
      const stackText = Array.isArray(activeProj.stack) ? activeProj.stack.join(', ') : String(activeProj.stack || '');
      const body = askStack
        ? `**${activeProj.name}** (${activeProj.category}) was crafted as **${activeProj.role}**.\n\n- **Tools & Stack:** ${stackText || 'Figma, Web'}\n- **Core Solution:** ${activeProj.decision}`
        : (ml
          ? `**${activeProj.name}** (${activeProj.category}) — *${activeProj.role}*\n\n${activeProj.summary || activeProj.brief}\n\n- **പ്രധാന അപ്രോച്ച്:** ${activeProj.decision}${stackText ? `\n- **ഉപയോഗിച്ച ടൂളുകൾ:** ${stackText}` : ''}`
          : `**${activeProj.name}** is a **${activeProj.category}** project where Muhammed handled **${activeProj.role}**.\n\n${activeProj.summary || activeProj.brief}\n\n- **Design & Build Decision:** ${activeProj.decision}${stackText ? `\n- **Stack:** ${stackText}` : ''}`);
      return {
        nextCtx,
        res: {
          text: body,
          cards: [activeProj],
          chips: [
            { label: `Open ${activeProj.name} Case Study`, to: `/works/${activeProj.slug}`, primary: true },
            { label: 'Live Website ↗', href: activeProj.link, external: true },
            { label: 'Show other projects', prompt: 'Show all other projects' }
          ]
        }
      };
    }

    if (hasAny(['bizdot', 'erp', 'duplex'])) {
      nextCtx.lastTopic = 'experience';
      return {
        nextCtx,
        res: {
          text: ml
            ? `**Duplex Solutions Co (Feb – Jul 2026, Manjeri)**-ൽ **UI/UX Designer** ആയിരുന്ന സമയത്താണ് **BizDot ERP** ഡാഷ്ബോർഡ് redesign ചെയ്തത്:\n\n- പ്രധാന tables, filters, forms, internal pages എല്ലാം Figma-യിൽ ലളിതമായി പുതുക്കി.\n- ആ മാറ്റങ്ങൾ നേരിട്ട് existing front-end കോഡിലും build ചെയ്തു.\n- കൂടാതെ Saudi Arabia, UAE, Qatar ക്ലയന്റുകൾക്കായി responsive വെബ്സൈറ്റുകളും ചെയ്തു.`
            : `At **Duplex Solutions Co** (Feb – Jul 2026, Manjeri), Muhammed redesigned the **BizDot ERP** dashboard and internal workflows in Figma — then implemented those changes directly into the live front end.\n\nHe also designed and built responsive websites for clients across **Saudi Arabia, the UAE, and Qatar**.`,
          cards: PROJECTS.filter(p => p.id === 'finora').length ? [PROJECTS.find(p => p.id === 'finora')] : PROJECTS.slice(0, 1),
          chips: [
            { label: 'View About & Experience', to: '/about', primary: true },
            { label: 'Explore Finora Dashboard', to: '/works/finora' },
            { label: 'Dashboard Redesign Service', prompt: 'How do you handle dashboard redesigns?' }
          ]
        }
      };
    }

    if (hasAny(['hi', 'hello', 'hey', 'hai', 'namaskaram', 'good morning', 'good afternoon', 'good evening', 'sugham', 'who are you', 'what can you do', 'nee aaran', 'entha']) && q.split(' ').length <= 6) {
      return {
        nextCtx,
        res: {
          text: ml
            ? `ഹായ്! ഞാൻ **Muhammed K**-യുടെ **AI Portfolio Agent** ആണ്.\n\nനിങ്ങൾക്ക് എന്നോട് താഴെ പറയുന്ന കാര്യങ്ങൾ ചോദിക്കാം:\n- **Projects & Case Studies** (Finora, FreshCart, Ronarai, Nadvora, Styleora, Gemini Award)\n- **Experience & Tools** (Duplex Solutions, Figma, React, HTML/CSS/JS)\n- **Hiring, Services, അല്ലെങ്കിൽ Resume / CV**`
            : `Hi there! I’m **Muhammed K’s AI Portfolio Agent**.\n\nAsk me anything like you would in ChatGPT — about his **6 featured projects**, **BizDot ERP & GCC client experience**, **Figma-to-React workflow**, or **how to start a project together**.`,
          chips: [
            { label: 'Best projects', prompt: 'Show selected projects' },
            { label: 'Skills & tools', prompt: 'What tools and tech stack do you use?' },
            { label: 'Work experience', prompt: 'Tell me about your work experience' },
            { label: 'Download CV', download: PROFILE.cv }
          ]
        }
      };
    }

    if (hasAny(['project', 'work', 'portfolio', 'case study', 'ecommerce', 'e commerce', 'react', 'dashboard', 'website', 'kanikku', 'kanikk', 'show all', 'best'])) {
      nextCtx.lastTopic = 'projects';
      let picked = PROJECTS.slice(0, 3);
      let intro = '';
      if (hasAny(['react', 'dashboard', 'product', 'finance'])) {
        const dash = PROJECTS.filter(p => p.group === 'Products' || p.id === 'freshcart');
        picked = dash.length ? dash.slice(0, 3) : PROJECTS.slice(0, 2);
        intro = 'For product & dashboard work, check out these highlighted builds:';
        if (picked[0]) nextCtx.lastProject = picked[0].id;
      } else if (hasAny(['ecommerce', 'e commerce', 'shop', 'store', 'grocery', 'fashion'])) {
        const ecom = PROJECTS.filter(p => p.group === 'E-commerce');
        picked = ecom.length ? ecom : PROJECTS.slice(0, 2);
        intro = 'Here are the **e-commerce storefronts** built end-to-end from UI design to responsive front end:';
        if (picked[0]) nextCtx.lastProject = picked[0].id;
      } else if (hasAny(['restaurant', 'travel', 'event', 'website', 'marketing'])) {
        const web = PROJECTS.filter(p => p.group === 'Websites');
        picked = web.length ? web.slice(0, 3) : PROJECTS.slice(0, 3);
        intro = 'Here are responsive **website builds** spanning hospitality, travel, and events:';
        if (picked[0]) nextCtx.lastProject = picked[0].id;
      } else if (q.includes('other')) {
        picked = PROJECTS.slice(3, 6).length ? PROJECTS.slice(3, 6) : PROJECTS.slice(0, 3);
        intro = 'Here are more featured projects from the catalogue:';
      } else {
        intro = ml
          ? `**${PROFILE.name}**-യുടെ തിരഞ്ഞെടുത്ത പ്രോജക്റ്റുകളിൽ പ്രധാനപ്പെട്ടവ ഇവയാണ് (**മൊത്തം ${PROJECTS.length} എണ്ണം**):`
          : `${PROFILE.name} has **${PROJECTS.length} selected projects** spanning dashboards, e-commerce, and responsive websites. Here are highlights to explore:`;
      }
      return {
        nextCtx,
        res: {
          text: intro,
          cards: picked,
          chips: [
            { label: `Browse All ${PROJECTS.length} Works`, to: '/works', primary: true },
            { label: 'Show E-commerce Work', prompt: 'Show e-commerce projects' },
            { label: 'Ask about BizDot ERP', prompt: 'Tell me about BizDot ERP' }
          ]
        }
      };
    }

    if (hasAny(['experience', 'company', 'career', 'job', 'intern', 'febno', 'education', 'college', 'degree', 'diploma', 'arabic', 'about', 'background', 'kerala', 'where', 'evide', 'evde', 'padichath'])) {
      nextCtx.lastTopic = 'experience';
      const expLines = PROFILE.experience.map(e => `- **${e.company}** (${e.period}) — *${e.role}*: ${e.details}`).join('\n');
      const eduLines = PROFILE.education.map(ed => `- ${ed.title} — ${ed.period}`).join('\n');
      return {
        nextCtx,
        res: {
          text: ml
            ? `**Muhammed K** (കേരളം, ഇന്ത്യ) — UI/UX ഡിസൈനും ഫ്രണ്ട്-എൻഡ് കോഡിംഗും ഒരുമിച്ച് ചെയ്യുന്ന ഡിസൈനറാണ്.\n\n**പ്രവർത്തന പരിചയം:**\n${expLines}\n\n**വിദ്യാഭ്യാസം:**\n${eduLines}`
            : `**${PROFILE.name}** is based in **${PROFILE.location}** and bridges UI/UX design with front-end development.\n\n**Experience:**\n${expLines}\n\n**Education:**\n${eduLines}`,
          chips: [
            { label: 'Open About Page', to: '/about', primary: true },
            { label: 'Download CV (PDF)', download: PROFILE.cv },
            { label: 'View Tech Stack', prompt: 'What tools does he use?' }
          ]
        }
      };
    }

    if (hasAny(['tool', 'skill', 'stack', 'tech', 'figma', 'html', 'css', 'javascript', 'bootstrap', 'photoshop', 'canva', 'ai', 'claude', 'chatgpt', 'gemini', 'vercel', 'git'])) {
      nextCtx.lastTopic = 'tools';
      const toolLines = PROFILE.toolGroups
        .map(g => `- **${g.title}:** ${g.items.map(i => i.label).join(', ')}`)
        .join('\n');
      return {
        nextCtx,
        res: {
          text: `${PROFILE.name} works across the full interface & front-end stack:\n\n${toolLines}`,
          chips: [
            { label: 'See React Dashboard (Finora)', prompt: 'Tell me about Finora' },
            { label: 'See Tools Grid on About', to: '/about#tools', primary: true },
            { label: 'Explore Services', prompt: 'What services do you offer?' }
          ]
        }
      };
    }

    if (hasAny(['service', 'offer', 'workflow', 'process', 'how do you work', 'deliverable', 'prototype', 'handoff', 'can you'])) {
      nextCtx.lastTopic = 'services';
      const svc = PROFILE.services.map(([k, v]) => `- **${k}:** ${v}`).join('\n');
      const wf = PROFILE.workflow.map(s => `- ${s}`).join('\n');
      return {
        nextCtx,
        res: {
          text: `Here is how Muhammed helps teams take ideas from sketch to live code:\n\n${svc}\n\n**4-Step Workflow:**\n${wf}`,
          chips: [
            { label: 'Open Services Page', to: '/services', primary: true },
            { label: 'Start a Project', to: '/contact' },
            { label: 'See Case Studies', prompt: 'Show selected projects' }
          ]
        }
      };
    }

    if (hasAny(['cv', 'resume', 'pdf', 'contact', 'email', 'mail', 'whatsapp', 'phone', 'number', 'linkedin', 'github', 'reach', 'message', 'call'])) {
      nextCtx.lastTopic = 'contact';
      return {
        nextCtx,
        res: {
          text: ml
            ? `**Muhammed K**-യെ നേരിട്ട് ബന്ധപ്പെടാൻ താഴെയുള്ള വഴികൾ ഉപയോഗിക്കാം:\n\n- **Email:** \`${PROFILE.email}\`\n- **WhatsApp:** \`${PROFILE.whatsapp}\`\n- **Location:** ${PROFILE.location}`
            : `You can reach **${PROFILE.name}** directly through any of these channels:\n\n- **Email:** \`${PROFILE.email}\`\n- **WhatsApp:** \`${PROFILE.whatsapp}\`\n- **Location:** ${PROFILE.location}`,
          chips: [
            { label: 'WhatsApp ↗', href: PROFILE.whatsappUrl, external: true, primary: true },
            { label: 'Copy Email', copyEmail: PROFILE.email },
            { label: 'Download CV', download: PROFILE.cv },
            { label: 'GitHub ↗', href: PROFILE.github, external: true },
            { label: 'LinkedIn ↗', href: PROFILE.linkedin, external: true }
          ]
        }
      };
    }

    if (hasAny(['thanks', 'thank you', 'nice', 'awesome', 'great', 'cool', 'good', 'super', 'nanni', 'poli', 'kollaam', 'superb'])) {
      return {
        nextCtx,
        res: {
          text: ml
            ? 'സന്തോഷം! കൂടുതൽ എന്തെങ്കിലും പ്രോജക്റ്റിനെക്കുറിച്ചോ സർവ്വീസുകളെക്കുറിച്ചോ അറിയണമെങ്കിൽ ചോദിക്കൂ.'
            : 'Glad that helped! Feel free to ask about any specific project, front-end stack, or starting a collaboration.',
          chips: [
            { label: 'View All Works', to: '/works' },
            { label: 'Contact Muhammed', to: '/contact' }
          ]
        }
      };
    }

    return {
      nextCtx,
      res: {
        text: ml
          ? `നിങ്ങൾ ചോദിച്ച കാര്യത്തിന് **Muhammed K**-യുടെ പോർട്ട്‌ഫോളിയോയിലെ വിവരങ്ങൾ അനുസരിച്ച് സഹായിക്കാം. പ്രോജക്റ്റുകൾ (Finora, FreshCart, Ronarai, Nadvora, Styleora, Gemini Award), **Duplex Solutions / BizDot ERP**, ടൂളുകൾ (Figma, React, HTML/CSS/JS), അല്ലെങ്കിൽ കോൺടാക്റ്റ് / CV എന്നിവയെക്കുറിച്ച് ചോദിച്ചു നോക്കൂ.`
          : `I specialize in answering questions about **Muhammed K’s** portfolio — including his **6 live projects**, **BizDot ERP redesign**, **Figma & React stack**, **services workflow**, and **availability for new work**.\n\nTry picking a topic below or asking directly about any project or skill!`,
        chips: [
          { label: 'Explore 6 Projects', prompt: 'Show selected projects' },
          { label: 'Experience & BizDot ERP', prompt: 'Tell me about BizDot ERP' },
          { label: 'Tech Stack & Tools', prompt: 'What tools and tech stack do you use?' },
          { label: 'Hire / Contact', prompt: 'I want to build a website' }
        ]
      }
    };
  };

  async function fetchOptionalExternalAI(prompt, history) {
    const endpoint = window.MK_AI_ENDPOINT || document.querySelector('meta[name="ai-endpoint"]')?.content;
    if (!endpoint) return null;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          history: history.slice(-8).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),
          portfolio: { profile: PROFILE, projects: PROJECTS }
        })
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data && typeof data.reply === 'string' && data.reply.trim()) {
        return { text: data.reply.trim(), cards: data.cards || null, chips: data.chips || null };
      }
    } catch {}
    return null;
  }

  const goToInternalRoute = to => {
    if (window.innerWidth < 640) setStore(s => ({ ...s, open: false }));
    navigate(to);
  };

  const submitPrompt = async raw => {
    const text = raw.trim();
    if (!text) return;
    if (streamRef.current.cancel) streamRef.current.cancel();

    const userMsg = { role: 'user', text };
    const prevHistory = [...store.history, userMsg];
    const { nextCtx, res: localRes } = buildAnswer(text, store.ctx);

    setStore(s => ({ ...s, history: prevHistory, ctx: nextCtx }));

    const remoteRes = await fetchOptionalExternalAI(text, prevHistory);
    const finalRes = remoteRes || localRes;
    const aiMsg = { role: 'ai', text: finalRes.text, cards: finalRes.cards || null, chips: finalRes.chips || null };

    if (paused) {
      setStore(s => ({ ...s, history: [...prevHistory, aiMsg] }));
      return;
    }

    const tokens = aiMsg.text.match(/\S+\s*|\n+/g) || [aiMsg.text];
    let idx = 0;
    let stopped = false;

    setMood('thinking', 0, 'Thinking...');
    setStreamingState({ active: true, phase: 'thinking', partial: '' });

    const finishStream = () => {
      clearTimeout(streamRef.current.timer);
      streamRef.current.cancel = null;
      const finalText = stopped ? tokens.slice(0, idx).join('').trim() || aiMsg.text : aiMsg.text;
      const committed = { ...aiMsg, text: finalText };
      setStreamingState({ active: false, phase: 'idle', partial: '' });
      setStore(s => ({ ...s, history: [...prevHistory, committed] }));
      setMood('heart', 1400, 'AI Agent · Online');
      setTimeout(() => {
        if (moodRef.current.mood === 'heart') setStatusText('AI Agent · Ready to help');
      }, 1450);
    };

    streamRef.current.cancel = () => {
      stopped = true;
      finishStream();
    };

    const tickStream = () => {
      if (stopped) return;
      if (idx === 0) setMood('talking', 0, 'Writing reply...');
      const chunk = idx < 4 ? 1 : 2;
      idx = Math.min(tokens.length, idx + chunk);
      const partial = tokens.slice(0, idx).join('');
      setStreamingState({ active: true, phase: 'streaming', partial });
      if (idx >= tokens.length) {
        finishStream();
        return;
      }
      const last = tokens[idx - 1] || '';
      const delay = /[.!?]\s*$/.test(last) ? 72 : /[\n,]/.test(last) ? 40 : 20;
      streamRef.current.timer = setTimeout(tickStream, delay);
    };

    streamRef.current.timer = setTimeout(tickStream, 360);
  };

  const handleSubmit = e => {
    e.preventDefault();
    if (streamingState.active && streamRef.current.cancel) {
      streamRef.current.cancel();
      return;
    }
    if (!inputVal.trim()) return;
    const text = inputVal;
    setInputVal('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
    submitPrompt(text);
  };

  const handleCopyMsg = (text, key) => {
    navigator.clipboard?.writeText(text.replace(/\*\*/g, '')).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(prev => (prev === key ? '' : prev)), 2000);
  };

  return (
    <div id="mk-chat" className={`mk-chat${store.open ? ' open' : ''}`}>
      <div className="mk-panel" id="mk-panel" role="dialog" aria-label="Muhammed K AI Assistant" aria-hidden={!store.open}>
        <div className="mk-head">
          <canvas ref={skyRef} className="mk-sky" width="380" height="78" aria-hidden="true" />
          <div className="mk-crt" aria-hidden="true"><canvas ref={headCrtRef} width="48" height="48" /></div>
          <div className="mk-meta">
            <div className="mk-title">Muhammed K<span className="mk-dot" aria-hidden="true" /></div>
            <div className="mk-status"><i aria-hidden="true" /><span id="mk-agent-state">{statusText}</span></div>
          </div>
          <div className="mk-head-btns">
            <button
              className="mk-iconbtn"
              type="button"
              id="mk-reset"
              aria-label="Start new chat"
              title="New chat"
              onClick={() => {
                if (streamRef.current.cancel) streamRef.current.cancel();
                setStore(s => ({ ...s, history: [], ctx: { lastProject: null, lastTopic: null, brief: '' } }));
                setMood('idle', 0, 'AI Agent · Ready to help');
                inputRef.current?.focus();
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 0 1 13.7-5.6L20 9m0-5v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15m0 5v-5h5" /></svg>
            </button>
            <button
              className="mk-iconbtn"
              type="button"
              id="mk-close"
              aria-label="Close chat"
              title="Close"
              onClick={() => { setStore(s => ({ ...s, open: false })); fabRef.current?.focus(); }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
        </div>

        <div ref={bodyRef} className="mk-body" id="mk-body" aria-live="polite" data-lenis-prevent>
          <div className="mk-welcome">
            <p>Hi! Ask me anything about <strong>Muhammed K</strong> — live case studies, <strong>Figma + React</strong> craft, BizDot ERP experience, or starting a project.</p>
            <div className="mk-starters">
              {[
                ['Selected projects', 'Show selected projects'],
                ['Tech stack', 'What tools and tech stack do you use?'],
                ['Experience', 'Tell me about BizDot ERP and Duplex Solutions'],
                ['Hire / Quote', 'I want to build a website or product']
              ].map(([label, prompt]) => (
                <button key={label} type="button" className="mk-starter" onClick={() => submitPrompt(prompt)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {store.history.map((msg, i) => (
            <div key={i} className={`mk-msg ${msg.role === 'user' ? 'user' : 'ai'}`}>
              {msg.role === 'user' ? (
                <div className="mk-bubble">{msg.text}</div>
              ) : (
                <>
                  <div className="mk-bubble">
                    <div className="mk-bubble-top">
                      <span className="mk-badge">MK Agent</span>
                      <button type="button" className="mk-copy" aria-label="Copy response" onClick={() => handleCopyMsg(msg.text, `m${i}`)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3" /><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" /></svg>
                        <span>{copiedKey === `m${i}` ? 'Copied ✓' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className="mk-prose" dangerouslySetInnerHTML={{ __html: formatMd(msg.text) }} />
                    {msg.cards && msg.cards.length > 0 && (
                      <div className="mk-cards">
                        {msg.cards.map(p => (
                          <div key={p.id} className="mk-card">
                            <img src={p.coverImage || `/assets/${p.id}.webp`} alt="" loading="lazy" />
                            <div className="mk-card-info">
                              <b>{p.name}</b>
                              <small>{p.category} · {p.role}</small>
                              <div className="mk-card-links">
                                <a href={`/works/${p.slug}`} onClick={ev => { ev.preventDefault(); goToInternalRoute(`/works/${p.slug}`); }}>
                                  Case study
                                </a>
                                <a href={p.link} target="_blank" rel="noopener noreferrer">Live site ↗</a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {msg.chips && msg.chips.length > 0 && (
                    <div className="mk-chips">
                      {msg.chips.map((c, ci) => {
                        const cls = `mk-chip${c.primary ? ' primary' : ''}`;
                        if (c.download) {
                          return <a key={ci} className={cls} href={c.download} download="Muhammed-K-CV.pdf">{c.label}</a>;
                        }
                        if (c.href) {
                          return <a key={ci} className={cls} href={c.href} target="_blank" rel="noopener noreferrer">{c.label}</a>;
                        }
                        if (c.to) {
                          return (
                            <button key={ci} type="button" className={cls} onClick={() => goToInternalRoute(c.to)}>
                              {c.label}
                            </button>
                          );
                        }
                        return (
                          <button
                            key={ci}
                            type="button"
                            className={cls}
                            onClick={() => {
                              if (c.copyEmail) handleCopyMsg(c.copyEmail, `c${i}-${ci}`);
                              else if (c.prompt) submitPrompt(c.prompt);
                            }}
                          >
                            {copiedKey === `c${i}-${ci}` ? 'Email copied ✓' : c.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}

          {streamingState.active && (
            <div className="mk-msg ai">
              <div className="mk-bubble">
                <div className="mk-bubble-top">
                  <span className="mk-badge">MK Agent</span>
                </div>
                <div className="mk-prose">
                  {streamingState.phase === 'thinking' ? (
                    <span className="mk-think" aria-label="Thinking"><span /><span /><span /></span>
                  ) : (
                    <>
                      <span dangerouslySetInnerHTML={{ __html: formatMd(streamingState.partial) }} />
                      <span className="mk-cursor" aria-hidden="true" />
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mk-foot">
          <form className="mk-form" id="mk-form" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              className="mk-input"
              id="mk-input"
              rows="1"
              maxLength={600}
              placeholder="Ask about projects, skills, or hiring..."
              value={inputVal}
              onChange={e => {
                setInputVal(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(90, e.target.scrollHeight) + 'px';
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <button
              className={`mk-send${streamingState.active ? ' is-stop' : ''}`}
              id="mk-send"
              type={streamingState.active ? 'button' : 'submit'}
              aria-label={streamingState.active ? 'Stop generating' : 'Send message'}
              title={streamingState.active ? 'Stop generating' : 'Send'}
              onClick={streamingState.active ? handleSubmit : undefined}
            >
              {streamingState.active ? (
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" /></svg>
              )}
            </button>
          </form>
          <p className="mk-hint">Portfolio AI Agent · Ask in English or Manglish</p>
        </div>
      </div>

      <button
        ref={fabRef}
        className="mk-fab"
        id="mk-fab"
        type="button"
        aria-expanded={store.open}
        aria-controls="mk-panel"
        onClick={() => {
          const next = !store.open;
          setStore(s => ({ ...s, open: next }));
          if (next) setTimeout(() => inputRef.current?.focus(), 80);
        }}
      >
        <span className="mk-fab-crt" aria-hidden="true"><canvas ref={fabCrtRef} width="36" height="36" /></span>
        <span>Ask AI</span>
        <span className="mk-fab-live" aria-hidden="true" />
      </button>
    </div>
  );
}
