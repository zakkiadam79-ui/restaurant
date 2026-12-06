/* =========================================================================
   Static-but-interactive sections: kitchen combos, dining strips,
   cocktail reel, offers slider, night cards.
   ========================================================================= */

import { COMBOS, DINING, COCKTAILS, OFFERS, NIGHTS, REEL_RIBBON } from './data/content.js';
import {
  $, $$, clamp, money, photoImg, dishImg, isPhone, prefersReducedMotion,
  smoothScrollTo, debounce,
} from './util.js';

/* ------------------------------------------------------------- KITCHEN */
export function initKitchen() {
  const wrap = $('[data-combos]');
  if (!wrap) return;
  wrap.innerHTML = COMBOS.map(
    (c) => `
    <article class="combo">
      <div class="combo__media" data-missing-label="${c.name}">
        <img src="${photoImg(c.photo)}" alt="${c.name}" width="700" height="600" loading="lazy" decoding="async">
        <span class="combo__tag">${c.tag}</span>
        <div class="combo__meta">
          <span class="combo__cat">${c.category}</span>
          <span class="combo__rating"><i>★</i> ${c.rating} <span style="opacity:.5">|</span> ${c.reviews}</span>
        </div>
      </div>
      <div class="combo__body">
        <h3 class="combo__name">${c.name}</h3>
        <p class="combo__items">${c.items}</p>
        <div class="combo__foot">
          <div class="combo__prices">
            <span class="combo__was">${money(c.was)}</span>
            <span class="combo__now">${money(c.price)}</span>
          </div>
          <span class="combo__save">Save ${money(c.was - c.price)}</span>
        </div>
      </div>
    </article>`
  ).join('');
}

/* -------------------------------------------------------------- DINING */
export function initDining() {
  const wrap = $('[data-strips]');
  if (!wrap) return;

  wrap.innerHTML = DINING.strips.map(
    (s, i) => `
    <div class="strip${s.open ? ' is-open' : ''}" data-strip="${s.id}" data-missing-label="${s.title || s.label}" role="button" tabindex="0"
         aria-expanded="${s.open ? 'true' : 'false'}" aria-label="${s.label}">
      <img src="${photoImg(s.photo)}" alt="${s.label}" width="900" height="1200" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async">
      <span class="strip__label">${s.label}</span>
      <div class="strip__copy">
        ${s.kicker ? `<span class="strip__kicker">${s.kicker}</span>` : `<span class="strip__kicker">${s.label}</span>`}
        <p class="strip__title">${s.title || s.label}</p>
        <p class="strip__text">${s.text || ''}</p>
      </div>
    </div>`
  ).join('');

  const strips = $$('.strip', wrap);
  let lockedUntil = 0;

  function open(strip) {
    strips.forEach((s) => {
      const on = s === strip;
      s.classList.toggle('is-open', on);
      s.setAttribute('aria-expanded', String(on));
    });
  }

  strips.forEach((strip) => {
    strip.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && !isPhone()) open(strip);
    });
    strip.addEventListener('click', () => {
      open(strip);
      // a tap wins over the scroll: park scroll-opening for a moment
      lockedUntil = performance.now() + 900;
    });
    strip.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open(strip);
        lockedUntil = performance.now() + 900;
      }
    });
  });

  /* On phones the strips also open as you scroll past them. */
  if (!isPhone()) return;

  let raf = null;
  const check = () => {
    raf = null;
    if (performance.now() < lockedUntil) return;
    const line = window.innerHeight * 0.55;
    let best = null;
    let bestDist = Infinity;
    strips.forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const mid = r.top + r.height / 2;
      const d = Math.abs(mid - line);
      if (d < bestDist) { bestDist = d; best = s; }
    });
    if (best && !best.classList.contains('is-open')) open(best);
  };

  window.addEventListener('scroll', () => {
    if (!raf) raf = requestAnimationFrame(check);
  }, { passive: true });
}

