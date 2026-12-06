/* =========================================================================
   The menu book — a closed leather cover that opens as you scroll, then
   turns one paper leaf at a time. Pages lying flat are drawn with exactly
   zero 3D depth so the text stays pixel-sharp; only the leaf in motion is
   drawn in 3D.
   ========================================================================= */

import { BOOK, DISHES, COCKTAILS, BRAND } from './data/content.js';
import {
  $, $$, clamp, money, photoImg, dishImg, isPhone, prefersReducedMotion, debounce,
} from './util.js';

const dishById = new Map(DISHES.map((d) => [d.id, d]));

const dietMark = (veg) => `<span class="diet ${veg ? '' : 'diet--nonveg'}" title="${veg ? 'Vegetarian' : 'Non-vegetarian'}"></span>`;

function menuItem(dish) {
  return `
    <li class="mitem">
      ${dietMark(dish.veg)}
      <p class="mitem__name">${dish.name}<em>${dish.cn}</em></p>
      <span class="mitem__dots"></span>
      <span class="mitem__price">${money(dish.price)}</span>
      <p class="mitem__sub">${dish.desc}</p>
    </li>`;
}

/* the right-hand chapter page */
function chapterPage(ch) {
  if (ch.drinks) {
    return `
      <div class="page">
        <div class="chapter">
          <div class="chapter__top">
            <span class="chapter__cn">${ch.cn}</span>
            <div class="chapter__title-wrap">
              <p class="chapter__kicker">${ch.kicker}</p>
              <h3 class="chapter__title">${ch.title}</h3>
            </div>
            <span class="chapter__seal">${ch.cn[0]}</span>
          </div>
          <p class="chapter__sub">${ch.subtitle}</p>
          <ul class="chapter__list">
            ${COCKTAILS.map(
              (c) => `
              <li class="mitem">
                ${dietMark(!c.alcohol)}
                <p class="mitem__name">${c.name}<em>${c.cn}</em></p>
                <span class="mitem__dots"></span>
                <span class="mitem__price">${money(c.price)}</span>
                <p class="mitem__sub">${c.base}</p>
              </li>`
            ).join('')}
          </ul>
          <p class="chapter__legend">
            <span>${dietMark(true)} No alcohol</span>
            <span>${dietMark(false)} Poured with alcohol</span>
          </p>
        </div>
        <span class="page__num">${ch.page}</span>
      </div>`;
  }

  if (ch.tasting) {
    return `
      <div class="page">
        <div class="chapter">
          <div class="chapter__top">
            <span class="chapter__cn">${ch.cn}</span>
            <div class="chapter__title-wrap">
              <p class="chapter__kicker">${ch.kicker}</p>
              <h3 class="chapter__title">${ch.title}</h3>
            </div>
            <span class="chapter__seal">${ch.cn[0]}</span>
          </div>
          <p class="chapter__sub">${ch.subtitle}</p>
          <div class="tasting__price"><b>${money(ch.tasting.price)}</b><span>per guest · wine or tea pairing</span></div>
          <ol class="tasting__list">
            ${ch.tasting.items.map((it, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><span>${it}</span></li>`).join('')}
          </ol>
          <p class="chapter__legend"><span>Service and pairing included</span></p>
        </div>
        <span class="page__num">${ch.page}</span>
      </div>`;
  }

  return `
    <div class="page">
      <div class="chapter">
        <div class="chapter__top">
          <span class="chapter__cn">${ch.cn}</span>
          <div class="chapter__title-wrap">
            <p class="chapter__kicker">${ch.kicker}</p>
            <h3 class="chapter__title">${ch.title}</h3>
          </div>
          <span class="chapter__seal">${ch.cn[0]}</span>
        </div>
        <p class="chapter__sub">${ch.subtitle}</p>
        <ul class="chapter__list">
          ${(ch.dishes || []).map((id) => dishById.get(id)).filter(Boolean).map(menuItem).join('')}
        </ul>
        <p class="chapter__legend">
          <span>${dietMark(true)} Veg</span>
          <span>${dietMark(false)} Non-veg</span>
          <span>Chilli marks heat</span>
        </p>
      </div>
      <span class="page__num">${ch.page}</span>
    </div>`;
}

/* the left-hand page: photo and a short chapter intro */
function photoPage(ch, nextCh) {
  if (!ch) return '';
  return `
    <div class="page">
      ${ch.photo ? `<div class="page__photo" data-missing-label="${ch.title}"><img src="${photoImg(ch.photo)}" alt="${ch.title}" width="900" height="600" loading="lazy" decoding="async"></div>` : ''}
      <div class="page__intro">
        <h3>${ch.cn} <em>${ch.title}</em></h3>
        <p>${ch.subtitle}. ${ch.id === 'dim-sum' ? 'Everything on these pages is cooked for the wok hei — fast, hot, and to order.' : ''}</p>
      </div>
      <ul class="page__toc">
        ${BOOK.filter((b) => b.id !== 'cover').map(
          (b) => `<li><span>${b.cn}</span><em>${b.title}</em><i></i><span>${b.page}</span></li>`
        ).join('')}
      </ul>
      <span class="page__num">${nextCh ? Number(nextCh.page) - 1 : ''}</span>
    </div>`;
}

function coverPage() {
  return `
    <div class="cover">
      <span class="cover__seal">
        <svg viewBox="0 0 48 48" role="presentation">
          <path d="M23 6c-3 5 3 6 0 11s-5 5-2 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M31 8c-2 4 2 5 0 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M12 24h24l-2.4 12.6a4 4 0 0 1-3.9 3.4H18.3a4 4 0 0 1-3.9-3.4Z" fill="currentColor"/>
          <path d="M9 22h30" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
        </svg>
      </span>
      <p class="cover__title">The Wok</p>
      <p class="cover__sub">Chinese kitchen by the sea</p>
      <span class="cover__rule"></span>
      <p class="cover__foot">Menu · est. 2019 · Fort Kochi</p>
      <span class="cover__open">Scroll to open</span>
    </div>`;
}

export function initBook() {
  const section = $('[data-book]');
  const stage = $('[data-book-stage]');
  const spread = $('[data-book-spread]');
  const leavesWrap = $('[data-book-leaves]');
  const chipsEl = $('[data-book-chips]');
  if (!section || !stage) return;

  const chapters = BOOK.filter((c) => c.id !== 'cover');
  const chapterOffset = {}; // chip id -> leaf index (0 = cover)

  /* ---- build the stack ---------------------------------------------- */
  // leaf 0: cover (front = cover art, back = contents/welcome)
  // leaf i: chapter i-1
  const leafData = [];
  leafData.push({
    front: coverPage(),
    back: photoPage(
      { ...chapters[0], photo: chapters[0].photo, subtitle: 'Welcome to The Wok' },
      chapters[0]
    ).replace('class="page"', 'class="page" data-cover-back="1"'),
    chapter: 'cover',
  });

  chapters.forEach((ch, i) => {
    const next = chapters[i + 1];
    leafData.push({
      front: chapterPage(ch),
      back: next ? photoPage(next, next) : photoPage(ch, ch),
      chapter: ch.id,
    });
  });

  // the last leaf's back closes on the photographic end paper
  leafData[leafData.length - 1].back = `
    <div class="page">
      <div class="page__photo page__photo--tall" data-missing-label="The Wok"><img src="${photoImg('dining-room')}" alt="The dining room" width="900" height="600" loading="lazy"></div>
      <div class="page__intro">
        <h3>Thank <em>you</em></h3>
        <p>That is the whole menu. The kitchen changes four plates a week with the market — ask your server what is new.</p>
      </div>
      <span class="page__num">14</span>
    </div>`;

  leavesWrap.innerHTML = leafData
    .map(
      (l, i) => `
      <div class="leaf" data-leaf="${i}" style="--i:${i}">
        <div class="leaf__face leaf__face--front">
          ${l.front}
          <div class="leaf__shade" aria-hidden="true"></div>
        </div>
        <div class="leaf__face leaf__face--back">
          ${l.back}
          <div class="leaf__shade" aria-hidden="true"></div>
        </div>
      </div>`
    )
    .join('');

  // a static right page shows through underneath the stack
  const rightPage = document.createElement('div');
  rightPage.className = 'book__page book__page--right';
  rightPage.setAttribute('aria-hidden', 'true');
  spread.prepend(rightPage);

  const leaves = $$('.leaf', leavesWrap);

  /* ---- chapter chips ------------------------------------------------- */
  BOOK.forEach((ch) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.chip = ch.id;
    b.textContent = ch.label;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', 'false');
    b.addEventListener('click', () => jumpTo(ch.id));
    chipsEl.append(b);
  });
  const chips = $$('.chip', chipsEl);
  chapters.forEach((c, i) => { chapterOffset[c.id] = i + 1; });

  function setChip(id) {
    chips.forEach((c) => {
      const on = c.dataset.chip === id;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-selected', String(on));
    });
  }

  /* ---- geometry ------------------------------------------------------ */
  let sectionTop = 0;
  let travel = 1;
  const total = leaves.length;
  let progress = 0;
  let targetProgress = 0;
  let raf = null;
  let active = false;
  let currentChapter = 'cover';
  let phone = isPhone();

  function measure() {
    phone = isPhone();
    const r = section.getBoundingClientRect();
    sectionTop = r.top + window.scrollY;
    const stageH = stage.offsetHeight;
    travel = Math.max(1, stageH - window.innerHeight * 0.18);
    // the section must be tall enough to give every leaf its turn
    const needed = window.innerHeight * 0.55 * total + window.innerHeight * 0.6;
    if (!isPhone()) section.style.minHeight = `${needed}px`;
    else section.style.minHeight = '';
    const r2 = section.getBoundingClientRect();
    sectionTop = r2.top + window.scrollY;
    travel = Math.max(1, section.offsetHeight - window.innerHeight);
  }

  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

  function paint() {
    const p = progress; // 0..total
    const turnedCount = leaves.filter((l) => l.classList.contains('is-turned')).length;

    leaves.forEach((leaf, i) => {
      // each leaf owns a window of the scroll: [i, i+1]
      const raw = (p - i - 0.06) / 0.88;
      const t = clamp(raw, 0, 1);

      const shade = leaf.querySelector('.leaf__shade');
      if (t <= 0.001) {
        leaf.classList.add('is-flat');
        leaf.classList.remove('is-turned');
        leaf.style.transform = '';
        leaf.style.zIndex = String(total - i + 1);
        leaf.style.opacity = '1';
        leaf.style.pointerEvents = 'auto';
        if (shade) shade.style.opacity = '0';
        return;
      }
      leaf.classList.remove('is-flat');
      if (t >= 0.999) {
        leaf.classList.add('is-turned');
        leaf.style.transform = '';
        leaf.style.zIndex = String(i + 1);
        leaf.style.pointerEvents = 'none';
        if (shade) shade.style.opacity = '0';
        return;
      }

      // in motion: real 3D depth
      leaf.classList.remove('is-turned');
      const lift = Math.sin(Math.PI * t);
      const bend = Math.sin(Math.PI * t) * 3.2;
      leaf.style.zIndex = String(total + 4);
      leaf.style.transform = phone
        ? 'rotateY(180deg)'
        : `translateZ(${(lift * 26).toFixed(1)}px) rotateY(${(-180 * easeInOut(t)).toFixed(2)}deg) rotateX(${(bend * 0.25).toFixed(2)}deg)`;
      if (shade) shade.style.opacity = String(clamp(lift * 0.55, 0, 0.5));
    });

    // only the top page of each pile is drawn: that keeps flat text sharp
    leaves.forEach((leaf, i) => {
      const isTopOfRight = i === turnedCount;
      const isTopOfLeft = i === turnedCount - 1;
      leaf.style.visibility = isTopOfRight || isTopOfLeft ? 'visible' : 'hidden';
    });

    // laptop: the closed cover sits on the left half, the open spread centres
    if (!phone) {
      const open = clamp(p, 0, 1);
      const shift = (1 - open) * (spread.offsetWidth / 4);
      spread.style.transform = `translateX(${-shift.toFixed(1)}px)`;
    }

    const chapter = p < 0.55 ? 'cover' : chapters[Math.min(chapters.length - 1, Math.round(p) - 1)]?.id || 'cover';
    if (chapter !== currentChapter) {
      currentChapter = chapter;
      setChip(chapter);
    }
  }

  function frame() {
    raf = null;
    if (!active) return;
    const diff = targetProgress - progress;
    if (Math.abs(diff) < 0.0008) {
      progress = targetProgress;
      paint();
      return;
    }
    progress += diff * 0.16;
    paint();
    raf = requestAnimationFrame(frame);
  }

  function onScroll() {
    const y = window.scrollY - sectionTop;
    targetProgress = clamp(y / travel, 0, 1) * total;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function jumpTo(id) {
    if (id === 'cover') {
      window.scrollTo({ top: sectionTop - 60, behavior: 'smooth' });
      return;
    }
    const leafIndex = chapterOffset[id] ?? 0;
    // the scroll position at which that leaf is fully open
    const p = leafIndex - 0.02;
    const y = sectionTop + (p / total) * travel - 40;
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  $('[data-book-prev]')?.addEventListener('click', () => {
    const i = Math.round(progress);
    jumpTo(BOOK[Math.max(0, i - 1)]?.id || 'cover');
  });
  $('[data-book-next]')?.addEventListener('click', () => {
    const i = Math.round(progress);
    jumpTo(BOOK[Math.min(BOOK.length - 1, i + 1)]?.id || 'tasting');
  });

  // keyboard: left / right turn a page while the book is on screen
  window.addEventListener('keydown', (e) => {
    if (!active) return;
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); $('[data-book-next]')?.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); $('[data-book-prev]')?.click(); }
  });

  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      active = en.isIntersecting;
      if (active) onScroll();
    }),
    { rootMargin: '20% 0px 20% 0px' }
  );
  io.observe(section);

  measure();
  paint();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', debounce(() => { measure(); onScroll(); }, 220));
  window.addEventListener('load', () => { measure(); onScroll(); });

  // phones: once the book has been read, pull the next section up so there
  // is no empty space under it
  if (isPhone()) {
    const io2 = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) section.classList.add('is-read');
      }),
      { threshold: 0.6 }
    );
    io2.observe($('[data-book-spread]'));
  }

  return { jumpTo };
}
