/* =========================================================================
   Fire & Steam — two stations in one frame. A round handle wipes between
   the fire video and the steam video; it sweeps gently by itself until it
   is touched, then it follows the pointer.
   ========================================================================= */

import { $, $$, clamp, prefersReducedMotion, isPhone } from './util.js';

export function initFireSteam() {
  const root = $('[data-fs]');
  if (!root) return;

  const frame = $('.fs__frame', root);
  const handle = $('[data-fs-handle]', root);
  const steam = $('.fs__video--steam', root);
  if (!frame || !handle || !steam) return;

  let pos = 50;
  let auto = !prefersReducedMotion();
  let dir = 1;
  let dragging = false;
  let raf = null;

  const set = (v) => {
    pos = clamp(v, 4, 96);
    steam.style.clipPath = `inset(0 0 0 ${pos}%)`;
    handle.style.left = `${pos}%`;
    handle.setAttribute('aria-valuenow', String(Math.round(pos)));
  };

  set(pos);

  const loop = () => {
    raf = null;
    if (!auto || dragging) return;
    pos += dir * 0.09;
    if (pos > 74) dir = -1;
    if (pos < 26) dir = 1;
    set(pos);
    raf = requestAnimationFrame(loop);
  };

  const startAuto = () => {
    if (!auto) return;
    if (!raf) raf = requestAnimationFrame(loop);
  };

  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) startAuto();
      else if (raf) { cancelAnimationFrame(raf); raf = null; }
    }),
    { threshold: 0.25 }
  );
  io.observe(frame);

  const stopAuto = () => {
    auto = false;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  };

  const fromEvent = (e) => {
    const r = frame.getBoundingClientRect();
    return ((e.clientX - r.left) / r.width) * 100;
  };

  handle.addEventListener('pointerdown', (e) => {
    dragging = true;
    stopAuto();
    handle.setPointerCapture?.(e.pointerId);
    set(fromEvent(e));
    e.preventDefault();
  });

  handle.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    set(fromEvent(e));
  });

  const release = () => { dragging = false; };
  handle.addEventListener('pointerup', release);
  handle.addEventListener('pointercancel', release);

  // dragging anywhere on the frame is allowed too, but not on the buttons
  frame.addEventListener('pointerdown', (e) => {
    if (e.target.closest('a, button.fs__handle, [data-venue-open]')) return;
    if (e.pointerType === 'mouse' && e.buttons !== 1) return;
    dragging = true;
    stopAuto();
    set(fromEvent(e));
  });
  frame.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    set(fromEvent(e));
  });
  window.addEventListener('pointerup', release);

  // keyboard
  handle.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowLeft') { stopAuto(); set(pos - step); }
    if (e.key === 'ArrowRight') { stopAuto(); set(pos + step); }
    if (e.key === 'Home') { stopAuto(); set(0); }
    if (e.key === 'End') { stopAuto(); set(100); }
  });

  return { set };
}

/* ------------------------------------------------------- lazy videos ---
   Backed by the pattern from the repo write-up: videos are only loaded
   when the section is within 600px, a smaller 540p file is used on phones
   or when the visitor asks for less data, and playback pauses off screen.
   ---------------------------------------------------------------------- */
export function initLazyVideos() {
  const videos = $$('video[data-src]');
  if (!videos.length) return;

  const saveData =
    navigator.connection?.saveData === true ||
    /2g/.test(navigator.connection?.effectiveType || '');

  const pick = (v) => (saveData || isPhone() ? v.dataset.srcSm || v.dataset.src : v.dataset.src);

  const loaders = new Map();

  videos.forEach((v) => {
    // the poster is a still from the same shot, so the frame is never empty
    const load = () => {
      if (v.dataset.loaded) return;
      v.dataset.loaded = '1';
      v.src = pick(v);
      v.load();
    };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) {
          load();
          io.disconnect();
        }
      }),
      { rootMargin: '600px 0px' }
    );
    io.observe(v);

    const play = () => {
      if (!v.dataset.loaded) load();
      const p = v.play();
      if (p?.catch) p.catch(() => {});
    };

    const io2 = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.intersectionRatio >= 0.15) play();
        else v.pause();
      }),
      { threshold: [0, 0.15, 0.5, 1] }
    );
    io2.observe(v);
    loaders.set(v, io2);
  });

  document.addEventListener('visibilitychange', () => {
    videos.forEach((v) => {
      if (document.hidden) v.pause();
    });
  });
}