/* ------------------------------------------------------------ COCKTAILS */
export function initReel() {
  const section = $('[data-reel]');
  if (!section) return;

  const track = $('[data-reel-track]', section);
  const bar = $('[data-reel-bar]', section);
  const count = $('[data-reel-count]', section);
  const typedEl = $('[data-typed]', section);

  track.innerHTML = COCKTAILS.map(
    (c, i) => `
    <article class="cocktail${c.alcohol ? '' : ' cocktail--na'}">
      <span class="cocktail__num">${String(i + 1).padStart(2, '0')}</span>
      <div class="cocktail__card" data-missing-label="${c.name}">
        <img src="${photoImg(c.image)}" alt="${c.name}" width="600" height="740" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async">
        <span class="cocktail__price">${money(c.price)}</span>
        <p class="cocktail__name">${c.name}</p>
      </div>
      <p class="cocktail__base">${c.base}</p>
    </article>`
  ).join('');

  /* -- typing headline ------------------------------------------------- */
  const WORDS = ['Wildly', 'Seriously', 'Deliciously'];
  if (typedEl && !prefersReducedMotion()) {
    let w = 0;
    let ch = WORDS[0].length;
    let deleting = false;
    const step = () => {
      const word = WORDS[w];
      if (!deleting) {
        ch += 1;
        if (ch >= word.length) {
          ch = word.length;
          deleting = true;
          typedEl.textContent = word;
          setTimeout(step, 1900);
          return;
        }
      } else {
        ch -= 1;
        if (ch <= 0) {
          ch = 0;
          deleting = false;
          w = (w + 1) % WORDS.length;
          typedEl.textContent = '';
          setTimeout(step, 220);
          return;
        }
      }
      typedEl.textContent = WORDS[w].slice(0, ch);
      setTimeout(step, deleting ? 55 : 95);
    };
    setTimeout(step, 2200);
  }

  /* -- the ribbon ------------------------------------------------------ */
  const ribbon = $('.ribbon', section);
  const svgNs = 'http://www.w3.org/2000/svg';
  if (ribbon) {
    const svg = $('.ribbon__svg', ribbon);
    const textEl = $('.ribbon__text', ribbon);
    const path = document.createElementNS(svgNs, 'path');
    path.setAttribute('id', 'ribbonPath');
    path.setAttribute('fill', 'none');
    svg.insertBefore(path, textEl);
    const textPath = document.createElementNS(svgNs, 'textPath');
    textPath.setAttribute('href', '#ribbonPath');
    textPath.textContent = REEL_RIBBON.join('  ✦  ') + '  ✦  ';
    textEl.append(textPath);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('viewBox', '0 0 1200 120');

    const N = 14;
    const points = Array.from({ length: N + 1 }, (_, i) => ({ x: (i / N) * 1200, y: 60, base: 60, vx: 0 }));
    const mouse = { x: -9999, y: -9999, on: false };
    let t = 0;

    const dPath = () => {
      let d = `M ${points[0].x} ${points[0].y}`;
      for (let i = 0; i < points.length - 1; i += 1) {
        const p = points[i];
        const n = points[i + 1];
        const mx = (p.x + n.x) / 2;
        d += ` Q ${p.x} ${p.y}, ${mx} ${(p.y + n.y) / 2}`;
      }
      const last = points[points.length - 1];
      d += ` T ${last.x} ${last.y}`;
      return d;
    };

    const rect = () => ribbon.getBoundingClientRect();

    let running = false;
    const loop = () => {
      if (!running) return;
      t += 0.012;
      const r = rect();
      const total = r.width || 1;

      points.forEach((p, i) => {
        const wave = Math.sin(t * 1.15 + i * 0.55) * 5.5 + Math.sin(t * 0.7 - i * 0.31) * 3;
        let pull = 0;
        if (mouse.on) {
          const px = r.left + (p.x / 1200) * total;
          const py = r.top + (p.y / 120) * r.height;
          const dx = px - mouse.x;
          const dy = py - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 190) {
            const f = (1 - dist / 190) ** 2;
            pull = dy < 0 ? -f * 26 : f * 26;
            p.x += (dx > 0 ? 1 : -1) * f * 2.2 * 0;
          }
        }
        p.y += (wave + pull - (p.y - 60)) * 0.12;
        p.x = (i / N) * 1200;
      });
      path.setAttribute('d', dPath());
      requestAnimationFrame(loop);
    };

    ribbon.addEventListener('pointermove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.on = true;
    });
    ribbon.addEventListener('pointerleave', () => { mouse.on = false; });

    path.setAttribute('d', dPath());
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && !running) {
          running = true;
          requestAnimationFrame(loop);
        } else if (!en.isIntersecting) {
          running = false;
        }
      });
    }, { threshold: 0 });
    io.observe(ribbon);
  }

  /* -- scroll drives the cards sideways -------------------------------- */
  let reelTop = 0;
  let reelSpan = 1;
  let maxX = 0;
  let x = 0;
  let targetX = 0;
  let active = false;
  let rafId = null;
  let lastIdx = -1;

  function measure() {
    const r = section.getBoundingClientRect();
    reelTop = r.top + window.scrollY;
    reelSpan = section.offsetHeight;
    const vw = track.parentElement.clientWidth;
    maxX = Math.max(0, track.scrollWidth - vw);
  }

  function frame() {
    rafId = null;
    if (!active) return;
    const vh = window.innerHeight;
    const hold = vh * 0.2;
    const p = clamp((window.scrollY - reelTop - hold) / Math.max(1, reelSpan - vh - hold), 0, 1);
    targetX = -p * maxX;
    x += (targetX - x) * 0.1;
    if (Math.abs(targetX - x) < 0.4) x = targetX;

    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    const speed = targetX - x;
    [...track.children].forEach((card, i) => {
      const tilt = clamp(speed * 0.05, -7, 7) * (i % 2 ? 1 : -1);
      card.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
    });

    bar.style.width = `${(p * 100).toFixed(1)}%`;
    const idx = Math.min(COCKTAILS.length, Math.max(1, Math.round(p * (COCKTAILS.length - 1)) + 1));
    if (idx !== lastIdx) {
      lastIdx = idx;
      count.textContent = `${String(idx).padStart(2, '0')} / ${String(COCKTAILS.length).padStart(2, '0')}`;
    }
    if (x !== targetX) rafId = requestAnimationFrame(frame);
  }

  function onScroll() {
    if (!active) return;
    if (!rafId) rafId = requestAnimationFrame(frame);
  }

  function setup() {
    if (isPhone()) {
      // phones: a real horizontal swipe area instead of a pin
      section.style.height = '';
      active = false;
      track.style.transform = '';
      return;
    }
    measure();
    // the pinned section needs room for the horizontal travel
    const extra = Math.max(0, maxX);
    section.style.height = `${window.innerHeight + extra + window.innerHeight * 0.35}px`;
    active = true;
    onScroll();
  }

  measure();
  setup();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', debounce(() => { measure(); setup(); }, 220));
  window.addEventListener('load', () => { measure(); setup(); });
}

