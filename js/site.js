/* =========================================================================
   Chrome around the sections: nav (scroll spy + mobile sheet), the bottom
   ticker, the visit column, the footer year.
   ========================================================================= */

import { TICKER, HOURS, FAQ, NAV, OWNER } from './data/content.js';
import { $, $$, nowInPakistan, prettyTime } from './util.js';

export function initNav() {
  const nav = $('[data-nav]');
  if (!nav) return;

  const burger = $('[data-burger]', nav);
  const sheet = $('[data-nav-sheet]', nav);
  const links = $$('[data-nav-link]', nav);
  let lastY = window.scrollY;

  burger?.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.hidden = !open;
    document.body.classList.toggle('is-locked', open);
  });

  // close the sheet after choosing something
  $$('a', sheet || nav).forEach((a) => {
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      burger?.setAttribute('aria-expanded', 'false');
      if (sheet) sheet.hidden = true;
      document.body.classList.remove('is-locked');
    });
  });

  /* hide on scroll down, show on scroll up */
  const onScroll = () => {
    const y = window.scrollY;
    const goingDown = y > lastY && y > 240;
    nav.classList.toggle('is-hidden', goingDown && !nav.classList.contains('is-open'));
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* scroll spy */
  const sections = NAV.map((n) => ({ id: n.id, el: document.getElementById(n.id) })).filter((s) => s.el);
  const spy = () => {
    const mid = window.scrollY + window.innerHeight * 0.38;
    let found = sections[0]?.id;
    sections.forEach((s) => {
      const top = s.el.offsetTop;
      if (mid >= top) found = s.id;
    });
    links.forEach((l) => l.classList.toggle('is-active', l.dataset.navLink === found));
  };
  window.addEventListener('scroll', spy, { passive: true });
  spy();
}

export function initTicker() {
  const el = $('[data-ticker]');
  if (!el) return;
  const line = TICKER.map((t) => `<span>${t}</span>`).join('');
  // the track is duplicated so the -50% animation loops seamlessly
  el.innerHTML = line + line;
}

export function initVisit() {
  const hoursEl = $('[data-hours]');
  const faqEl = $('[data-faq]');
  const now = nowInPakistan();

  if (hoursEl) {
    const order = [1, 2, 3, 4, 5, 6, 0]; // Monday first, the way the door list reads
    hoursEl.innerHTML = order
      .map((d) => {
        const h = HOURS.find((x) => x.day === d);
        if (!h) return '';
        const closed = h.closed;
        return `<li class="${d === now.day ? 'is-today' : ''} ${closed ? 'is-closed' : ''}">
          <span>${h.label}</span>
          <em>${closed ? h.note || 'Closed' : `${prettyTime(h.open)} – ${prettyTime(h.close)}`}</em>
        </li>`;
      })
      .join('');
  }

  if (faqEl) {
    faqEl.innerHTML = FAQ.map(
      (f) => `<details class="faq-item"><summary>${f.q}</summary><p>${f.a}</p></details>`
    ).join('');
  }

  const yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

export function initOwner() {
  const section = $('[data-owner]');
  if (!section || !OWNER) return;

  const img = $('[data-owner-photo]', section);
  const frame = $('[data-owner-frame]', section);
  const bioEl = $('[data-owner-bio]', section);
  const statsEl = $('[data-owner-highlights]', section);

  if (bioEl && Array.isArray(OWNER.bio)) {
    bioEl.innerHTML = OWNER.bio.map((p) => `<p>${p}</p>`).join('');
  }
  if (statsEl && Array.isArray(OWNER.highlights)) {
    statsEl.innerHTML = OWNER.highlights
      .map((h) => `<li><span>${h.label}</span><strong>${h.value}</strong></li>`)
      .join('');
  }

  if (img && Array.isArray(OWNER.photoUrls) && OWNER.photoUrls.length) {
    let idx = 0;
    img.addEventListener('load', () => {
      frame?.classList.remove('is-fallback');
      frame?.classList.add('is-loaded');
    });
    img.addEventListener('error', () => {
      idx += 1;
      if (idx < OWNER.photoUrls.length) {
        img.src = OWNER.photoUrls[idx];
      } else {
        frame?.classList.add('is-fallback');
        img.setAttribute('aria-hidden', 'true');
      }
    });
  }
}

/* sections fade in as they arrive */
export function initReveal() {
  const targets = [
    '.section__head', '.board__grid', '.combo', '.strip', '.book__nav',
    '.owner__card', '.visit__col', '.visit__map', '.footer__inner', '.kitchen__hero', '.night',
  ];
  targets.forEach((sel, i) => {
    $$(sel).forEach((el, n) => {
      el.setAttribute('data-reveal', '');
      el.style.transitionDelay = `${Math.min(n * 55, 320)}ms`;
    });
  });
  document.dispatchEvent(new CustomEvent('wok:reveal-ready'));
}

/* ------------------------------------------------------------- polishes */

/* the mobile sheet: keep the "Book a table" pitch and the phone number
   reachable, and make sure the ticker never covers a focused control */
export function initPolishes() {
  // give every lazily-built button a sensible cursor-visible focus ring
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') document.documentElement.classList.add('is-tabbing');
  });

  // clicking any in-page jump closes the mobile sheet
  document.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"]')) {
      const nav = $('[data-nav]');
      if (nav?.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        const burger = $('[data-burger]', nav);
        burger?.setAttribute('aria-expanded', 'false');
        const sheet = $('[data-nav-sheet]', nav);
        if (sheet) sheet.hidden = true;
        document.body.classList.remove('is-locked');
      }
    }
  });

  // keep the bottom ticker from sitting on top of the mobile sheet's last row
  const sheet = document.querySelector('.nav__sheet');
  if (sheet) sheet.style.paddingBottom = 'calc(32px + 44px)';
}
