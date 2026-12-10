import { useEffect, useRef, useState } from 'react';
import { useContent } from '../context/ContentContext.jsx';

const U = 4;
const PRE_MS = 2150;

export function Preloader({ onLift }) {
  const { content } = useContent();
  const { signatureImage, preloaderSub, preloaderEnabled } = content.global;

  const [phase, setPhase] = useState(() => {
    const root = document.documentElement;
    if (
      !preloaderEnabled ||
      window.self !== window.top ||
      root.classList.contains('no-pre') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.hidden
    ) {
      return 'gone';
    }
    return 'active';
  });

  const canvasRef = useRef(null);
  const fillRef = useRef(null);
  const onLiftRef = useRef(onLift);
  onLiftRef.current = onLift;

  useEffect(() => {
    window.__mkPre = true;
    const root = document.documentElement;
    const setInert = locked => {
      document.querySelectorAll('#root > header, #root > main, #root > footer, #mk-chat').forEach(el => {
        if ('inert' in el) el.inert = locked;
      });
    };

    if (
      !preloaderEnabled ||
      window.self !== window.top ||
      root.classList.contains('no-pre') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.hidden
    ) {
      setInert(false);
      root.classList.remove('pre-lock');
      root.classList.add('no-pre');
      setPhase('gone');
      onLiftRef.current?.();
      return;
    }

    root.classList.add('pre-lock');
    setInert(true);

    const canvas = canvasRef.current;
    const pctx = canvas ? canvas.getContext('2d') : null;
    let rafId = 0;
    let done = false;
    let failTimer = 0;
    let hideTimer = 0;

    const px = (x, y, w, h, col) => {
      if (!pctx) return;
      pctx.fillStyle = col;
      pctx.fillRect(Math.round(x) * U, Math.round(y) * U, Math.round(w) * U, Math.round(h) * U);
    };

    const drawScene = t => {
      if (!pctx || !canvas) return;
      pctx.clearRect(0, 0, canvas.width, canvas.height);
      const p = Math.min(1, Math.max(0, t / PRE_MS));

      const driftA = Math.sin(t * 0.0018) * 1.5;
      const drawCloud = (cx, cy) => {
        const bx = Math.round(cx + driftA);
        px(bx + 2, cy, 5, 1, '#fff');
        px(bx + 1, cy + 1, 8, 1, '#fff');
        px(bx, cy + 2, 11, 2, '#fff');
        px(bx + 1, cy + 3, 9, 1, '#e1f2fd');
      };
      drawCloud(5, 6);
      drawCloud(43, 8);
      drawCloud(25, 2);

      const stars = [[13, 15, 0], [47, 17, 1.4], [10, 26, 2.7], [51, 27, 4.1]];
      stars.forEach(([sx, sy, ph], idx) => {
        const pulse = Math.sin(t * 0.0065 + ph);
        if (pulse > -0.15) {
          const col = idx % 2 ? '#ffd449' : '#fffcd7';
          px(sx, sy, 1, 1, col);
          if (pulse > 0.45) {
            px(sx - 1, sy, 3, 1, col);
            px(sx, sy - 1, 1, 3, col);
          }
        }
      });

      px(9, 39, 42, 2, '#82d640');
      px(6, 40, 48, 2, '#62b830');
      px(12, 38, 36, 1, '#9be252');
      px(13, 38, 1, 1, '#fff');
      px(12, 38, 1, 1, '#ffd449');
      px(45, 38, 1, 1, '#ff7119');
      px(46, 39, 1, 1, '#fff');
      px(17, 40, 1, 1, '#70e4ff');

      px(19, 34, 23, 2, '#438c26');
      px(15, 37, 29, 2, '#438c26');

      px(20, 10, 18, 24, '#fa5e1d');
      px(21, 9, 16, 1, '#ff8d3d');
      px(20, 10, 17, 1, '#ffa054');
      px(20, 11, 1, 22, '#ff7d2e');
      px(25, 11, 8, 1, '#d1430c');
      px(38, 10, 2, 23, '#cf4108');
      px(37, 10, 1, 24, '#e34c0f');
      px(39, 25, 1, 1, '#8c2803');
      px(39, 27, 1, 1, '#8c2803');
      px(39, 29, 1, 1, '#8c2803');
      px(20, 32, 18, 1, '#d9480d');
      px(30, 29, 6, 1, '#252c30');
      px(32, 28, 2, 1, '#cf4108');

      if (p > 0.05) {
        px(22, 29, 1, 1, '#adff49');
        if (p > 0.14) px(22, 29, 1, 1, '#efefab');
      } else {
        px(22, 29, 1, 1, '#612107');
      }

      px(21, 13, 16, 13, '#cf4108');
      px(22, 13, 14, 12, '#1d2326');
      px(23, 14, 2, 1, '#2e383d');
      px(23, 15, 1, 1, '#2e383d');

      if (p < 0.14) {
        const span = Math.max(2, Math.round((p / 0.14) * 10));
        const sx = Math.round(29 - span / 2);
        px(sx, 19, span, 1, '#fff19d');
      } else if (p < 0.50) {
        const blink = p > 0.30 && p < 0.37;
        if (blink) {
          px(25, 18, 2, 1, '#fff19d');
          px(31, 18, 2, 1, '#fff19d');
        } else {
          px(26, 16, 1, 3, '#fff19d');
          px(31, 16, 1, 3, '#fff19d');
        }
        px(26, 20, 1, 1, '#ffd449');
        px(31, 20, 1, 1, '#ffd449');
        px(27, 21, 4, 1, '#fff19d');
      } else {
        const beat = (p > 0.62 && p < 0.74) || (p > 0.80 && p < 0.90);
        const ox = 25;
        const oy = beat ? 15 : 16;
        px(ox + 1, oy, 2, 1, '#ff7119');
        px(ox + 5, oy, 2, 1, '#ff7119');
        px(ox, oy + 1, 4, 1, '#ff7119');
        px(ox + 4, oy + 1, 4, 1, '#ff7119');
        px(ox, oy + 2, 8, 1, '#ff8e47');
        px(ox + 1, oy + 3, 6, 1, '#ff9f78');
        px(ox + 2, oy + 4, 4, 1, '#ff7119');
        px(ox + 3, oy + 5, 2, 1, '#ff7119');
        px(ox + 2, oy + 1, 1, 1, '#fff19d');
        px(ox + 3, oy + 2, 2, 1, '#fff19d');
        if (beat) {
          px(23, 15, 1, 1, '#fffcd7');
          px(34, 21, 1, 1, '#fffcd7');
        }
      }

      px(17, 35, 19, 3, '#fa5e1d');
      px(18, 35, 17, 2, '#fff5e6');
      px(19, 35, 1, 1, '#e6cfba');
      px(21, 35, 1, 1, '#e6cfba');
      px(23, 35, 1, 1, '#e6cfba');
      px(25, 35, 1, 1, '#e6cfba');
      px(27, 35, 1, 1, '#e6cfba');
      px(29, 35, 1, 1, '#e6cfba');
      px(31, 35, 1, 1, '#e6cfba');
      px(22, 36, 6, 1, '#d8beaa');

      px(36, 36, 2, 1, '#cf4108');
      px(38, 36, 3, 2, '#fa5e1d');
      px(38, 35, 2, 1, '#ff9345');

      const bx = Math.round(10 + Math.sin(t * 0.0032) * 3 + p * 4);
      const by = Math.round(25 - p * 9 + Math.cos(t * 0.0046) * 2);
      const open = Math.sin(t * 0.022) > -0.25;
      px(bx, by - 1, 1, 3, '#2c241c');
      if (open) {
        px(bx - 2, by - 1, 2, 2, '#ff7119');
        px(bx + 1, by - 1, 2, 2, '#ff7119');
        px(bx - 1, by + 1, 1, 1, '#ffd449');
        px(bx + 1, by + 1, 1, 1, '#ffd449');
      } else {
        px(bx - 1, by - 1, 1, 2, '#ffd449');
        px(bx + 1, by - 1, 1, 2, '#ffd449');
      }
    };

    const dismiss = immediate => {
      if (done) return;
      done = true;
      clearTimeout(failTimer);
      cancelAnimationFrame(rafId);
      if (fillRef.current) fillRef.current.style.transform = 'scaleX(1)';
      setInert(false);
      root.classList.remove('pre-lock');
      onLiftRef.current?.();
      if (immediate) {
        root.classList.add('no-pre');
        setPhase('gone');
        return;
      }
      setPhase('hiding');
      hideTimer = setTimeout(() => {
        root.classList.add('no-pre');
        setPhase('gone');
      }, 740);
    };

    const onPageShow = ev => { if (ev.persisted) dismiss(true); };
    addEventListener('pageshow', onPageShow);
    failTimer = setTimeout(() => dismiss(true), 3400);

    const start = performance.now();
    const tick = now => {
      if (done) return;
      const elapsed = now - start;
      const prog = Math.min(1, elapsed / PRE_MS);
      if (fillRef.current) {
        const eased = 0.05 + 0.95 * (prog < 0.5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2);
        fillRef.current.style.transform = 'scaleX(' + eased.toFixed(4) + ')';
      }
      drawScene(elapsed);
      if (elapsed >= PRE_MS) {
        dismiss(false);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    drawScene(0);
    rafId = requestAnimationFrame(tick);

    return () => {
      done = true;
      cancelAnimationFrame(rafId);
      clearTimeout(failTimer);
      clearTimeout(hideTimer);
      removeEventListener('pageshow', onPageShow);
      setInert(false);
    };
  }, [preloaderEnabled]);

  if (phase === 'gone') return null;

  return (
    <div className={`pre${phase === 'hiding' ? ' pre-hide' : ''}`} id="pre" aria-hidden="true">
      <div className="pre-card">
        <canvas ref={canvasRef} className="pre-canvas" width="240" height="172" aria-hidden="true" />
        <div className="pre-brand">
          <img className="pre-sig" src={signatureImage || '/assets/signature.svg'} alt="" width="176" height="43" />
          <span className="pre-dot" aria-hidden="true" />
        </div>
        <p className="pre-sub">{preloaderSub}</p>
        <div className="pre-track">
          <span ref={fillRef} className="pre-fill" id="pre-fill" />
        </div>
      </div>
    </div>
  );
}
