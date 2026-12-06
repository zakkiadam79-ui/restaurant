/* =========================================================================
   Set your own table — tap a dish, it drops onto the next free spot on the
   round table, a sticky ticket adds it up, and the order carries into the
   booking form as a pre-order.
   ========================================================================= */

import { DISHES, TABS } from './data/content.js';
import { addDish, removeDish, subscribe, state, orderCount, clearOrder } from './store.js';
import { $, money, moneyHTML, dishImg, smoothScrollTo, toast, clamp } from './util.js';

/* twelve places around the table, inset from the rim */
const SPOTS = (() => {
  const out = [];
  const count = 12;
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    out.push({ a: angle, l: 50 + Math.cos(angle) * 31, t: 50 + Math.sin(angle) * 31 });
  }
  return out;
})();

const dishById = new Map(DISHES.map((d) => [d.id, d]));

export function initBoard() {
  const section = $('[data-table-section]');
  if (!section) return;

  const tabsEl = $('[data-board-tabs]', section);
  const listEl = $('[data-board-list]', section);
  const slotsEl = $('[data-order-slots]', section);
  const emptyEl = $('[data-order-empty]', section);
  const ticketLines = $('[data-ticket-lines]', section);
  const ticketTotal = $('[data-ticket-total]', section);
  const ticketCount = $('[data-ticket-count]', section);
  const ticketEmpty = $('[data-ticket-empty]', section);

  let activeTab = TABS[0].id;

  /* ---- tabs ----------------------------------------------------------- */
  TABS.forEach((tab) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = tab.label;
    b.setAttribute('role', 'tab');
    b.dataset.tab = tab.id;
    b.addEventListener('click', () => {
      activeTab = tab.id;
      renderTabs();
      renderList();
    });
    tabsEl.append(b);
  });

  function renderTabs() {
    [...tabsEl.children].forEach((b) => {
      const on = b.dataset.tab === activeTab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
  }

  /* ---- dish rows ------------------------------------------------------ */
  function renderList() {
    const items = DISHES.filter((d) => d.tab === activeTab);
    listEl.innerHTML = '';
    items.forEach((dish, i) => {
      const li = document.createElement('li');
      li.className = 'dish-row';
      li.style.animationDelay = `${Math.min(i * 40, 240)}ms`;

      const qty = state.order[dish.id] || 0;

      li.innerHTML = `
        <div class="dish-row__thumb" data-missing-label="">
          <img src="${dishImg(dish.image, true)}" alt="" width="54" height="54" loading="lazy" decoding="async">
        </div>
        <div class="dish-row__body">
          <p class="dish-row__name">${dish.name}<span class="diet ${dish.veg ? '' : 'diet--nonveg'}" title="${dish.veg ? 'Vegetarian' : 'Non-vegetarian'}"></span></p>
          <p class="dish-row__desc">${dish.desc}</p>
        </div>
        <span class="dish-row__price">${money(dish.price)}${qty ? ` <small style="font-size:9px;letter-spacing:.08em;color:var(--muted)">×${qty}</small>` : ''}</span>
        <button class="dish-row__add" type="button" aria-label="Add ${dish.name} to your table">+</button>
      `;

      li.querySelector('.dish-row__add').addEventListener('click', (e) => {
        addDish(dish.id, 1);
        e.currentTarget.animate(
          [{ transform: 'rotate(90deg) scale(.8)' }, { transform: 'rotate(0) scale(1)' }],
          { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' }
        );
      });

      listEl.append(li);
    });
  }

  /* ---- the table itself ----------------------------------------------- */
  let slotState = []; // [{ dishId, el }]

  function spotFor(dishId) {
    const used = new Set(slotState.map((s) => s.dishId));
    // first empty spot, walking out from the front of the table
    for (let i = 0; i < SPOTS.length; i += 1) {
      const idx = (i + 9) % SPOTS.length; // start near the bottom (front of table)
      if (!used.has(idx)) return idx;
    }
    return null;
  }

  function paintTable() {
    const wanted = [];
    Object.entries(state.order).forEach(([id, qty]) => {
      for (let n = 0; n < qty; n += 1) wanted.push(id);
    });

    // keep existing slots where we can, so plates do not jump around
    const next = [];
    const usedSpots = new Set();
    // 1. dishes that are still in the order keep their spot
    slotState.forEach((s) => {
      if (wanted.includes(s.dishId) && !usedSpots.has(s.spot)) {
        next.push({ ...s, count: 0 });
        usedSpots.add(s.spot);
      }
    });
    // 2. new plates fill free spots
    wanted.forEach((id) => {
      const already = next.find((s) => s.dishId === id);
      if (already) { already.count += 1; return; }
      const free = SPOTS.map((_, i) => i).find((i) => !usedSpots.has(i));
      if (free == null) return;
      usedSpots.add(free);
      next.push({ dishId: id, spot: free, count: 1, isNew: true });
    });

    slotState = next;
    slotsEl.innerHTML = '';

    slotState.forEach((s) => {
      const dish = dishById.get(s.dishId);
      if (!dish) return;
      const spot = SPOTS[s.spot];
      const el = document.createElement('div');
      el.className = 'slot';
      el.style.left = `${spot.l}%`;
      el.style.top = `${spot.t}%`;
      el.innerHTML = `
        <img class="slot__img" src="${dishImg(dish.image, true)}" alt="${dish.name} on your table" width="120" height="120" loading="lazy" decoding="async">
        ${s.count > 1 ? `<span class="slot__badge">×${s.count}</span>` : ''}
      `;
      slotsEl.append(el);
    });

    // rotate a little so plates do not all sit at the same angle
    slotsEl.querySelectorAll('.slot__img').forEach((img, i) => {
      img.animate(
        [{ transform: `rotate(${(i % 2 ? 1 : -1) * 3}deg)` }],
        { duration: 1, fill: 'forwards' }
      );
    });

    emptyEl.hidden = slotState.length > 0;
  }

  /* ---- the ticket ----------------------------------------------------- */
  function paintTicket() {
    const entries = Object.entries(state.order).filter(([id]) => dishById.has(id));
    const count = orderCount();
    let total = 0;

    ticketLines.innerHTML = '';
    entries.forEach(([id, qty]) => {
      const dish = dishById.get(id);
      total += dish.price * qty;
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="ticket__line-name"><b>${qty} ×</b> <span>${dish.name}</span></span>
        <span class="ticket__line-right">
          <strong>${money(dish.price * qty)}</strong>
          <button type="button" class="ticket__minus" aria-label="Remove one ${dish.name}">−</button>
        </span>`;
      li.querySelector('.ticket__minus').addEventListener('click', () => removeDish(dish.id));
      ticketLines.append(li);
    });

    ticketCount.textContent = `${count} item${count === 1 ? '' : 's'}`;
    ticketTotal.innerHTML = moneyHTML(total);
    ticketEmpty.hidden = entries.length > 0;
    $('[data-ticket-order]', section).dataset.total = String(total);
    return total;
  }

  function renderAll() {
    paintTable();
    paintTicket();
    // keep the small ×n markers in the list in step
    if (document.activeElement?.classList.contains('dish-row__add') === false) renderList();
  }

  subscribe(renderAll);

  $('[data-ticket-clear]', section)?.addEventListener('click', () => {
    if (!orderCount()) return;
    clearOrder();
    toast('Table cleared.');
  });

  $('[data-ticket-order]', section)?.addEventListener('click', (e) => {
    if (!orderCount()) {
      e.preventDefault();
      toast('Add a dish first — start with the xiao long bao.');
      smoothScrollTo('#table', 80);
      return;
    }
    const total = paintTicket();
    toast(`Pre-order kept · ${money(total)} — pick your day below.`);
  });

  renderTabs();
  renderList();
  renderAll();
}
