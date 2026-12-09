// Hero-harmonized Pixel CRT AI Agent Chatbot for Muhammed K Portfolio
(() => {
 if (document.getElementById('mk-chat')) return;

 const iconHref = document.querySelector('link[rel="icon"]')?.getAttribute('href') || 'assets/mark.svg';
 const ROOT = iconHref.replace(/assets\/mark\.svg$/, '');
 const isFile = location.protocol === 'file:';
 const pageUrl = p => {
  const [rawPath, hashPart] = p.split('#');
  const clean = rawPath.replace(/^\/+/, '');
  let base = clean;
  if (!clean) base = ROOT + (isFile ? 'index.html' : '');
  else if (clean.endsWith('/')) base = ROOT + clean + (isFile ? 'index.html' : '');
  else base = ROOT + clean;
  return base + (hashPart ? '#' + hashPart : '');
 };
 const assetUrl = f => ROOT + 'assets/' + f.replace(/^\/+/, '');
 const markInternalNav = () => {
  try {
   sessionStorage.setItem('mk_nav', String(Date.now()));
   if (innerWidth < 640) {
    state.open = false;
    saveState();
   }
  } catch {}
 };

 const STORE_KEY = 'mk_chat_v1';
 const reduceQ = matchMedia('(prefers-reduced-motion: reduce)');
 const isMotionPaused = () => reduceQ.matches || document.documentElement.classList.contains('paused');

 // Verified portfolio knowledge base
 const PROJECTS = [
  {
   id: 'finora',
   slug: 'finora',
   img: 'finora.webp',
   name: 'Finora',
   category: 'Personal finance dashboard',
   group: 'Products',
   role: 'Product design & development',
   stack: ['React', 'Recharts', 'Figma', 'JavaScript', 'CSV Exports'],
   link: 'https://finorapersonal.vercel.app/',
   summary: 'A personal finance dashboard built to answer two questions quickly: how much money is left, and where it went.',
   decision: 'Separated balance & monthly totals from category detail breakdowns with trend lines, budgets, savings goals, recurring transactions, and CSV export.',
   tags: ['finora', 'finance', 'dashboard', 'react', 'recharts', 'product', 'budget', 'app', 'chart', 'saas']
  },
  {
   id: 'ronarai',
   slug: 'ronarai',
   img: 'ronaraiksa.webp',
   name: 'Ronarai',
   category: 'Restaurant website',
   group: 'Websites',
   role: 'UI/UX design & front-end development',
   stack: ['Figma', 'HTML5', 'CSS3', 'Bootstrap', 'JavaScript'],
   link: 'https://ronaraiksa.com/',
   summary: 'Mobile-first restaurant website and visual menu built so guests can scan dishes fast while deciding what to order.',
   decision: 'Built a direct route to categorized menus from the home screen with consistent dish card placement across food photography.',
   tags: ['ronarai', 'restaurant', 'food', 'menu', 'saudi', 'ksa', 'bootstrap', 'website', 'hospitality']
  },
  {
   id: 'nadvora',
   slug: 'nadvora',
   img: 'nadvora.webp',
   name: 'Nadvora',
   category: 'Travel & hospitality',
   group: 'Websites',
   role: 'Web design & front-end development',
   stack: ['Figma', 'HTML5', 'CSS3', 'JavaScript'],
   link: 'https://nadvoratravel.vercel.app/',
   summary: 'Responsive travel storefront with a destination directory and consistent stay comparison views.',
   decision: 'Led with scenic landscape photography, trimmed editorial clutter, and kept filters close to destination results.',
   tags: ['nadvora', 'travel', 'hotel', 'stay', 'hospitality', 'booking', 'directory', 'website']
  },
  {
   id: 'gemini',
   slug: 'gemini-music-award',
   img: 'gemini.webp',
   name: 'Gemini Music Award',
   category: 'Event & audition website',
   group: 'Websites',
   role: 'UI/UX design & front-end development',
   stack: ['Figma', 'Responsive Web', 'HTML5', 'CSS3', 'JavaScript'],
   link: 'https://geminimusicaward.com/',
   summary: 'Event showcase & audition platform for the Gemini National Music Talent Hunt covering five age categories.',
   decision: 'Paired direct registration paths with eligibility rules, jury profiles, event highlights, and a responsive showcase carousel.',
   tags: ['gemini', 'music', 'award', 'event', 'audition', 'talent', 'website']
  },
  {
   id: 'freshcart',
   slug: 'freshcart',
   img: 'freshcart.webp',
   name: 'FreshCart',
   category: 'Grocery e-commerce',
   group: 'E-commerce',
   role: 'UI/UX design & development',
   stack: ['Figma', 'E-commerce UI', 'Front-End Dev', 'Cart & Admin Flow'],
   link: 'https://freshcartgrocery.vercel.app/',
   summary: 'Fast grocery storefront designed for shoppers picking multiple items across departments without losing speed.',
   decision: 'Aligned prices, quantities, and add-to-cart controls consistently across category grids, offers, checkout flow, and an admin panel.',
   tags: ['freshcart', 'grocery', 'ecommerce', 'e-commerce', 'shop', 'store', 'cart', 'checkout', 'admin']
  },
  {
   id: 'styleora',
   slug: 'styleora',
   img: 'styleora.webp',
   name: 'Styleora',
   category: 'Fashion e-commerce',
   group: 'E-commerce',
   role: 'Web design & front-end development',
   stack: ['Figma', 'Editorial Storefront', 'HTML5', 'CSS3', 'JavaScript'],
   link: 'https://styleorashop.vercel.app/',
   summary: 'Campaign-driven fashion storefront pairing bold lookbook imagery with clean collection browsing.',
   decision: 'Kept primary navigation concise so hero photography leads smoothly into structured, comparable product cards.',
   tags: ['styleora', 'fashion', 'clothing', 'ecommerce', 'e-commerce', 'shop', 'storefront', 'editorial']
  }
 ];

 const PROFILE = {
  name: 'Muhammed K',
  title: 'UI/UX Designer & Front-End Developer',
  location: 'Kerala, India (IST)',
  email: 'muhammedklkm@gmail.com',
  whatsapp: '+91 96562 16086',
  whatsappUrl: 'https://wa.me/919656216086',
  linkedin: 'https://www.linkedin.com/in/kmuhammed/',
  github: 'https://github.com/muhammedklk',
  cv: 'Muhammed-K-CV.pdf',
  experience: [
   {
    company: 'Duplex Solutions Co',
    period: 'February – July 2026 · Manjeri',
    role: 'UI/UX Designer',
    details: 'Redesigned the BizDot ERP dashboard and internal pages in Figma, then implemented those UI updates directly in the front end. Also designed and built responsive websites for clients in Saudi Arabia, the UAE, and Qatar.'
   },
   {
    company: 'Febno Technologies',
    period: 'January – February 2026 · Calicut',
    role: 'UI/UX Design Intern',
    details: 'Created wireframes and reusable component systems in Figma, then translated layouts into responsive pages using HTML, CSS, JavaScript, and Bootstrap.'
   }
  ],
  education: [
   'Skill Diploma in UI/UX Designing — Techno Dot Academy (2025)',
   'BA in Arabic — Sree Narayana Guru Open University (2022 – 2025)'
  ],
  tools: {
   Design: ['Figma', 'Photoshop', 'Canva'],
   Development: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Bootstrap'],
   AI: ['Antigravity', 'ChatGPT', 'Gemini', 'Claude', 'Codex', 'Notion'],
   Shipping: ['Git', 'GitHub', 'Vercel']
  },
  services: [
   ['UI/UX Design', 'Clickable Figma prototypes, user flows, wireframes, and reusable design systems (seen in Finora & BizDot ERP).'],
   ['Website Design', 'Conversion-focused marketing & business websites built around mobile navigation (like Ronarai & Nadvora).'],
   ['Front-End Development', 'Responsive production pages from Figma/Photoshop files using HTML, CSS, JavaScript, React & Bootstrap.'],
   ['Dashboard Redesign', 'Simplifying dense ERP/SaaS tables, filters, forms, and reports in Figma and live front-end code.']
  ],
  workflow: [
   '1. Define the brief — align on audience, core pages, timeline, and deliverables.',
   '2. Test the flow — build a clickable Figma prototype for the most important user journeys.',
   '3. Build & review — implement responsive screens across desktop and phone widths.',
   '4. Hand over — deliver Figma files, clean front-end code, assets, and update notes.'
  ]
 };

 // Conversation memory & persistence
 let state = { open: false, history: [], ctx: { lastProject: null, lastTopic: null, brief: '' } };
 try {
  const saved = sessionStorage.getItem(STORE_KEY);
  if (saved) {
   const parsed = JSON.parse(saved);
   if (Array.isArray(parsed.history)) state = { ...state, ...parsed };
  }
 } catch {}
 const saveState = () => {
  try {
   sessionStorage.setItem(STORE_KEY, JSON.stringify({
    open: state.open,
    history: state.history.slice(-18),
    ctx: state.ctx
   }));
  } catch {}
 };

 // Build Hero-harmonized DOM cleanly
 const rootEl = document.createElement('div');
 rootEl.id = 'mk-chat';
 rootEl.className = 'mk-chat' + (state.open ? ' open' : '');
 rootEl.innerHTML = `
  <div class="mk-panel" id="mk-panel" role="dialog" aria-label="Muhammed K AI Assistant" aria-hidden="${!state.open}">
   <div class="mk-head">
    <canvas class="mk-sky" width="380" height="78" aria-hidden="true"></canvas>
    <div class="mk-crt" aria-hidden="true"><canvas width="48" height="48"></canvas></div>
    <div class="mk-meta">
     <div class="mk-title">Muhammed K<span class="mk-dot" aria-hidden="true"></span></div>
     <div class="mk-status"><i aria-hidden="true"></i><span id="mk-agent-state">AI Agent · Ready to help</span></div>
    </div>
    <div class="mk-head-btns">
     <button class="mk-iconbtn" type="button" id="mk-reset" aria-label="Start new chat" title="New chat">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 12a8 8 0 0 1 13.7-5.6L20 9m0-5v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15m0 5v-5h5"/></svg>
     </button>
     <button class="mk-iconbtn" type="button" id="mk-close" aria-label="Close chat" title="Close">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="m6 6 12 12M18 6 6 18"/></svg>
     </button>
    </div>
   </div>
   <div class="mk-body" id="mk-body" aria-live="polite"></div>
   <div class="mk-foot">
    <form class="mk-form" id="mk-form">
     <textarea class="mk-input" id="mk-input" rows="1" maxlength="600" placeholder="Ask about projects, skills, or hiring..."></textarea>
     <button class="mk-send" id="mk-send" type="submit" aria-label="Send message" title="Send">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>
     </button>
    </form>
    <p class="mk-hint">Portfolio AI Agent · Ask in English or Manglish</p>
   </div>
  </div>
  <button class="mk-fab" id="mk-fab" type="button" aria-expanded="${state.open}" aria-controls="mk-panel">
   <span class="mk-fab-crt" aria-hidden="true"><canvas width="36" height="36"></canvas></span>
   <span>Ask AI</span>
   <span class="mk-fab-live" aria-hidden="true"></span>
  </button>`;
 document.body.appendChild(rootEl);

 const panel = rootEl.querySelector('#mk-panel');
 const fab = rootEl.querySelector('#mk-fab');
 const closeBtn = rootEl.querySelector('#mk-close');
 const resetBtn = rootEl.querySelector('#mk-reset');
 const bodyEl = rootEl.querySelector('#mk-body');
 const form = rootEl.querySelector('#mk-form');
 const inputEl = rootEl.querySelector('#mk-input');
 const sendBtn = rootEl.querySelector('#mk-send');
 const statusLabel = rootEl.querySelector('#mk-agent-state');
 const skyCanvas = rootEl.querySelector('.mk-sky');
 const headCrt = rootEl.querySelector('.mk-crt canvas');
 const fabCrt = rootEl.querySelector('.mk-fab-crt canvas');

 const SEND_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>';
 const STOP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none"/></svg>';
 const COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/></svg>';

 // Animated pixel CRT mascot + hero sky clouds canvas
 let mascotMood = 'idle'; // 'idle' | 'thinking' | 'talking' | 'heart'
 let moodUntil = 0, animRaf = 0, animTime = 0, prevTs = 0;

 const drawMiniCRT = (ctx, size, time, mood) => {
  if (!ctx) return;
  const U = size / 16; // 16x16 crisp pixel grid
  const p = (x, y, w, h, c) => {
   ctx.fillStyle = c;
   ctx.fillRect(x * U, y * U, w * U, h * U);
  };
  ctx.clearRect(0, 0, size, size);
  // Subtle green meadow base line + CRT drop shadow
  p(1, 14, 14, 2, '#6ec73a');
  p(3, 14, 10, 1, '#479424');
  // Orange Macintosh body matching hero computer
  p(2, 1, 11, 13, '#fa5e1d');
  p(2, 1, 10, 1, '#ff9848');
  p(13, 2, 1, 11, '#cf4108');
  p(2, 13, 11, 1, '#d9480d');
  // Floppy slot + green LED
  p(8, 12, 4, 1, '#252c30');
  p(3, 12, 1, 1, '#adff49');
  // Charcoal CRT screen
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
 };

 const drawHeadSky = time => {
  const sctx = skyCanvas.getContext('2d');
  if (!sctx) return;
  const W = skyCanvas.width, H = skyCanvas.height;
  sctx.clearRect(0, 0, W, H);
  const px = (x, y, w, h, col) => {
   sctx.fillStyle = col;
   sctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  // Drifting hero-style pixel clouds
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
  // Subtle twinkling #fffcd7 stars
  [[92, 18, 0], [235, 14, 1.8], [304, 48, 3.2], [176, 52, 4.4]].forEach(([sx, sy, ph]) => {
   const v = Math.sin(time * 0.0045 + ph);
   if (v > 0.1) {
    px(sx, sy, 3, 3, '#fffcd7');
    if (v > 0.65) { px(sx - 3, sy, 9, 3, '#fffcd7'); px(sx, sy - 3, 3, 9, '#fffcd7'); }
   }
  });
  // Tiny fluttering orange pixel butterfly matching scene.js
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
 };

 const drawAllCanvases = () => {
  const m = moodUntil && performance.now() < moodUntil ? mascotMood : (mascotMood === 'thinking' || mascotMood === 'talking' ? mascotMood : 'idle');
  if (m !== mascotMood && mascotMood === 'heart' && performance.now() >= moodUntil) mascotMood = 'idle';
  drawMiniCRT(fabCrt.getContext('2d'), fabCrt.width, animTime, m);
  if (state.open) {
   drawMiniCRT(headCrt.getContext('2d'), headCrt.width, animTime, m);
   drawHeadSky(animTime);
  }
 };

 const animLoop = now => {
  animRaf = 0;
  if (isMotionPaused() || document.hidden || !state.open) return;
  if (!prevTs) prevTs = now - 32;
  if (now - prevTs >= 32) {
   animTime += Math.min(80, now - prevTs);
   prevTs = now;
   drawAllCanvases();
  }
  animRaf = requestAnimationFrame(animLoop);
 };
 const wakeAnim = () => {
  drawAllCanvases();
  if (!animRaf && state.open && !isMotionPaused() && !document.hidden) animRaf = requestAnimationFrame(animLoop);
 };
 const setMood = (m, holdMs = 0, label = '') => {
  mascotMood = m;
  moodUntil = holdMs ? performance.now() + holdMs : 0;
  if (label) statusLabel.textContent = label;
  wakeAnim();
 };

 document.addEventListener('visibilitychange', () => { if (!document.hidden) wakeAnim(); else { cancelAnimationFrame(animRaf); animRaf = 0; } });
 const motionToggleBtn = document.querySelector('.motion');
 if (motionToggleBtn) motionToggleBtn.addEventListener('click', () => setTimeout(wakeAnim, 20));
 reduceQ.addEventListener('change', wakeAnim);

 // Safe HTML & lightweight GPT-like Markdown renderer
 const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const formatMd = raw => {
  const lines = raw.split('\n');
  let html = '', inUl = false;
  const inline = s => esc(s)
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
 };

 // Portfolio AI Agent Brain (English + Manglish multi-turn understanding)
 const normalize = s => s.toLowerCase().replace(/[^\w\s\u0D00-\u0D7F]/g, ' ').replace(/\s+/g, ' ').trim();
 const isManglishQuery = text => /[\u0D00-\u0D7F]|\b(entha|enth|aaran|aara|evide|evde|undo|venam|vendath|kanikku|kanikk|parayu|paray|cheyth|cheyyum|tharo|tha|nanni|sugham|namaskaram|ethra|paisa|rate|kittumo|enthokke|ith|ath|ningal|nee|njan|poyi|pola)\b/i.test(text);

 function buildAnswer(userText) {
  const q = normalize(userText);
  const ml = isManglishQuery(userText);
  const words = new Set(q.split(' ').filter(Boolean));
  const hasAny = arr => arr.some(k => q.includes(k) || words.has(k));

  // Direct UI / Navigation intents
  if (hasAny(['pause animation', 'stop animation', 'freeze animation', 'animation stop'])) {
   const mBtn = document.querySelector('.motion');
   if (mBtn && !document.documentElement.classList.contains('paused')) mBtn.click();
   return {
    text: ml ? 'Animations ഇപ്പോൾ pause ചെയ്തിട്ടുണ്ട്. വീണ്ടും play ആക്കാൻ താഴത്തെ Play ബട്ടൺ അമർത്താം.' : 'Animations are paused now. You can resume them anytime with the Play button.',
    chips: [{ label: 'Show selected projects', prompt: 'Show your selected projects' }]
   };
  }
  if (hasAny(['play music', 'music on', 'turn on music', 'ambient music', 'paattu', 'song'])) {
   const sBtn = document.querySelector('.sound');
   if (sBtn) {
    if (!sBtn.classList.contains('playing')) sBtn.click();
    return {
     text: ml ? 'Hero section-ലെ ambient music ഓൺ ആക്കിയിട്ടുണ്ട്. താഴേക്ക് സ്ക്രോൾ ചെയ്താലും ഇത് തുടർന്നും പ്ലേ ആകും!' : 'Ambient music is now playing — and it keeps playing smoothly even as you scroll down the page.',
     chips: [{ label: 'View Works', href: pageUrl('works/') }, { label: 'Ask about projects', prompt: 'Tell me about Finora' }]
    };
   }
  }
  if (hasAny(['open works', 'go to works', 'works page', 'all works']) && q.split(' ').length <= 5) {
   return {
    text: 'Here is a quick jump to all **6 portfolio case studies** across hospitality, travel, finance, events, and e-commerce.',
    cards: PROJECTS.slice(0, 3),
    chips: [{ label: 'Open Works page', href: pageUrl('works/'), primary: true }, { label: 'Filter E-commerce', prompt: 'Show e-commerce projects' }]
   };
  }
  if (hasAny(['open about', 'go to about', 'about page'])) {
   return {
    text: 'Muhammed K is a **UI/UX Designer & Front-End Developer** from Kerala, India with experience at **Duplex Solutions Co** and **Febno Technologies**.',
    chips: [{ label: 'Open About page', href: pageUrl('about/'), primary: true }, { label: 'Download CV', download: assetUrl(PROFILE.cv) }]
   };
  }

  // Capture brief snippets when user describes what they want to build
  if (hasAny(['need a website', 'build a website', 'want a website', 'need an app', 'redesign my', 'website venam', 'app venam', 'project discuss', 'freelance', 'hire you', 'available for', 'cost', 'pricing', 'price', 'rate', 'budget', 'quote', 'ethra', 'paisa'])) {
   state.ctx.lastTopic = 'hire';
   state.ctx.brief = userText.trim();
   const briefMsg = `Hi Muhammed, I visited your portfolio and would like to discuss a project: "${userText.trim()}"`;
   const waHref = `${PROFILE.whatsappUrl}?text=${encodeURIComponent(briefMsg)}`;
   const mailHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent('Project enquiry via Portfolio AI')}&body=${encodeURIComponent(briefMsg)}`;
   return {
    text: ml
     ? `തീർച്ചയായും! **${PROFILE.name}** പുതിയ freelance & design/front-end പ്രോജക്റ്റുകൾക്കായി ഇപ്പോൾ ലഭ്യമാണ് (**Kerala, India · Worldwide**).\n\n- പ്രോജക്റ്റിന്റെ scope, പേജുകൾ, ഫീച്ചറുകൾ എന്നിവ അനുസരിച്ചാണ് കോസ്റ്റും ടൈംലൈനും നിശ്ചയിക്കുന്നത്.\n- താഴെ കാണുന്ന ബട്ടൺ വഴി ഈ ഡീറ്റെയിൽസോടെ തന്നെ നേരിട്ട് **WhatsApp**-ലോ **Email**-ലോ മെസ്സേജ് അയക്കാം:`
     : `Great news — **${PROFILE.name}** is currently available for freelance & product engagements worldwide.\n\n**How projects are scoped:**\n- We align on pages, core user flows, visual design vs front-end code scope, and target timeline.\n- You can send your brief directly below with this message pre-filled:`,
    chips: [
     { label: 'Send via WhatsApp ↗', href: waHref, external: true, primary: true },
     { label: 'Open Email Draft', href: mailHref, external: true },
     { label: 'Open Contact Page', href: pageUrl('contact/') },
     { label: 'Download CV', download: assetUrl(PROFILE.cv) }
    ]
   };
  }

  // Follow-up resolution ("tell me more", "tech stack of it", "link", "live site")
  const isFollowUp = state.ctx.lastProject && hasAny(['this project', 'that project', 'live link', 'live site', 'demo', 'link', 'tech', 'stack', 'built with', 'details', 'more about it', 'ithinte', 'athinte', 'more']);
  const exactProj = PROJECTS.find(p => q.includes(p.id) || q.includes(p.name.toLowerCase()) || p.tags.some(t => words.has(t) && t.length > 3 && !['website', 'design', 'store', 'food', 'app'].includes(t)));
  const activeProj = exactProj || (isFollowUp ? PROJECTS.find(p => p.id === state.ctx.lastProject) : null);

  if (activeProj) {
   state.ctx.lastProject = activeProj.id;
   state.ctx.lastTopic = 'project';
   const askStack = hasAny(['stack', 'tech', 'tool', 'built with', 'use', 'code', 'framework', 'react']);
   const body = askStack
    ? `**${activeProj.name}** (${activeProj.category}) was crafted as **${activeProj.role}**.\n\n- **Tools & Stack:** ${activeProj.stack.join(', ')}\n- **Core Solution:** ${activeProj.decision}`
    : (ml
      ? `**${activeProj.name}** (${activeProj.category}) — *${activeProj.role}*\n\n${activeProj.summary}\n\n- **പ്രധാന അപ്രോച്ച്:** ${activeProj.decision}\n- **ഉപയോഗിച്ച ടൂളുകൾ:** ${activeProj.stack.join(', ')}`
      : `**${activeProj.name}** is a **${activeProj.category}** project where Muhammed handled **${activeProj.role}**.\n\n${activeProj.summary}\n\n- **Design & Build Decision:** ${activeProj.decision}\n- **Stack:** ${activeProj.stack.join(', ')}`);
   return {
    text: body,
    cards: [activeProj],
    chips: [
     { label: `Open ${activeProj.name} Case Study`, href: pageUrl(`works/${activeProj.slug}/`), primary: true },
     { label: 'Live Website ↗', href: activeProj.link, external: true },
     { label: 'Show other projects', prompt: 'Show all other projects' }
    ]
   };
  }

  // BizDot ERP (featured work at Duplex Solutions Co, not a standalone project card)
  if (hasAny(['bizdot', 'erp', 'duplex'])) {
   state.ctx.lastTopic = 'experience';
   return {
    text: ml
     ? `**Duplex Solutions Co (Feb – Jul 2026, Manjeri)**-ൽ **UI/UX Designer** ആയിരുന്ന സമയത്താണ് **BizDot ERP** ഡാഷ്ബോർഡ് redesign ചെയ്തത്:\n\n- പ്രധാന tables, filters, forms, internal pages എല്ലാം Figma-യിൽ ലളിതമായി പുതുക്കി.\n- ആ മാറ്റങ്ങൾ നേരിട്ട് existing front-end കോഡിലും build ചെയ്തു.\n- കൂടാതെ Saudi Arabia, UAE, Qatar ക്ലയന്റുകൾക്കായി responsive വെബ്സൈറ്റുകളും ചെയ്തു.`
     : `At **Duplex Solutions Co** (Feb – Jul 2026, Manjeri), Muhammed redesigned the **BizDot ERP** dashboard and internal workflows in Figma — then implemented those changes directly into the live front end.\n\nHe also designed and built responsive websites for clients across **Saudi Arabia, the UAE, and Qatar**.`,
    cards: [PROJECTS[0]], // Finora dashboard shares similar dashboard craft
    chips: [
     { label: 'View About & Experience', href: pageUrl('about/'), primary: true },
     { label: 'Explore Finora Dashboard', href: pageUrl('works/finora/') },
     { label: 'Dashboard Redesign Service', prompt: 'How do you handle dashboard redesigns?' }
    ]
   };
  }

  // Greetings
  if (hasAny(['hi', 'hello', 'hey', 'hai', 'namaskaram', 'good morning', 'good afternoon', 'good evening', 'sugham', 'who are you', 'what can you do', 'nee aaran', 'entha']) && q.split(' ').length <= 6) {
   return {
    text: ml
     ? `ഹായ്! ഞാൻ **Muhammed K**-യുടെ **AI Portfolio Agent** ആണ്.\n\nനിങ്ങൾക്ക് എന്നോട് താഴെ പറയുന്ന കാര്യങ്ങൾ ചോദിക്കാം:\n- **Projects & Case Studies** (Finora, FreshCart, Ronarai, Nadvora, Styleora, Gemini Award)\n- **Experience & Tools** (Duplex Solutions, Figma, React, HTML/CSS/JS)\n- **Hiring, Services, അല്ലെങ്കിൽ Resume / CV**`
     : `Hi there! I’m **Muhammed K’s AI Portfolio Agent**.\n\nAsk me anything like you would in ChatGPT — about his **6 featured projects**, **BizDot ERP & GCC client experience**, **Figma-to-React workflow**, or **how to start a project together**.`,
    chips: [
     { label: 'Best projects', prompt: 'Show selected projects' },
     { label: 'Skills & tools', prompt: 'What tools and tech stack do you use?' },
     { label: 'Work experience', prompt: 'Tell me about your work experience' },
     { label: 'Download CV', download: assetUrl(PROFILE.cv) }
    ]
   };
  }

  // Category-filtered or general Projects list
  if (hasAny(['project', 'work', 'portfolio', 'case study', 'ecommerce', 'e commerce', 'react', 'dashboard', 'website', 'kanikku', 'kanikk', 'show all', 'best'])) {
   state.ctx.lastTopic = 'projects';
   let picked = PROJECTS.slice(0, 3);
   let intro = '';
   if (hasAny(['react', 'dashboard', 'product', 'finance'])) {
    picked = [PROJECTS[0], PROJECTS[4]];
    intro = 'For product & React dashboard work, check out **Finora** (React + Recharts) and **FreshCart** (commerce catalog & admin UI):';
    state.ctx.lastProject = 'finora';
   } else if (hasAny(['ecommerce', 'e commerce', 'shop', 'store', 'grocery', 'fashion'])) {
    picked = [PROJECTS[4], PROJECTS[5]];
    intro = 'Here are Muhammed’s two **e-commerce storefronts** built end-to-end from UI design to responsive front end:';
    state.ctx.lastProject = 'freshcart';
   } else if (hasAny(['restaurant', 'travel', 'event', 'website', 'marketing'])) {
    picked = [PROJECTS[1], PROJECTS[2], PROJECTS[3]];
    intro = 'Here are three responsive **website builds** spanning hospitality, travel, and national talent events:';
    state.ctx.lastProject = 'ronarai';
   } else if (q.includes('other')) {
    picked = PROJECTS.slice(3, 6);
    intro = 'Here are the next three featured projects from the catalogue:';
   } else {
    intro = ml
     ? `**Muhammed K**-യുടെ തിരഞ്ഞെടുത്ത പ്രോജക്റ്റുകളിൽ പ്രധാനപ്പെട്ടവ ഇവയാണ് (**മൊത്തം 6 എണ്ണം**):`
     : `Muhammed has **6 selected projects** spanning dashboards, e-commerce, and responsive websites. Here are highlights to explore:`;
   }
   return {
    text: intro,
    cards: picked,
    chips: [
     { label: 'Browse All 6 Works', href: pageUrl('works/'), primary: true },
     { label: 'Show E-commerce Work', prompt: 'Show e-commerce projects' },
     { label: 'Ask about BizDot ERP', prompt: 'Tell me about BizDot ERP' }
    ]
   };
  }

  // Experience / About / Education
  if (hasAny(['experience', 'company', 'career', 'job', 'intern', 'febno', 'education', 'college', 'degree', 'diploma', 'arabic', 'about', 'background', 'kerala', 'where', 'evide', 'evde', 'padichath'])) {
   state.ctx.lastTopic = 'experience';
   const expLines = PROFILE.experience.map(e => `- **${e.company}** (${e.period}) — *${e.role}*: ${e.details}`).join('\n');
   const eduLines = PROFILE.education.map(ed => `- ${ed}`).join('\n');
   return {
    text: ml
     ? `**Muhammed K** (കേരളം, ഇന്ത്യ) — UI/UX ഡിസൈനും ഫ്രണ്ട്-എൻഡ് കോഡിംഗും ഒരുമിച്ച് ചെയ്യുന്ന ഡിസൈനറാണ്.\n\n**പ്രവർത്തന പരിചയം:**\n${expLines}\n\n**വിദ്യാഭ്യാസം:**\n${eduLines}`
     : `**${PROFILE.name}** is based in **${PROFILE.location}** and bridges UI/UX design with front-end development.\n\n**Experience:**\n${expLines}\n\n**Education:**\n${eduLines}`,
    chips: [
     { label: 'Open About Page', href: pageUrl('about/'), primary: true },
     { label: 'Download CV (PDF)', download: assetUrl(PROFILE.cv) },
     { label: 'View Tech Stack', prompt: 'What tools does he use?' }
    ]
   };
  }

  // Tools & Skills
  if (hasAny(['tool', 'skill', 'stack', 'tech', 'figma', 'html', 'css', 'javascript', 'bootstrap', 'photoshop', 'canva', 'ai', 'claude', 'chatgpt', 'gemini', 'vercel', 'git'])) {
   state.ctx.lastTopic = 'tools';
   return {
    text: `Muhammed works across the full interface & front-end stack:\n\n- **Design:** ${PROFILE.tools.Design.join(', ')}\n- **Front-End Code:** ${PROFILE.tools.Development.join(', ')}\n- **AI & Workflow:** ${PROFILE.tools.AI.join(', ')}\n- **Shipping:** ${PROFILE.tools.Shipping.join(', ')}`,
    chips: [
     { label: 'See React Dashboard (Finora)', prompt: 'Tell me about Finora' },
     { label: 'See Tools Grid on About', href: pageUrl('about/#tools'), primary: true },
     { label: 'Explore Services', prompt: 'What services do you offer?' }
    ]
   };
  }

  // Services & Process
  if (hasAny(['service', 'offer', 'workflow', 'process', 'how do you work', 'deliverable', 'prototype', 'handoff', 'can you'])) {
   state.ctx.lastTopic = 'services';
   const svc = PROFILE.services.map(([k, v]) => `- **${k}:** ${v}`).join('\n');
   const wf = PROFILE.workflow.map(s => `- ${s}`).join('\n');
   return {
    text: `Here is how Muhammed helps teams take ideas from sketch to live code:\n\n${svc}\n\n**4-Step Workflow:**\n${wf}`,
    chips: [
     { label: 'Open Services Page', href: pageUrl('services/'), primary: true },
     { label: 'Start a Project', href: pageUrl('contact/') },
     { label: 'See Case Studies', prompt: 'Show selected projects' }
    ]
   };
  }

  // Resume / CV / Contact details
  if (hasAny(['cv', 'resume', 'pdf', 'contact', 'email', 'mail', 'whatsapp', 'phone', 'number', 'linkedin', 'github', 'reach', 'message', 'call'])) {
   state.ctx.lastTopic = 'contact';
   return {
    text: ml
     ? `**Muhammed K**-യെ നേരിട്ട് ബന്ധപ്പെടാൻ താഴെയുള്ള വഴികൾ ഉപയോഗിക്കാം:\n\n- **Email:** \`${PROFILE.email}\`\n- **WhatsApp:** \`${PROFILE.whatsapp}\`\n- **Location:** ${PROFILE.location}`
     : `You can reach **${PROFILE.name}** directly through any of these channels:\n\n- **Email:** \`${PROFILE.email}\`\n- **WhatsApp:** \`${PROFILE.whatsapp}\`\n- **Location:** ${PROFILE.location}`,
    chips: [
     { label: 'WhatsApp ↗', href: PROFILE.whatsappUrl, external: true, primary: true },
     { label: 'Copy Email', copyEmail: PROFILE.email },
     { label: 'Download CV', download: assetUrl(PROFILE.cv) },
     { label: 'GitHub ↗', href: PROFILE.github, external: true },
     { label: 'LinkedIn ↗', href: PROFILE.linkedin, external: true }
    ]
   };
  }

  // Thanks / Positive close
  if (hasAny(['thanks', 'thank you', 'nice', 'awesome', 'great', 'cool', 'good', 'super', 'nanni', 'poli', 'kollaam', 'superb'])) {
   return {
    text: ml
     ? 'സന്തോഷം! കൂടുതൽ എന്തെങ്കിലും പ്രോജക്റ്റിനെക്കുറിച്ചോ സർവ്വീസുകളെക്കുറിച്ചോ അറിയണമെങ്കിൽ ചോദിക്കൂ.'
     : 'Glad that helped! Feel free to ask about any specific project, front-end stack, or starting a collaboration.',
    chips: [
     { label: 'View All Works', href: pageUrl('works/') },
     { label: 'Contact Muhammed', href: pageUrl('contact/') }
    ]
   };
  }

  // Intelligent fallback with portfolio recommendations
  return {
   text: ml
    ? `നിങ്ങൾ ചോദിച്ച കാര്യത്തിന് **Muhammed K**-യുടെ പോർട്ട്‌ഫോളിയോയിലെ വിവരങ്ങൾ അനുസരിച്ച് സഹായിക്കാം. പ്രോജക്റ്റുകൾ (Finora, FreshCart, Ronarai, Nadvora, Styleora, Gemini Award), **Duplex Solutions / BizDot ERP**, ടൂളുകൾ (Figma, React, HTML/CSS/JS), അല്ലെങ്കിൽ കോൺടാക്റ്റ് / CV എന്നിവയെക്കുറിച്ച് ചോദിച്ചു നോക്കൂ.`
    : `I specialize in answering questions about **Muhammed K’s** portfolio — including his **6 live projects**, **BizDot ERP redesign**, **Figma & React stack**, **services workflow**, and **availability for new work**.\n\nTry picking a topic below or asking directly about any project or skill!`,
   chips: [
    { label: 'Explore 6 Projects', prompt: 'Show selected projects' },
    { label: 'Experience & BizDot ERP', prompt: 'Tell me about BizDot ERP' },
    { label: 'Tech Stack & Tools', prompt: 'What tools and tech stack do you use?' },
    { label: 'Hire / Contact', prompt: 'I want to build a website' }
   ]
  };
 }

 // Streaming engine (GPT word-by-word typing + Stop capability)
 let streamTimer = 0, isStreaming = false, activeCancel = null;

 const setSendingState = busy => {
  isStreaming = busy;
  sendBtn.classList.toggle('is-stop', busy);
  sendBtn.type = busy ? 'button' : 'submit';
  sendBtn.setAttribute('aria-label', busy ? 'Stop generating' : 'Send message');
  sendBtn.title = busy ? 'Stop generating' : 'Send';
  sendBtn.innerHTML = busy ? STOP_ICON : SEND_ICON;
 };

 const scrollToBottom = (force = false) => {
  const nearBottom = bodyEl.scrollHeight - bodyEl.scrollTop - bodyEl.clientHeight < 95;
  if (force || nearBottom) bodyEl.scrollTop = bodyEl.scrollHeight;
 };

 const attachExtras = (bubble, cards, chips) => {
  if (cards && cards.length) {
   const grid = document.createElement('div');
   grid.className = 'mk-cards';
   cards.forEach(p => {
    const card = document.createElement('div');
    card.className = 'mk-card';
    const caseHref = pageUrl(`works/${p.slug}/`);
    card.innerHTML = `
     <img src="${assetUrl(p.img)}" alt="" loading="lazy">
     <div class="mk-card-info">
      <b>${esc(p.name)}</b>
      <small>${esc(p.category)} · ${esc(p.role)}</small>
      <div class="mk-card-links">
       <a href="${caseHref}" data-internal="1">Case study</a>
       <a href="${esc(p.link)}" target="_blank" rel="noopener noreferrer">Live site ↗</a>
      </div>
     </div>`;
    grid.appendChild(card);
   });
   bubble.appendChild(grid);
  }
  if (chips && chips.length) {
   const wrap = document.createElement('div');
   wrap.className = 'mk-chips';
   chips.forEach(c => {
    let el;
    if (c.href || c.download) {
     el = document.createElement('a');
     el.className = 'mk-chip' + (c.primary ? ' primary' : '');
     el.textContent = c.label;
     if (c.download) {
      el.href = c.download;
      el.setAttribute('download', '');
     } else {
      el.href = c.href;
      if (c.external) {
       el.target = '_blank';
       el.rel = 'noopener noreferrer';
      } else {
       el.dataset.internal = '1';
      }
     }
    } else {
     el = document.createElement('button');
     el.type = 'button';
     el.className = 'mk-chip' + (c.primary ? ' primary' : '');
     el.textContent = c.label;
     el.addEventListener('click', () => {
      if (c.copyEmail) {
       navigator.clipboard?.writeText(c.copyEmail).catch(() => {});
       el.textContent = 'Email copied ✓';
       setTimeout(() => { el.textContent = c.label; }, 2200);
      } else if (c.prompt) {
       submitPrompt(c.prompt);
      }
     });
    }
    wrap.appendChild(el);
   });
   bubble.parentElement.appendChild(wrap);
  }
  bubble.querySelectorAll('a[data-internal="1"]').forEach(a => a.addEventListener('click', markInternalNav));
  bubble.parentElement.querySelectorAll('a[data-internal="1"]').forEach(a => a.addEventListener('click', markInternalNav));
 };

 const renderBubble = (msg, stream = false) => {
  const row = document.createElement('div');
  row.className = 'mk-msg ' + (msg.role === 'user' ? 'user' : 'ai');
  const bubble = document.createElement('div');
  bubble.className = 'mk-bubble';

  if (msg.role === 'user') {
   bubble.textContent = msg.text;
   row.appendChild(bubble);
   bodyEl.appendChild(row);
   scrollToBottom(true);
   return row;
  }

  const top = document.createElement('div');
  top.className = 'mk-bubble-top';
  top.innerHTML = `<span class="mk-badge">MK Agent</span><button type="button" class="mk-copy" aria-label="Copy response">${COPY_ICON}<span>Copy</span></button>`;
  const copyBtn = top.querySelector('.mk-copy');
  const prose = document.createElement('div');
  prose.className = 'mk-prose';
  bubble.append(top, prose);
  row.appendChild(bubble);
  bodyEl.appendChild(row);

  copyBtn.addEventListener('click', () => {
   const plain = msg.text.replace(/\*\*/g, '');
   navigator.clipboard?.writeText(plain).catch(() => {});
   copyBtn.querySelector('span').textContent = 'Copied ✓';
   setTimeout(() => { copyBtn.querySelector('span').textContent = 'Copy'; }, 2000);
  });

  if (!stream || isMotionPaused()) {
   prose.innerHTML = formatMd(msg.text);
   attachExtras(bubble, msg.cards, msg.chips);
   scrollToBottom(true);
   return row;
  }

  // Thinking dots first, then smooth word-by-word streaming
  prose.innerHTML = '<span class="mk-think" aria-label="Thinking"><span></span><span></span><span></span></span>';
  scrollToBottom(true);
  setSendingState(true);
  setMood('thinking', 0, 'Thinking...');

  const fullText = msg.text;
  const tokens = fullText.match(/\S+\s*|\n+/g) || [fullText];
  let idx = 0, stopped = false;

  const finalize = () => {
   clearTimeout(streamTimer);
   setSendingState(false);
   activeCancel = null;
   const shown = stopped ? tokens.slice(0, idx).join('').trim() : fullText;
   msg.text = shown || fullText;
   prose.innerHTML = formatMd(msg.text);
   attachExtras(bubble, msg.cards, msg.chips);
   setMood('heart', 1400, 'AI Agent · Online');
   setTimeout(() => { if (mascotMood === 'heart') statusLabel.textContent = 'AI Agent · Ready to help'; }, 1450);
   saveState();
   scrollToBottom(true);
  };

  activeCancel = () => {
   stopped = true;
   finalize();
  };

  const stepStream = () => {
   if (stopped) return;
   if (idx === 0) setMood('talking', 0, 'Writing reply...');
   const chunkSize = idx < 4 ? 1 : 2;
   idx = Math.min(tokens.length, idx + chunkSize);
   const partial = tokens.slice(0, idx).join('');
   prose.innerHTML = formatMd(partial) + '<span class="mk-cursor" aria-hidden="true"></span>';
   scrollToBottom(false);
   if (idx >= tokens.length) {
    finalize();
    return;
   }
   const lastTok = tokens[idx - 1] || '';
   const pause = /[.!?]\s*$/.test(lastTok) ? 72 : /[\n,]/.test(lastTok) ? 40 : 20;
   streamTimer = setTimeout(stepStream, pause);
  };

  streamTimer = setTimeout(stepStream, 380);
  return row;
 };

 const renderWelcome = () => {
  const welcome = document.createElement('div');
  welcome.className = 'mk-welcome';
  welcome.innerHTML = `
   <p>Hi! Ask me anything about <strong>Muhammed K</strong> — live case studies, <strong>Figma + React</strong> craft, BizDot ERP experience, or starting a project.</p>
   <div class="mk-starters">
    <button type="button" class="mk-starter" data-prompt="Show selected projects">Selected projects</button>
    <button type="button" class="mk-starter" data-prompt="What tools and tech stack do you use?">Tech stack</button>
    <button type="button" class="mk-starter" data-prompt="Tell me about BizDot ERP and Duplex Solutions">Experience</button>
    <button type="button" class="mk-starter" data-prompt="I want to build a website or product">Hire / Quote</button>
   </div>`;
  welcome.querySelectorAll('.mk-starter').forEach(btn => {
   btn.addEventListener('click', () => submitPrompt(btn.dataset.prompt));
  });
  bodyEl.appendChild(welcome);
 };

 const hydrate = () => {
  bodyEl.innerHTML = '';
  renderWelcome();
  state.history.forEach(item => renderBubble(item, false));
  scrollToBottom(true);
 };

 async function fetchOptionalExternalAI(prompt) {
  const endpoint = window.MK_AI_ENDPOINT || document.querySelector('meta[name="ai-endpoint"]')?.content;
  if (!endpoint) return null;
  try {
   const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
     prompt,
     history: state.history.slice(-8).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),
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

 async function submitPrompt(raw) {
  const text = raw.trim();
  if (!text) return;
  if (isStreaming && activeCancel) activeCancel();

  const userMsg = { role: 'user', text };
  state.history.push(userMsg);
  renderBubble(userMsg, false);
  saveState();

  const remote = await fetchOptionalExternalAI(text);
  const res = remote || buildAnswer(text);
  const aiMsg = { role: 'ai', text: res.text, cards: res.cards || null, chips: res.chips || null };
  state.history.push(aiMsg);
  renderBubble(aiMsg, true);
 }

 const setOpen = open => {
  state.open = open;
  rootEl.classList.toggle('open', open);
  panel.setAttribute('aria-hidden', String(!open));
  fab.setAttribute('aria-expanded', String(open));
  saveState();
  wakeAnim();
  if (open) setTimeout(() => inputEl.focus(), 80);
 };

 fab.addEventListener('click', () => setOpen(!state.open));
 closeBtn.addEventListener('click', () => { setOpen(false); fab.focus(); });
 resetBtn.addEventListener('click', () => {
  if (isStreaming && activeCancel) activeCancel();
  state.history = [];
  state.ctx = { lastProject: null, lastTopic: null, brief: '' };
  saveState();
  hydrate();
  setMood('idle', 0, 'AI Agent · Ready to help');
  inputEl.focus();
 });

 document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && state.open) {
   setOpen(false);
   fab.focus();
  }
 });

 // Auto-resize textarea & Enter-to-send (Shift+Enter inserts newline)
 const syncHeight = () => {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(90, inputEl.scrollHeight) + 'px';
 };
 inputEl.addEventListener('input', syncHeight);
 inputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
   e.preventDefault();
   if (form.requestSubmit) form.requestSubmit();
   else sendBtn.click();
  }
 });

 form.addEventListener('submit', e => {
  e.preventDefault();
  if (isStreaming && activeCancel) {
   activeCancel();
   return;
  }
  const val = inputEl.value;
  if (!val.trim()) return;
  inputEl.value = '';
  syncHeight();
  submitPrompt(val);
 });

 hydrate();
 wakeAnim();
})();
