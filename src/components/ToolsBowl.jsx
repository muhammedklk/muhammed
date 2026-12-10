import { useEffect, useRef } from 'react';
import { useMotion } from '../context/MotionContext.jsx';
import { useContent } from '../context/ContentContext.jsx';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function ToolsBowl() {
  const { paused, reduced } = useMotion();
  const { content } = useContent();
  const { bowlMeadowImage, bowlTools } = content.home.intro;

  const bowlRef = useRef(null);
  const stageRef = useRef(null);
  const skyRef = useRef(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const bowl = bowlRef.current;
    const canvas = skyRef.current;
    if (!bowl || !canvas) return;
    const bctx = canvas.getContext('2d');
    if (!bctx) return;

    let t = 0;
    let prev = 0;
    let raf = 0;
    let visible = true;

    const rect = (x, y, w, h, color) => {
      bctx.fillStyle = color;
      bctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const cloud = (x, y, scale, opacity) => {
      bctx.save();
      bctx.translate(x, y);
      bctx.scale(scale, scale);
      bctx.globalAlpha = opacity;
      bctx.fillStyle = '#fff';
      bctx.fill(new Path2D('M0 61h12V50h14V42h29V27h15V17h16V8h16V0h52v7h13v10h12v16h12V23h32v6h12v12h14v10h23v9h19v11H0Z'));
      bctx.fillStyle = '#e6f5ff';
      bctx.fill(new Path2D('M9 69h22V58h25V47h16V33h11V23h12v21h14v12h29V46h20V34h10v18h28V38h16V27h9v14h10v14h19v6h29v9H9Z'));
      bctx.fillStyle = '#fff';
      bctx.fill(new Path2D('M36 72h113v5H36zM175 73h76v5h-76zM-25 65h16v5h-16zM302 64h27v6h-27z'));
      bctx.restore();
    };

    const butterfly = (x, y, scale, blue, phase) => {
      bctx.save();
      bctx.translate(x, y);
      bctx.rotate(0.36 * Math.sin(phase * 0.4));
      bctx.scale(scale, scale);
      const flap = 0.15 + 0.85 * Math.abs(Math.sin(phase * 1.75));
      const hue = blue ? '#147ade' : '#ff7119';
      const light = blue ? '#70e4ff' : '#ffd449';
      for (const d of [-1, 1]) {
        bctx.save();
        bctx.scale(d * flap, 1);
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
        bctx.restore();
      }
      rect(-2, -9, 5, 21, '#2c241c');
      rect(-4, -13, 8, 7, '#2c241c');
      rect(-7, -16, 3, 4, '#2c241c');
      rect(5, -16, 3, 4, '#2c241c');
      bctx.restore();
    };

    const bird = (x, y, size, f) => {
      bctx.save();
      bctx.translate(x, y);
      bctx.scale(size, size);
      const h = Math.round(3 + Math.sin(f) * 1.8);
      for (const d of [-1, 1]) {
        for (let j = 0; j < 5; j++) rect(d * j * 4 - 2, -Math.round(h * Math.sin(j * 0.4)) * 3, 5, 4, '#344e63');
      }
      bctx.restore();
    };

    const renderBowl = () => {
      bctx.clearRect(0, 0, canvas.width, canvas.height);
      const fade = (x, w) => Math.min(1, x / 72, (w - x) / 72);
      const c1 = (t * 18 + 60) % 720;
      const c2 = (t * 11 + 310) % 720;
      cloud(c1 - 140, 38 + 6 * Math.cos(t * 0.55), 0.72, 0.85 * fade(c1, 720));
      cloud(c2 - 120, 118 + 4 * Math.sin(t * 0.45), 0.46, 0.65 * fade(c2, 720));
      const bx = 340 + 38 * Math.sin(t * 0.46);
      const by = 165 + 22 * Math.sin(t * 0.55);
      bird(bx, by, 0.85, t * 5);
      bird(bx - 42, by + 24, 0.65, t * 5 + 2);
      butterfly(160 + 55 * Math.cos(t * 1.15), 255 + 34 * Math.sin(1.65 * t), 0.85, false, t * 5.8);
      butterfly(565 + 48 * Math.sin(0.95 * t), 210 + 44 * Math.cos(t * 1.25), 0.74, true, t * 5.4 + 2);
      for (let i = 0; i < 14; i++) {
        const f = (t * 0.25 + i * 0.37) % 1;
        const sx = 60 + (i * 179) % 600 + f * 24;
        const sy = 560 - (i * 127) % 240 - 60 * f;
        bctx.globalAlpha = Math.sin(f * Math.PI) * 0.9;
        rect(sx, sy, 4, 4, '#fffcd7');
        if (i % 3 === 0) {
          rect(sx - 4, sy, 12, 4, '#fffcd7');
          rect(sx, sy - 4, 4, 12, '#fffcd7');
        }
      }
      bctx.globalAlpha = 1;
    };

    const canRun = () => !document.hidden && visible && !pausedRef.current;
    const frame = now => {
      raf = 0;
      if (!canRun()) return;
      if (!prev) prev = now;
      if (now - prev > 30) {
        t += Math.min(0.08, (now - prev) / 1000);
        prev = now;
        renderBowl();
      }
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      prev = 0;
      if (canRun()) raf = requestAnimationFrame(frame);
      else renderBowl();
    };

    const obs = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    obs.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    renderBowl();
    sync();

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [paused, reduced]);

  const toolsSignature = bowlTools.map(t => t.id).join(',');

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const btnEls = [...stage.querySelectorAll('.pearl')];
    if (!btnEls.length) return;
    const pearls = btnEls.map((el, i) => ({ el, x: 0, y: 0, vx: 0, vy: 0, r: 26, ang: 0, i }));
    let W = 0;
    let H = 0;
    let ready = false;
    let raf = 0;
    let inView = true;
    let idle = 0;
    const ptr = { active: false, x: 0, y: 0, vx: 0, vy: 0, drag: null };

    const placeInitial = () => {
      const cols = 4;
      const stepX = (W - 48) / cols;
      const r = pearls[0].r;
      pearls.forEach((p, idx) => {
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        p.x = clamp(24 + stepX * (col + 0.5) + (row % 2 ? 8 : -8) + ((idx % 3) - 1) * 4, p.r + 12, W - p.r - 12);
        p.y = clamp(H - 28 - (3 - row) * (r * 2.05) - (col % 2 ? 6 : 0), p.r + 12, H - p.r - 12);
        p.vx = 0;
        p.vy = 0;
        p.ang = 0;
      });
    };

    const constrain = p => {
      const sidePad = Math.max(10, p.r + 10);
      const floorY = H - p.r - 12;
      const topY = Math.max(p.r + 8, H * 0.42);
      if (p.x < sidePad) { p.x = sidePad; p.vx = Math.abs(p.vx) * 0.5; }
      if (p.x > W - sidePad) { p.x = W - sidePad; p.vx = -Math.abs(p.vx) * 0.5; }
      if (p.y > floorY) { p.y = floorY; p.vy = -Math.abs(p.vy) * 0.3; p.vx *= 0.92; }
      if (p.y < topY) { p.y = topY; p.vy = Math.abs(p.vy) * 0.4; }
    };

    const draw = () => {
      for (const p of pearls) {
        p.el.style.transform = `translate3d(${(p.x - p.r).toFixed(1)}px,${(p.y - p.r).toFixed(1)}px,0) rotate(${p.ang.toFixed(1)}deg)`;
      }
    };

    const measure = () => {
      W = stage.clientWidth;
      H = stage.clientHeight;
      if (!W || !H) return;
      const D = Math.round(clamp(Math.min(W, H) * 0.165, 42, 60));
      stage.style.setProperty('--ps', D + 'px');
      pearls.forEach(p => { p.r = D / 2; });
      if (!ready) { placeInitial(); ready = true; }
      pearls.forEach(constrain);
      draw();
    };

    const wake = () => {
      idle = 0;
      if (!raf && inView && !pausedRef.current) raf = requestAnimationFrame(step);
    };

    const step = () => {
      raf = 0;
      if (!ready || !inView) return;
      if (pausedRef.current && !ptr.drag) { draw(); return; }
      let energy = 0;
      for (const p of pearls) {
        if (ptr.drag === p) {
          p.vx = (ptr.x - p.x) * 0.35;
          p.vy = (ptr.y - p.y) * 0.35;
          p.x += p.vx;
          p.y += p.vy;
          p.ang = clamp(p.vx * 1.4, -18, 18);
          energy += 1;
          continue;
        }
        p.vy += 0.38;
        if (ptr.active) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const dist = Math.hypot(dx, dy);
          const reach = p.r * 2.4;
          if (dist < reach && dist > 0.1) {
            const push = (1 - dist / reach) * 1.4;
            p.vx += (dx / dist) * push + clamp(ptr.vx * 0.08, -2, 2);
            p.vy += (dy / dist) * push * 0.65 - 0.55;
          }
        }
        p.vx *= 0.96;
        p.vy *= 0.97;
        p.vx = clamp(p.vx, -14, 14);
        p.vy = clamp(p.vy, -14, 14);
        p.x += p.vx;
        p.y += p.vy;
        p.ang += (p.vx * 1.1 - p.ang) * 0.12;
        constrain(p);
        energy += Math.abs(p.vx) + Math.abs(p.vy);
      }
      for (let sub = 0; sub < 2; sub++) {
        for (let i = 0; i < pearls.length; i++) {
          for (let j = i + 1; j < pearls.length; j++) {
            const a = pearls[i];
            const b = pearls[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minD = a.r + b.r + 3;
            const d2 = dx * dx + dy * dy;
            if (d2 < minD * minD && d2 > 0.001) {
              const d = Math.sqrt(d2);
              const nx = dx / d;
              const ny = dy / d;
              const overlap = (minD - d) * 0.52;
              if (ptr.drag !== a) { a.x -= nx * overlap; a.y -= ny * overlap; }
              if (ptr.drag !== b) { b.x += nx * overlap; b.y += ny * overlap; }
              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const vn = rvx * nx + rvy * ny;
              if (vn < 0) {
                const imp = -0.68 * vn;
                if (ptr.drag !== a) { a.vx -= imp * nx; a.vy -= imp * ny; }
                if (ptr.drag !== b) { b.vx += imp * nx; b.vy += imp * ny; }
              }
            }
          }
        }
      }
      draw();
      if (energy < 0.35 && !ptr.active && !ptr.drag) {
        idle++;
        if (idle > 35) return;
      } else {
        idle = 0;
      }
      raf = requestAnimationFrame(step);
    };

    const setPtr = e => {
      const r = stage.getBoundingClientRect();
      const nx = e.clientX - r.left;
      const ny = e.clientY - r.top;
      ptr.vx = nx - ptr.x;
      ptr.vy = ny - ptr.y;
      ptr.x = nx;
      ptr.y = ny;
    };

    const onStageDown = e => {
      setPtr(e);
      ptr.active = true;
      const btn = e.target.closest('.pearl');
      if (btn) {
        ptr.drag = pearls.find(p => p.el === btn) || null;
        if (ptr.drag) {
          btn.classList.add('dragging');
          try { stage.setPointerCapture(e.pointerId); } catch {}
        }
      } else {
        pearls.forEach(p => {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const d = Math.hypot(dx, dy);
          if (d < p.r * 3.4 && d > 1) {
            p.vx += (dx / d) * 5;
            p.vy -= 4.5;
          }
        });
      }
      wake();
    };

    const onStageMove = e => {
      setPtr(e);
      if (e.pointerType !== 'touch') ptr.active = true;
      wake();
    };

    const releaseDrag = e => {
      ptr.active = false;
      if (ptr.drag) {
        ptr.drag.el.classList.remove('dragging');
        ptr.drag.vx = clamp(ptr.vx * 0.75, -12, 12);
        ptr.drag.vy = clamp(ptr.vy * 0.75 - 2, -12, 12);
        ptr.drag = null;
        try { stage.releasePointerCapture(e.pointerId); } catch {}
      }
    };

    const onStageLeave = () => {
      ptr.active = false;
      if (ptr.drag) {
        ptr.drag.el.classList.remove('dragging');
        ptr.drag = null;
      }
    };

    stage.addEventListener('pointerdown', onStageDown);
    stage.addEventListener('pointermove', onStageMove);
    stage.addEventListener('pointerup', releaseDrag);
    stage.addEventListener('pointercancel', releaseDrag);
    stage.addEventListener('pointerleave', onStageLeave);

    const onBtnClick = e => {
      if (pausedRef.current) return;
      const p = pearls.find(item => item.el === e.currentTarget);
      if (p) {
        p.vy -= 6.5;
        p.vx += (Math.random() - 0.5) * 4;
        wake();
      }
    };
    btnEls.forEach(el => el.addEventListener('click', onBtnClick));

    const ro = new ResizeObserver(() => { measure(); wake(); });
    ro.observe(stage);
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) wake();
    });
    io.observe(stage);

    measure();
    wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener('pointerdown', onStageDown);
      stage.removeEventListener('pointermove', onStageMove);
      stage.removeEventListener('pointerup', releaseDrag);
      stage.removeEventListener('pointercancel', releaseDrag);
      stage.removeEventListener('pointerleave', onStageLeave);
      btnEls.forEach(el => el.removeEventListener('click', onBtnClick));
    };
  }, [paused, toolsSignature]);

  return (
    <div ref={bowlRef} className="tools-bowl reveal" role="region" aria-label="Tools I use">
      <img className="bowl-meadow" src={bowlMeadowImage || '/assets/meadow.webp'} width="1859" height="846" loading="lazy" alt="" />
      <canvas ref={skyRef} className="bowl-sky" aria-hidden="true" width="720" height="780" />
      <div ref={stageRef} className="bowl-stage" id="tools-stage">
        {bowlTools.map(tool => (
          <button key={tool.id} type="button" className="pearl" data-id={tool.id} aria-label={tool.name} title={tool.name}>
            <img src={tool.icon || `/assets/tools/${tool.id}.svg`} alt="" draggable={false} />
          </button>
        ))}
      </div>
    </div>
  );
}
