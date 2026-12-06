/* =========================================================================
   Hero — a round table seen from above. It turns to each signature dish,
   with arrows, a drag, keyboard dots, a painted plate ring and ingredients
   that fly out when a dish is opened.
   ========================================================================= */

import { SIGNATURE } from './data/content.js';
import {
  $, $$, clamp, wrap, money, dishImg, CHAPTER_LABEL, prefersReducedMotion,
  openStatus, toast,
} from './util.js';

const STEP = 360 / SIGNATURE.length;

export function initHero() {
  const section = $('[data-hero]');
  if (!section) return;

  const table = $('[data-table]', section);
  const platesWrap = $('[data-plates]', section);
  const spritesWrap = $('[data-sprites]', section);
  const titleEl = $('[data-hero-title]', section);
  const descEl = $('[data-hero-desc]', section);
  const priceEl = $('[data-hero-price]', section);
  const tagEl = $('[data-hero-tag]', section);
  const indexEl = $('[data-hero-index]', section);
  const dotsEl = $('[data-hero-dots]', section);
  const panel = $('[data-dish-panel]', section);

  if (!table || !platesWrap) return;

  let current = 0;
  let rotation = 180; // degrees applied to the table
  let target = 180;
  let dragging = false;
  let dragStartX = 0;
  let dragStartRot = 0;
  let moved = 0;
  let raf = null;

  /* ---- build the plates ---------------------------------------------- */
  SIGNATURE.forEach((dish, i) => {
    const plate = document.createElement('div');
    plate.className = 'plate';
    plate.style.setProperty('--a', `${i * STEP}deg`);
    plate.dataset.dish = dish.id;

    const ring = document.createElement('div');
    ring.className = 'plate__ring';

    const img = document.createElement('img');
    img.className = 'plate__img';
    img.alt = dish.name;
    img.width = 600;
    img.height = 600;
    img.decoding = 'async';
    img.loading = i < 3 ? 'eager' : 'lazy';
    img.src = dishImg(dish.image, true);
    // swap in the big file only after it has decoded
    const big = new Image();
    big.onload = () => {
      const swap = () => { img.src = big.src; };
      if (big.decode) big.decode().then(swap).catch(swap);
      else swap();
    };
    big.src = dishImg(dish.image);

    plate.append(ring, img);
    platesWrap.append(plate);
  });

  const plates = $$('.plate', platesWrap);

  /* ---- dots ----------------------------------------------------------- */
  SIGNATURE.forEach((dish, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', dish.name);
    b.setAttribute('aria-selected', 'false');
    b.addEventListener('click', () => goTo(i));
    dotsEl.append(b);
  });
  const dots = $$('button', dotsEl);

  /* ---- render --------------------------------------------------------- */
  function setRotation(deg) {
    rotation = deg;
    table.style.setProperty('--rot', `${deg}deg`);
  }

  function renderCopy() {
    const dish = SIGNATURE[current];
    const words = dish.name.split(' ');
    const last = words.pop();
    titleEl.innerHTML = `${words.join(' ')}<br><em>${last}</em>`;
    descEl.textContent = dish.desc;
    priceEl.textContent = money(dish.price);
    tagEl.textContent = CHAPTER_LABEL[dish.chapter] || dish.tag;
    indexEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(SIGNATURE.length).padStart(2, '0')}`;

    plates.forEach((p, i) => p.classList.toggle('is-active', i === current));
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === current);
      d.setAttribute('aria-selected', String(i === current));
    });
    document.body.dataset.heroDish = dish.id;
  }

  /* Bring dish `i` to the front of the table (the bottom of the circle). */
  function goTo(i, immediate = false) {
    current = wrap(i, SIGNATURE.length);
    const desired = 180 - current * STEP;
    // choose the shortest way round
    const delta = ((desired - rotation + 540) % 360) - 180;
    target = rotation + delta;
    if (immediate || prefersReducedMotion()) {
      setRotation(target);
      renderCopy();
      return;
    }
    renderCopy();
    startLoop();
  }

  /* ---- animation loop ------------------------------------------------- */
  function tick() {
    const diff = target - rotation;
    if (Math.abs(diff) < 0.08) {
      setRotation(target);
      raf = null;
      return;
    }
    setRotation(rotation + diff * 0.16);
    raf = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (raf) return;
    raf = requestAnimationFrame(tick);
  }

  /* ---- arrows --------------------------------------------------------- */
  $('[data-hero-prev]', section)?.addEventListener('click', () => goTo(current - 1));
  $('[data-hero-next]', section)?.addEventListener('click', () => goTo(current + 1));

  /* ---- drag ----------------------------------------------------------- */
  table.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-dish-panel]')) return;
    dragging = true;
    moved = 0;
    dragStartX = e.clientX;
    dragStartRot = rotation;
    table.classList.add('is-dragging');
    table.setPointerCapture?.(e.pointerId);
  });

  table.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    moved = Math.max(moved, Math.abs(dx));
    setRotation(dragStartRot + dx * 0.22);
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    table.classList.remove('is-dragging');
    // snap to the nearest dish
    const idx = Math.round((180 - rotation) / STEP);
    goTo(idx);
  }
  table.addEventListener('pointerup', endDrag);
  table.addEventListener('pointercancel', endDrag);
  table.addEventListener('pointerleave', endDrag);

  // a tap on the plate that is in front opens the dish; a tap elsewhere turns to it
  plates.forEach((plate) => {
    plate.addEventListener('click', (e) => {
      if (moved > 8) return;
      const idx = Number(SIGNATURE.findIndex((d) => d.id === plate.dataset.dish));
      if (idx === current) openDish(idx);
      else goTo(idx);
      e.stopPropagation();
    });
  });

  // the paintbrush cursor style: no text selection while dragging
  table.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---- dish detail panel --------------------------------------------- */
  let lastFocused = null;

  function openDish(i) {
    const dish = SIGNATURE[i];
    lastFocused = document.activeElement;
    panel.hidden = false;
    $('[data-dish-img]', panel).src = dishImg(dish.image);
    $('[data-dish-img]', panel).alt = dish.name;
    $('[data-dish-tag]', panel).textContent = dish.tag || CHAPTER_LABEL[dish.chapter];
    $('[data-dish-name]', panel).textContent = dish.name;
    $('[data-dish-long]', panel).textContent = dish.long || dish.desc;
    $('[data-dish-chapter]', panel).textContent = CHAPTER_LABEL[dish.chapter] || '—';
    $('[data-dish-heat]', panel).textContent =
      dish.spicy === 0 ? 'None' : '🌶'.repeat(dish.spicy) + ` · ${dish.spicy}/3`;
    $('[data-dish-diet]', panel).textContent = dish.veg ? 'Vegetarian' : 'Non-vegetarian';
    $('[data-dish-book]', panel).href = '#book';
    $('[data-dish-close]', panel).focus({ preventScroll: true });
    flySprites();
  }

  function closeDish() {
    if (panel.hidden) return;
    panel.hidden = true;
    lastFocused?.focus?.({ preventScroll: true });
  }

  $('[data-hero-view]', section)?.addEventListener('click', () => openDish(current));
  $('[data-dish-close]', panel)?.addEventListener('click', closeDish);
  $('[data-dish-book]', panel)?.addEventListener('click', () => closeDish());

  section.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDish();
    if (panel.hidden && e.target.closest('.hero__controls')) {
      if (e.key === 'ArrowLeft') goTo(current - 1);
      if (e.key === 'ArrowRight') goTo(current + 1);
    }
  });

  /* ---- loose ingredients --------------------------------------------- */
  const SPRITES = ['chilli', 'star', 'garlic', 'lime', 'pepper', 'coriander'];

  function flySprites() {
    if (prefersReducedMotion()) return;
    spritesWrap.innerHTML = '';
    const n = 14;
    for (let i = 0; i < n; i += 1) {
      const el = document.createElement('span');
      const kind = SPRITES[i % SPRITES.length];
      el.className = `sprite sprite--${kind}`;
      el.style.left = `${50 + (Math.random() - 0.5) * 6}%`;
      el.style.top = `${76 + (Math.random() - 0.5) * 6}%`;
      spritesWrap.append(el);

      const angle = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 120 + Math.random() * 190;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist * 0.82 - 40;
      const rot = (Math.random() - 0.5) * 520;
      const scale = 0.7 + Math.random() * 0.8;

      el.animate(
        [
          { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 0 },
          { transform: `translate(${dx * 0.25}px, ${dy * 0.45}px) scale(${scale}) rotate(${rot * 0.3}deg)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale * 0.9}) rotate(${rot}deg)`, opacity: 0.92, offset: 0.78 },
          { transform: `translate(${dx * 1.05}px, ${dy + 70}px) scale(${scale * 0.7}) rotate(${rot * 1.1}deg)`, opacity: 0 },
        ],
        { duration: 1500 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }
      );
    }
    setTimeout(() => { spritesWrap.innerHTML = ''; }, 2200);
  }

  /* ---- open / closed pill -------------------------------------------- */
  const pill = $('[data-open-pill]', section);
  const pillText = $('[data-open-text]', section);
  if (pill) {
    const status = openStatus();
    pill.hidden = false;
    pill.classList.toggle('is-closed', !status.open);
    pillText.textContent = status.label;
    // keep it honest if the visitor leaves the tab open for hours
    setInterval(() => {
      const s = openStatus();
      pill.classList.toggle('is-closed', !s.open);
      pillText.textContent = s.label;
    }, 60_000);
  }

  /* ---- start ---------------------------------------------------------- */
  setRotation(180 - current * STEP);
  target = rotation;
  renderCopy();

  // a gentle nudge the first time the hero is seen, so the table reads as round
  if (!prefersReducedMotion()) {
    setTimeout(() => goTo(1), 1400);
    setTimeout(() => goTo(0), 2600);
  }

  // keyboard on the table itself
  table.tabIndex = 0;
  table.setAttribute('role', 'group');
  table.setAttribute('aria-label', 'Rotating table of signature dishes. Use left and right arrow keys.');
  table.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goTo(current - 1); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDish(current); }
  });

  return { goTo, openDish };
}