/* --------------------------------------------------------------- OFFERS */
export function initOffers() {
  const root = $('[data-slider]');
  if (!root) return;

  const track = $('[data-slider-track]', root);
  const dotsEl = $('[data-slider-dots]', root);

  track.innerHTML = OFFERS.map(
    (o, i) => `
    <article class="offer${i === 0 ? ' is-active' : ''}" data-offer="${o.id}" aria-hidden="${i !== 0}">
      <div class="offer__planks" aria-hidden="true"></div>
      <div class="offer__inner">
        <div class="offer__copy">
          <p class="offer__brand">THE WOK<span>Chinese kitchen</span></p>
          <span class="offer__kicker">${o.kicker}</span>
          <h3 class="offer__title">${o.title}<span class="offer__title2">${o.title2}</span></h3>
          <span class="offer__when">${o.when}</span>
          <div class="offer__cta">
            <a class="btn btn--gold" href="${o.href}" data-offer-cta>${o.cta}</a>
            <p class="offer__stat">
              <strong>${o.footA}</strong>
              <span>${o.footALabel}</span>
            </p>
          </div>
        </div>
        <div class="offer__media">
          <div class="offer__plate">
            <img src="${dishImg(o.image)}" alt="" width="600" height="600" loading="lazy" decoding="async">
          </div>
          <div class="offer__save">
            <small>Up to</small>
            <b><i>Save</i> ${o.save}%</b>
            <em>Off</em>
          </div>
        </div>
      </div>
      <div class="offer__foot"><span>${o.footB}</span><span>www.thewok.example</span></div>
    </article>`
  ).join('');

  const slides = $$('.offer', track);
  let index = 0;
  let timer = null;

  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', `Offer ${i + 1}`);
    b.addEventListener('click', () => { go(i); restart(); });
    dotsEl.append(b);
  });
  const dots = $$('button', dotsEl);

  function go(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, n) => {
      const on = n === index;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', String(!on));
    });
    dots.forEach((d, n) => {
      d.classList.toggle('is-active', n === index);
      d.setAttribute('aria-selected', String(n === index));
    });
  }

  function restart() {
    clearInterval(timer);
    if (prefersReducedMotion()) return;
    timer = setInterval(() => go(index + 1), 6500);
  }

  $('[data-slider-prev]', root)?.addEventListener('click', () => { go(index - 1); restart(); });
  $('[data-slider-next]', root)?.addEventListener('click', () => { go(index + 1); restart(); });
  root.addEventListener('pointerenter', () => clearInterval(timer));
  root.addEventListener('pointerleave', restart);

  // swipe on touch
  let startX = 0;
  let moved = false;
  track.addEventListener('pointerdown', (e) => { startX = e.clientX; moved = false; });
  track.addEventListener('pointermove', (e) => { if (Math.abs(e.clientX - startX) > 40) moved = true; });
  track.addEventListener('pointerup', (e) => {
    if (!moved) return;
    go(index + (e.clientX < startX ? 1 : -1));
    restart();
  });

  go(0);
  restart();
}

