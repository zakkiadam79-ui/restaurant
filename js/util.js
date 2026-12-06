/* =========================================================================
   Utilities — DOM helpers, money, Pakistan-time opening hours, dates
   ========================================================================= */

import { HOURS, BOOKING } from './data/content.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

export const TZ = 'Asia/Karachi';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const wrap = (n, max) => ((n % max) + max) % max;

/* Prices are in Pakistani rupees and written "Rs 1,690" everywhere on the
   page; the grouped digits are what both the cards and the ticket show. */
export const money = (n) =>
  'Rs ' + Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 });

export const amount = (n) =>
  Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 0 });

/* for the big totals, where "Rs" should sit small beside the number */
export const moneyHTML = (n) => `<small>Rs</small> ${amount(n)}`;

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isPhone = () => window.matchMedia('(max-width: 900px)').matches;

/* ---- image paths ------------------------------------------------------ */
export const dishImg = (name, small = false) =>
  `assets/img/dishes/${name}${small ? '-sm' : ''}.webp`;

export const photoImg = (name) => `assets/img/photos/${name}.webp`;

/* ---- Pakistan clock (PKT, UTC+5) -------------------------------------- */
export function nowInPakistan(date = new Date()) {
  // 0..6 with 0 = Sunday, read in the restaurant's timezone (PKT)
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    hour12: false,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const hour = Number(get('hour')) % 24;
  return {
    day: days[get('weekday')],
    minutes: hour * 60 + Number(get('minute')),
    iso: `${get('year')}-${get('month')}-${get('day')}`,
    date: new Date(`${get('year')}-${get('month')}-${get('day')}T12:00:00`),
  };
}

export const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const fromMinutes = (mins) => {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export const hhmm = (mins) => fromMinutes(mins);

export const prettyTime = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 && h < 24 ? 'pm' : 'am';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour} ${suffix}` : `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
};

export const hoursFor = (dayIndex) => HOURS.find((h) => h.day === dayIndex);

/* Open now / closed, reading the real opening hours. */
export function openStatus(now = nowInPakistan()) {
  const today = hoursFor(now.day);
  const yesterday = hoursFor((now.day + 6) % 7);
  const fmt = (m) => fromMinutes(m);

  // a session that starts yesterday and runs past midnight
  if (yesterday && !yesterday.closed) {
    const close = toMinutes(yesterday.close);
    if (close < toMinutes(yesterday.open) && now.minutes < close) {
      return { open: true, until: fmt(close), label: `Open now · until ${fmt(close)}` };
    }
  }
  if (today && !today.closed) {
    const open = toMinutes(today.open);
    let close = toMinutes(today.close);
    if (close <= open) close += 1440;
    if (now.minutes >= open && now.minutes < close) {
      return { open: true, until: fmt(close), label: `Open now · until ${fmt(close)}` };
    }
    if (now.minutes < open) {
      return { open: false, until: fmt(open), label: `Closed · opens ${fmt(open)}` };
    }
  }
  const tomorrow = hoursFor((now.day + 1) % 7);
  const next = tomorrow && !tomorrow.closed ? tomorrow.open : (hoursFor((now.day + 2) % 7)?.open || '12:00');
  return { open: false, until: fmt(toMinutes(next)), label: `Closed · opens ${fmt(toMinutes(next))}` };
}

/* ---- booking dates ---------------------------------------------------- */
export function bookingDays(count = 14, now = nowInPakistan()) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const d = new Date(now.date);
    d.setDate(d.getDate() + i);
    const dayIndex = d.getDay();
    const h = hoursFor(dayIndex);
    out.push({
      date: d,
      dayIndex,
      iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      dayNum: d.getDate(),
      month: d.toLocaleDateString('en-GB', { month: 'short' }),
      long: d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
      closed: !h || !!h.closed,
      open: h?.open,
      close: h?.close,
      isToday: i === 0,
    });
  }
  return out;
}

/* Slots for a given day; on today we hide times that have already gone,
   plus the 45 minute last-seating buffer. */
export function slotsFor(day, now = nowInPakistan()) {
  if (!day || day.closed) return [];
  const start = toMinutes(day.open);
  let end = toMinutes(day.close);
  if (end <= start) end += 1440;
  const last = end - BOOKING.leadMinutes;
  const out = [];
  for (let m = start; m <= last; m += BOOKING.slotMinutes) {
    if (m >= 1440) break;
    if (day.isToday && m <= now.minutes + 30) continue;
    out.push(fromMinutes(m));
  }
  return out;
}

/* Any image that has not landed yet (or fails on a slow connection) is
   replaced by a tinted panel carrying its label, so a card never shows a
   broken-image icon. The markup stays the same once the file exists. */
export function installImageFallback() {
  document.addEventListener(
    'error',
    (e) => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement)) return;
      if (img.dataset.multiFallback) return;
      if (img.dataset.fallbackDone) return;
      img.dataset.fallbackDone = '1';
      const holder = img.closest(
        '.combo__media, .strip, .cocktail__card, .night__photo, .dish-row__thumb, .page__photo, .booking__visual, .offer__plate, .kitchen__hero, .fs__frame, .slot'
      );
      if (holder) holder.classList.add('img-missing');
      img.style.opacity = '0';
      img.setAttribute('aria-hidden', 'true');
    },
    true
  );
}

/* ---- misc ------------------------------------------------------------- */
export function debounce(fn, wait = 160) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

export function onVisible(el, cb, opts = { threshold: 0.15 }) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => cb(e.isIntersecting, e)), opts);
  io.observe(el);
  return io;
}

export function revealOnScroll(root = document) {
  const els = $$('[data-reveal]', root);
  if (!els.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -8% 0px' }
  );
  els.forEach((el) => io.observe(el));
}

let toastTimer;
export function toast(message, ms = 2600) {
  const el = $('[data-toast]');
  if (!el) return;
  el.hidden = false;
  el.textContent = message;
  requestAnimationFrame(() => el.classList.add('is-in'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-in');
    setTimeout(() => { el.hidden = true; }, 350);
  }, ms);
}

export function smoothScrollTo(target, offset = 0) {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/* chapter labels for the menu book / dish facts */
export const CHAPTER_LABEL = {
  'dim-sum': 'Dim sum',
  wok: 'From the wok',
  roast: 'Roast',
  noodles: 'Noodles & rice',
  bar: 'Bar & tea',
  sweet: 'Something sweet',
};
