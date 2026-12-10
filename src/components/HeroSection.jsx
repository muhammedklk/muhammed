import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './SvgSprite.jsx';
import { useMotion } from '../context/MotionContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';
import { useContent } from '../context/ContentContext.jsx';

const HEART_SPRITE = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'];

export function HeroSection() {
  const { paused, reduced, toggleMotion } = useMotion();
  const { playing, toggleSound, unlockAudio, playGreeting } = useAudio();
  const { content } = useContent();

  const heroData = content.home.hero;
  const cvUrl = content.global.cvUrl || '/assets/Muhammed-K-CV.pdf';

  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const stRef = useRef({
    t: 0,
    prev: 0,
    raf: 0,
    visible: true,
    manual: -10,
    variant: 0,
    gazeX: 0,
    gazeY: 0,
    paused: false
  });
  stRef.current.paused = paused;

  useEffect(() => {
    const hero = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const s = stRef.current;

    const rect = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const cloud = (x, y, scale, opacity) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = opacity;
      const path = (d, col) => {
        ctx.fillStyle = col;
        ctx.fill(new Path2D(d));
      };
      path('M0 61h12V50h14V42h29V27h15V17h16V8h16V0h52v7h13v10h12v16h12V23h32v6h12v12h14v10h23v9h19v11H0Z', '#fff');
      path('M9 69h22V58h25V47h16V33h11V23h12v21h14v12h29V46h20V34h10v18h28V38h16V27h9v14h10v14h19v6h29v9H9Z', '#e6f5ff');
      path('M36 72h113v5H36zM175 73h76v5h-76zM-25 65h16v5h-16zM302 64h27v6h-27z', '#fff');
      ctx.restore();
    };

    const bird = (x, y, size, f) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      const h = Math.round(3 + Math.sin(f) * 1.8);
      for (const d of [-1, 1]) {
        for (let j = 0; j < 5; j++) {
          rect(d * j * 4 - 2, -Math.round(h * Math.sin(j * 0.4)) * 3, 5, 4, '#344e63');
        }
      }
      ctx.restore();
    };

    const butterfly = (x, y, scale, blue, phase) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.36 * Math.sin(phase * 0.4));
      ctx.scale(scale, scale);
      const flap = 0.15 + 0.85 * Math.abs(Math.sin(phase * 1.75));
      const hue = blue ? '#147ade' : '#ff7119';
      const light = blue ? '#70e4ff' : '#ffd449';
      for (const d of [-1, 1]) {
        ctx.save();
        ctx.scale(d * flap, 1);
        rect(2, -13, 6, 22, '#372f32');
        rect(8, -19, 10, 34, '#372f32');
        rect(18, -21, 9, 20, '#372f32');
        rect(27, -17, 4, 11, '#372f32');
        rect(17, 3, 6, 8, '#372f32');
        rect(5, -10, 8, 12, hue);
        rect(10, -15, 10, 12, hue);
        rect(17, -17, 7, 9, light);
        rect(9, 3, 9, 8, hue);
        rect(12, 5, 4, 4, light);
        rect(24, -14, 3, 3, '#fffad4');
        ctx.restore();
      }
      rect(-2, -9, 5, 21, '#2c241c');
      rect(-4, -13, 8, 7, '#2c241c');
      rect(-7, -16, 3, 4, '#2c241c');
      rect(5, -16, 3, 4, '#2c241c');
      ctx.restore();
    };

    const sprite = (pattern, x, y, size, col) => {
      pattern.forEach((row, b) =>
        [...row].forEach((n, a) => {
          if (n === '1') rect(x + a * size, y + b * size, size, size, col);
        })
      );
    };

    const crt = () => {
      ctx.save();
      ctx.translate(1399, 408);
      ctx.transform(1, 0, -0.04, 1, 0, 0);
      const mask = ctx.createRadialGradient(0, 0, 46, 0, 0, 70);
      mask.addColorStop(0, '#302f3a');
      mask.addColorStop(1, 'rgba(48,47,58,0)');
      ctx.fillStyle = mask;
      ctx.fillRect(-72, -72, 144, 144);
      const elapsed = s.t - s.manual;
      const cycle = s.t % 9;
      const mode = elapsed < 2 ? s.variant : cycle < 1.7 ? 0 : cycle < 3 ? 1 : cycle < 4.4 ? 0 : cycle < 6 ? 2 : cycle < 7.4 ? 3 : 0;
      const pale = '#fff19d';
      const bob = Math.sin(s.t * 4);
      ctx.shadowColor = '#ffe79670';
      ctx.shadowBlur = 6;
      if (mode === 2) {
        ctx.save();
        const k = 1 + 0.09 * Math.sin(9 * s.t);
        ctx.scale(k, k);
        sprite(HEART_SPRITE, -40, -30, 10, '#ff865f');
        rect(-28, -18, 10, 9, '#ffdfad');
        ctx.restore();
      } else if (mode === 3) {
        for (const d of [-1, 1]) for (let j = 0; j < 4; j++) rect(d * (24 + 6 * j) - 4, -28 + j * 6, 9, 8, pale);
        for (const d of [-1, 1]) for (let j = 1; j < 4; j++) rect(d * (42 - 6 * j) - 4, -10 + j * 6, 9, 8, pale);
        for (let j = 0; j < 6; j++) rect(5 - j * 4, -30 + j * 8, 9, 9, pale);
      } else {
        ctx.translate(s.gazeX * 6, s.gazeY * 4 + (s.paused ? 0 : bob * 2));
        if (mode === 1) {
          sprite(['01110', '11011', '10001'], -46, -27, 7, pale);
          sprite(['01110', '11011', '10001'], 12, -27, 7, pale);
        } else {
          const blink = cycle > 0.95 && cycle < 1.1;
          rect(-36, blink ? -13 : -27, blink ? 18 : 11, blink ? 5 : 24, pale);
          rect(24, -27, 11, 24, pale);
        }
        rect(-24, 9, 10, 11, pale);
        rect(14, 9, 10, 11, pale);
        rect(-15, 19, 30, 9, pale);
        if (mode === 1) {
          rect(-56, 4, 18, 8, '#f88b63');
          rect(38, 4, 18, 8, '#f88b63');
        }
      }
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, 1859, 846);
      const c1 = (s.t * 23 + 75) % 1000;
      const c2 = (s.t * 14 + 250) % 720;
      const c3 = (s.t * 18 + 130) % 610;
      const fade = (x, w) => Math.min(1, x / 72, (w - x) / 72);
      cloud(708 + c1, 129 + 8 * Math.cos(s.t * 0.62), 0.86, 0.68 * fade(c1, 1000));
      cloud(807 + c2, 47, 0.48, 0.57 * fade(c2, 720));
      cloud(28 + c3, 565, 0.58, 0.54 * fade(c3, 610));
      const bx = 1115 + 65 * Math.sin(s.t * 0.46);
      const by = 264 + 45 * Math.sin(s.t * 0.55);
      bird(bx, by, 1.07, s.t * 5);
      bird(bx - 67, by + 39, 0.82, s.t * 5 + 2);
      bird(bx + 53, by - 27, 0.76, s.t * 5 + 3.8);
      butterfly(1140 + 62 * Math.cos(s.t * 1.27), 445 + 45 * Math.sin(1.85 * s.t) + 19 * Math.cos(s.t * 3), 1.06, false, s.t * 6);
      butterfly(1711 + 52 * Math.cos(0.95 * s.t), 297 + 73 * Math.sin(s.t * 1.22), 0.89, true, s.t * 6 + 2);
      butterfly(882 + 91 * Math.sin(0.79 * s.t), 677 + 41 * Math.cos(s.t * 1.6), 0.67, true, s.t * 5);
      for (let i = 0; i < 26; i++) {
        const f = (s.t * 0.29 + i * 0.347) % 1;
        const sx = 693 + (i * 157) % 1130 + f * 55;
        const sy = 790 - (i * 197) % 200 - 85 * f;
        ctx.globalAlpha = Math.sin(f * Math.PI);
        rect(sx, sy, 4, 4, '#fffcd7');
        if (i % 4 === 0) {
          rect(sx - 5, sy, 14, 4, '#fffcd7');
          rect(sx, sy - 5, 4, 14, '#fffcd7');
        }
      }
      ctx.globalAlpha = 1;
      crt();
      if (s.t - s.manual < 1.8 && !s.paused) {
        const f = (s.t - s.manual) / 1.8;
        ctx.globalAlpha = 1 - f;
        for (let i = 0; i < 3; i++) {
          sprite(HEART_SPRITE, 1410 + i * 51 + Math.sin(i + f * 6) * 21, 248 - f * (143 + i * 15), 5 - f * 2, '#ff6637');
        }
        ctx.globalAlpha = 1;
      }
    };

    const isRunning = () => !document.hidden && s.visible && !s.paused;

    const frame = now => {
      s.raf = 0;
      if (!isRunning()) return;
      if (!s.prev) s.prev = now;
      if (now - s.prev > 30) {
        s.t += Math.min(0.08, (now - s.prev) / 1000);
        s.prev = now;
        render();
      }
      s.raf = requestAnimationFrame(frame);
    };

    const sync = () => {
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
      s.prev = 0;
      if (isRunning()) s.raf = requestAnimationFrame(frame);
      else render();
    };

    s.renderImmediate = render;

    const obs = new IntersectionObserver(([e]) => {
      s.visible = e.isIntersecting;
      sync();
    });
    obs.observe(hero);
    document.addEventListener('visibilitychange', sync);
    render();
    sync();

    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
      obs.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused, reduced]);

  const handlePointerMove = e => {
    const s = stRef.current;
    if (document.hidden || !s.visible || s.paused || e.pointerType === 'touch') return;
    const r = heroRef.current.getBoundingClientRect();
    s.gazeX = ((e.clientX - r.left) / r.width) * 2 - 1;
    s.gazeY = ((e.clientY - r.top) / r.height) * 2 - 1;
  };

  const handleHeroPointerDown = e => {
    if (e.target.closest('a[href],.motion,.sound')) return;
    unlockAudio(true);
  };

  const handleFaceClick = () => {
    const s = stRef.current;
    s.variant = (s.variant + 1) % 4;
    s.manual = s.t;
    s.renderImmediate?.();
    playGreeting(s.variant);
  };

  return (
    <section
      ref={heroRef}
      className="hero"
      aria-label="Introduction"
      onPointerMove={handlePointerMove}
      onPointerDown={handleHeroPointerDown}
    >
      <div className="land">
        <img src={heroData.meadowImage || '/assets/meadow.webp'} width="1859" height="846" fetchPriority="high" alt="" />
        <canvas ref={canvasRef} aria-hidden="true" width="1859" height="846" />
        <div className="led" />
        <button
          type="button"
          className="face"
          aria-label="Change the computer’s expression"
          title="Say hello"
          onClick={handleFaceClick}
        />
      </div>

      <div className="wrap lead">
        <div className="status">{heroData.statusText}</div>
        <h1>
          {heroData.line1}<br />
          {heroData.line2Prefix}
          <em>
            {heroData.highlightWord}
            <svg preserveAspectRatio="none" viewBox="0 0 420 28" aria-hidden="true">
              <path d="M4 21Q163 -1 414 12M67 23Q239 6 397 17" />
            </svg>
          </em>
          <span className="dot">.</span>
        </h1>
        <p>
          {heroData.introPrefix}
          <strong>{heroData.introStrong}</strong>
          {heroData.introSuffix}
        </p>
        <div className="actions">
          <Link className="pill" to="/works">
            <Icon name="grid" />{heroData.primaryBtnLabel}
          </Link>
          <a className="cv" href={cvUrl} download="Muhammed-K-CV.pdf">
            <Icon name="download" />{heroData.secondaryBtnLabel}
          </a>
        </div>
      </div>

      {heroData.showMusicToggle !== false && (
        <button
          className={`sound${playing ? ' playing' : ''}`}
          type="button"
          aria-label={playing ? 'Mute ambient music' : 'Play ambient music'}
          aria-pressed={playing}
          title={playing ? 'Mute ambient music' : 'Play ambient music'}
          onClick={toggleSound}
        >
          {playing ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H3v6h3l5 4zM21 9l-6 6M15 9l6 6" />
            </svg>
          )}
        </button>
      )}

      {heroData.showMotionToggle !== false && (
        <button
          className="motion"
          type="button"
          aria-label={paused ? 'Play animations' : 'Pause animations'}
          title={paused ? 'Play animations' : 'Pause animations'}
          onClick={toggleMotion}
        >
          <Icon name={paused ? 'play' : 'pause'} />
        </button>
      )}
    </section>
  );
}