/* --------------------------------------------------------------- NIGHTS */
export function initNights() {
  const row = $('[data-nights-row]');
  if (!row) return;

  const card = (n) => `
    <article class="night" data-night="${n.id}" tabindex="0">
      <div class="night__photo" data-missing-label="${n.name}">
        <img src="${photoImg(n.photo)}" alt="${n.name}" width="520" height="560" loading="lazy" decoding="async">
        <span class="night__day">${n.day}</span>
      </div>
      <div class="night__bar">
        <h3 class="night__name">${n.name}</h3>
        <span class="night__arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16"><path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
      </div>
      <div class="night__details">
        <div><div class="night__details-inner">
          <p class="night__row-line"><span>${n.category}</span><strong>${n.value}</strong></p>
          <p class="night__desc">${n.desc}</p>
          <a class="night__link" href="#book">Book this night</a>
        </div></div>
      </div>
    </article>`;

  // the strip is rendered twice so the loop is seamless
  row.innerHTML = NIGHTS.map(card).join('') + NIGHTS.map(card).join('');

  const cards = $$('.night', row);

  cards.forEach((c) => {
    const toggle = (e) => {
      // ignore the inner link
      if (e.target.closest('a')) return;
      const wasOpen = c.classList.contains('is-open');
      cards.forEach((other) => other.classList.remove('is-open'));
      if (!wasOpen) {
        c.classList.add('is-open');
        row.classList.add('is-paused');
      } else {
        row.classList.remove('is-paused');
      }
    };
    c.addEventListener('click', toggle);
    c.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(e); }
    });
    c.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') row.classList.add('is-paused');
    });
    c.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && !c.classList.contains('is-open')) row.classList.remove('is-paused');
    });
  });

  const rail = $('[data-nights-rail]');
  rail?.addEventListener('pointerenter', () => {
    if (!$$('.night.is-open', row).length) row.classList.add('is-paused');
  });
  rail?.addEventListener('pointerleave', () => row.classList.remove('is-paused'));
}

/* --------------------------------------------------------- openers ----- */
export function initSectionLinks() {
  // every in-page anchor scrolls with the nav offset instead of jumping
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    smoothScrollTo(target, 84);
    history.replaceState(null, '', id);
  });
}
