/* =========================================================================
   "Book in 3D" — a small CSS-3D room you can drag around, with four seat
   zones laid out in plan. Tapping a zone selects that seat and hands it to
   the booking card (the same zones, the same store).
   ========================================================================= */

import { ZONES } from './data/content.js';
import { $, $$, clamp, isPhone } from './util.js';
import { state } from './store.js';

export function initVenue() {
  const modal = $('[data-venue]');
  if (!modal) return;

  const stage = $('[data-venue-stage]', modal);
  const chosen = $('[data-venue-chosen]', modal);
  const confirm = $('[data-venue-confirm]', modal);

  /* four rooms arranged around a central bar, in plan view */
  const LAYOUT = [
    { id: 'bar', x: 50, y: 50, w: 34, h: 22, label: 'Bar counter', table: true },
    { id: 'terrace', x: 22, y: 22, w: 30, h: 26, label: 'Terrace', table: true },
    { id: 'lounge', x: 78, y: 24, w: 28, h: 24, label: 'Lounge', table: true },
    { id: 'sunset', x: 50, y: 83, w: 42, h: 18, label: 'Sunset deck', table: true },
  ];

  stage.innerHTML = `
    <div class="d3" data-d3>
      <div class="d3__shadow"></div>
      ${LAYOUT.map(
        (r) => `
        <button class="d3__room" type="button" data-room="${r.id}"
          style="--x:${r.x}%;--y:${r.y}%;--w:${r.w}%;--h:${r.h}%">
          <span class="d3__floor"></span>
          <span class="d3__label">${r.label}</span>
          ${r.table ? '<span class="d3__table"></span><span class="d3__table d3__table--2"></span>' : ''}
        </button>`
      ).join('')}
      <div class="d3__water" aria-hidden="true"></div>
    </div>
    <p class="d3__compass" aria-hidden="true">N</p>`;

  const d3 = $('[data-d3]', stage);
  const rooms = $$('.d3__room', stage);
  let rot = -18;
  let tilt = 52;
  let chosenZone = state.booking.zone;

  function apply() {
    d3.style.transform = `rotateX(${tilt}deg) rotateZ(${rot}deg)`;
  }
  apply();

  function paint() {
    rooms.forEach((r) => {
      const on = r.dataset.room === chosenZone;
      r.classList.toggle('is-chosen', on);
      r.setAttribute('aria-pressed', String(on));
    });
    const z = ZONES.find((x) => x.id === chosenZone);
    chosen.textContent = z ? `Seat: ${z.name} · ${z.note}` : 'No seat chosen yet';
  }

  /* drag to look around */
  let down = false;
  let lastX = 0;
  let lastRot = 0;

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.d3__room')) return;
    down = true;
    lastX = e.clientX;
    lastRot = rot;
    stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener('pointermove', (e) => {
    if (!down) return;
    rot = clamp(lastRot + (e.clientX - lastX) * 0.32, -70, 70);
    apply();
  });
  const up = () => { down = false; };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  window.addEventListener('pointerup', up);

  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { rot = clamp(rot - 8, -70, 70); apply(); }
    if (e.key === 'ArrowRight') { rot = clamp(rot + 8, -70, 70); apply(); }
  });
  stage.tabIndex = 0;

  rooms.forEach((r) => {
    r.addEventListener('click', () => {
      chosenZone = r.dataset.room;
      paint();
    });
  });

  /* open / close */
  let lastFocused = null;

  function open() {
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    paint();
    $('.venue__close', modal)?.focus({ preventScroll: true });
  }

  function close() {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    lastFocused?.focus?.({ preventScroll: true });
  }

  $$('[data-venue-open]').forEach((b) => b.addEventListener('click', (e) => {
    e.preventDefault();
    open();
  }));
  $$('[data-venue-close]', modal).forEach((b) => b.addEventListener('click', close));

  confirm.addEventListener('click', () => {
    document.dispatchEvent(
      new CustomEvent('wok:venue-seat', { detail: { zone: chosenZone } })
    );
    close();
    // land on the booking card so the choice is visible
    const book = $('#book');
    if (book) window.scrollTo({ top: book.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) close();
  });

  paint();
}
