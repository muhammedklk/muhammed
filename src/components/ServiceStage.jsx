import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from './SvgSprite.jsx';
import { useMotion } from '../context/MotionContext.jsx';
import { useContent } from '../context/ContentContext.jsx';

export function ServicesWhatSection() {
  const { paused } = useMotion();
  const { content } = useContent();
  const { whatHeading, items } = content.services;

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = items.length ? Math.min(activeIndex, items.length - 1) : 0;

  const stageRef = useRef(null);
  const skyRef = useRef(null);
  const entryRefs = useRef([]);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    let scrollTick = 0;
    const syncService = () => {
      scrollTick = 0;
      const focal = Math.min(window.innerHeight * 0.42, 340);
      let bestIdx = 0;
      let bestDist = Infinity;
      entryRefs.current.slice(0, items.length).forEach((sec, i) => {
        if (!sec) return;
        const r = sec.getBoundingClientRect();
        const mid = r.top + Math.min(r.height * 0.42, 110);
        const d = Math.abs(mid - focal);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      });
      setActiveIndex(bestIdx);
    };
    const onScroll = () => {
      if (!scrollTick) scrollTick = requestAnimationFrame(syncService);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    syncService();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(scrollTick);
    };
  }, [items.length]);

  useEffect(() => {
    const stage = stageRef.current;
    const sky = skyRef.current;
    if (!stage || !sky) return;
    const sctx = sky.getContext('2d');
    if (!sctx) return;

    let st = 0;
    let sprev = 0;
    let sraf = 0;
    let sinView = true;

    const px = (x, y, w, h, col) => {
      sctx.fillStyle = col;
      sctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };

    const scloud = (x, y, sc, op) => {
      sctx.save();
      sctx.translate(x, y);
      sctx.scale(sc, sc);
      sctx.globalAlpha = op;
      sctx.fillStyle = '#fff';
      sctx.fill(new Path2D('M0 61h12V50h14V42h29V27h15V17h16V8h16V0h52v7h13v10h12v16h12V23h32v6h12v12h14v10h23v9h19v11H0Z'));
      sctx.fillStyle = '#e6f5ff';
      sctx.fill(new Path2D('M9 69h22V58h25V47h16V33h11V23h12v21h14v12h29V46h20V34h10v18h28V38h16V27h9v14h10v14h19v6h29v9H9Z'));
      sctx.restore();
    };

    const sfly = (x, y, sc, blue, ph) => {
      sctx.save();
      sctx.translate(x, y);
      sctx.rotate(0.34 * Math.sin(ph * 0.4));
      sctx.scale(sc, sc);
      const flap = 0.18 + 0.82 * Math.abs(Math.sin(ph * 1.75));
      const hue = blue ? '#147ade' : '#ff7119';
      const light = blue ? '#70e4ff' : '#ffd449';
      for (const d of [-1, 1]) {
        sctx.save();
        sctx.scale(d * flap, 1);
        px(2, -13, 6, 22, '#372f32');
        px(8, -19, 10, 34, '#372f32');
        px(18, -21, 9, 20, '#372f32');
        px(5, -10, 8, 12, hue);
        px(10, -15, 10, 12, hue);
        px(17, -17, 7, 9, light);
        px(9, 3, 9, 8, hue);
        px(12, 5, 4, 4, light);
        sctx.restore();
      }
      px(-2, -9, 5, 21, '#2c241c');
      px(-4, -13, 8, 7, '#2c241c');
      sctx.restore();
    };

    const drawSky = () => {
      sctx.clearRect(0, 0, 480, 360);
      const fade = (x, w) => Math.min(1, x / 70, (w - x) / 70);
      const c1 = (st * 18 + 80) % 660;
      const c2 = (st * 12 + 320) % 640;
      scloud(c1 - 120, 24 + 4 * Math.cos(st * 0.55), 0.52, 0.78 * fade(c1, 660));
      scloud(c2 - 110, 88 + 3 * Math.sin(st * 0.45), 0.38, 0.62 * fade(c2, 640));
      sfly(96 + 44 * Math.cos(st * 1.1), 148 + 26 * Math.sin(st * 1.45), 0.62, false, st * 5.4);
      sfly(376 + 38 * Math.sin(st * 0.92), 112 + 24 * Math.cos(st * 1.25), 0.52, true, st * 5.2 + 2);
      for (let i = 0; i < 10; i++) {
        const f = (st * 0.26 + i * 0.37) % 1;
        const sx = 36 + (i * 139) % 408 + f * 18;
        const sy = 310 - (i * 83) % 180 - 44 * f;
        sctx.globalAlpha = Math.sin(f * Math.PI) * 0.9;
        px(sx, sy, 3, 3, '#fffcd7');
        if (i % 3 === 0) {
          px(sx - 3, sy, 9, 3, '#fffcd7');
          px(sx, sy - 3, 3, 9, '#fffcd7');
        }
      }
      sctx.globalAlpha = 1;
    };

    const skyLoop = now => {
      sraf = 0;
      if (!sinView || document.hidden || pausedRef.current) return;
      if (!sprev) sprev = now - 34;
      if (now - sprev >= 32) {
        st += Math.min(0.09, (now - sprev) / 1000);
        sprev = now;
        drawSky();
      }
      sraf = requestAnimationFrame(skyLoop);
    };

    const wakeSky = () => {
      if (!sraf && sinView && !document.hidden && !pausedRef.current) sraf = requestAnimationFrame(skyLoop);
      else if (pausedRef.current) drawSky();
    };

    const obs = new IntersectionObserver(([e]) => {
      sinView = e.isIntersecting;
      if (sinView) wakeSky();
    });
    const onVis = () => { if (!document.hidden) wakeSky(); };
    obs.observe(stage);
    document.addEventListener('visibilitychange', onVis);
    drawSky();
    wakeSky();

    return () => {
      cancelAnimationFrame(sraf);
      obs.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [paused]);

  if (!items.length) return null;

  return (
    <section className="wrap split block services-what">
      <div className="split-sticky">
        <h2 className="reveal-text">{whatHeading}</h2>
        <div ref={stageRef} className="service-stage reveal" id="service-stage" aria-live="polite">
          <canvas ref={skyRef} className="service-sky" width="480" height="360" aria-hidden="true" />
          <div className="service-stage-icons">
            {items.map((item, idx) => (
              <img
                key={`${item.name}-${idx}`}
                className={`service-art${idx === safeIndex ? ' is-active' : ''}`}
                data-service={idx}
                src={item.art || '/assets/service-uiux.png'}
                width="512"
                height="512"
                alt={item.name}
              />
            ))}
          </div>
          <span className="service-stage-label" id="service-stage-label">
            {items[safeIndex].name}
          </span>
        </div>
      </div>

      <div className="entries">
        {items.map((item, idx) => (
          <section
            key={`${item.name}-${idx}`}
            ref={el => { entryRefs.current[idx] = el; }}
            className="service-entry reveal"
            data-current={idx === safeIndex ? '1' : undefined}
            data-service={idx}
            data-title={item.name}
            onMouseEnter={() => setActiveIndex(idx)}
          >
            <div className="service-head">
              <span className="service-ico" aria-hidden="true">
                <Icon name={item.sym || 'svc-uiux'} />
              </span>
              <h3>{item.name}</h3>
            </div>
            <p>{item.body}</p>
            <Link className="textlink" to={item.linkTo || '/works'}>
              {item.linkLabel || 'See more'}
            </Link>
          </section>
        ))}
      </div>
    </section>
  );
}
