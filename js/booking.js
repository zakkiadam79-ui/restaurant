/* =========================================================================
   Booking — day chips (closed days disabled), times for the chosen day,
   guests, seat zone, and a live ticket that fills in as you choose.
   Submit validates, stamps "Requested" on the ticket, and offers an
   .ics calendar file. The pre-order from the table builder rides along.
   ========================================================================= */

import {
  BRAND, BOOKING, BOOKING_COPY, ZONES, DISHES,
} from './data/content.js';
import { state, setBooking, orderCount, subscribe } from './store.js';
import {
  $, $$, money, bookingDays, slotsFor, prettyTime, photoImg, dishImg,
  toast, clamp,
} from './util.js';

const dishById = new Map(DISHES.map((d) => [d.id, d]));

export function initBooking() {
  const section = $('[data-booking]');
  if (!section) return;

  const form = $('[data-booking-form]', section);
  const daysEl = $('[data-days]', section);
  const timesEl = $('[data-times]', section);
  const guestsOut = $('[data-guests-out]', section);
  const zonesEl = $('[data-booking-zones]', section);
  const photoEl = $('[data-booking-photo]', section);
  const errorEl = $('[data-booking-error]', section);
  const doneEl = $('[data-booking-done]', section);

  const days = bookingDays(14);
  let selectedDay = days.find((d) => !d.closed) || days[0];
  let selectedTime = null;

  /* ---- day chips ----------------------------------------------------- */
  daysEl.innerHTML = days
    .map(
      (d) => `
      <button class="daychip${d.isToday ? ' is-today' : ''}" type="button" role="radio"
        data-iso="${d.iso}" ${d.closed ? 'disabled aria-disabled="true"' : ''}
        aria-checked="false" title="${d.closed ? 'Closed on this day' : d.long}">
        <small>${d.isToday ? 'Today' : d.weekday}</small>
        <b>${d.dayNum}</b>
        <em>${d.month}</em>
      </button>`
    )
    .join('');

  /* ---- zones --------------------------------------------------------- */
  zonesEl.innerHTML = ZONES.map(
    (z) => `
    <button class="zone-chip" type="button" data-zone="${z.id}" aria-pressed="false" title="${z.note}">
      <img src="${photoImg(z.photo)}" alt="" width="200" height="210" loading="lazy" decoding="async">
      <span>${z.name}</span>
    </button>`
  ).join('');

  /* ---- times --------------------------------------------------------- */
  function renderTimes() {
    const slots = slotsFor(selectedDay);
    timesEl.innerHTML = slots.length
      ? slots
          .map(
            (t) => `<button class="timechip" type="button" role="radio" data-time="${t}" aria-checked="false">${prettyTime(t)}</button>`
          )
          .join('')
      : '<p style="font-size:11.5px;color:var(--muted)">Fully booked for online requests today — call us on +91 484 221 0088.</p>';
    if (!slots.includes(selectedTime)) selectedTime = slots[0] || null;
    paintTimes();
  }

  function paintTimes() {
    $$('.timechip', timesEl).forEach((b) => {
      const on = b.dataset.time === selectedTime;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    });
  }

  function paintDays() {
    $$('.daychip', daysEl).forEach((b) => {
      const on = b.dataset.iso === selectedDay.iso;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-checked', String(on));
    });
  }

  function paintZones() {
    $$('.zone-chip', zonesEl).forEach((b) => {
      const on = b.dataset.zone === state.booking.zone;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  /* ---- the live ticket ----------------------------------------------- */
  function paintSummary() {
    $('[data-sum-day]', section).textContent = selectedDay ? `${selectedDay.weekday} ${selectedDay.dayNum} ${selectedDay.month}` : '—';
    $('[data-sum-time]', section).textContent = selectedTime ? prettyTime(selectedTime) : '—';
    $('[data-sum-guests]', section).textContent = `${state.booking.guests} ${state.booking.guests === 1 ? 'guest' : 'guests'}`;
    const zone = ZONES.find((z) => z.id === state.booking.zone);
    $('[data-sum-zone]', section).textContent = zone ? zone.name : 'Any seat';

    const pre = $('[data-sum-pre]', section);
    const entries = Object.entries(state.order).filter(([id]) => dishById.has(id));
    if (entries.length) {
      const total = entries.reduce((sum, [id, qty]) => sum + dishById.get(id).price * qty, 0);
      pre.hidden = false;
      $('[data-sum-pre-total]', section).textContent = money(total);
      $('[data-sum-pre-items]', section).textContent = entries
        .map(([id, qty]) => `${qty} × ${dishById.get(id).name}`)
        .join(' · ');
    } else {
      pre.hidden = true;
    }

    guestsOut.textContent = String(state.booking.guests);
    $('[data-booking-ref]', section).textContent =
      `#WOK—${String(selectedDay.dayNum).padStart(2, '0')}${String(selectedDay.date.getMonth() + 1).padStart(2, '0')}`;
  }

  /* ---- events -------------------------------------------------------- */
  daysEl.addEventListener('click', (e) => {
    const b = e.target.closest('.daychip');
    if (!b || b.disabled) return;
    selectedDay = days.find((d) => d.iso === b.dataset.iso);
    renderTimes();
    paintDays();
    paintSummary();
  });

  timesEl.addEventListener('click', (e) => {
    const b = e.target.closest('.timechip');
    if (!b) return;
    selectedTime = b.dataset.time;
    paintTimes();
    paintSummary();
  });

  $('[data-guests-minus]', section).addEventListener('click', () => {
    setBooking({ guests: clamp(state.booking.guests - 1, 1, BOOKING.maxGuests) });
  });
  $('[data-guests-plus]', section).addEventListener('click', () => {
    setBooking({ guests: clamp(state.booking.guests + 1, 1, BOOKING.maxGuests) });
  });

  zonesEl.addEventListener('click', (e) => {
    const b = e.target.closest('.zone-chip');
    if (!b) return;
    const id = b.dataset.zone;
    setBooking({ zone: state.booking.zone === id ? null : id });
    paintZones();
    paintSummary();
    const z = ZONES.find((x) => x.id === id);
    if (z && photoEl) {
      photoEl.classList.add('is-swapping');
      const img = new Image();
      img.onload = () => {
        photoEl.src = img.src;
        photoEl.alt = z.name;
        photoEl.classList.remove('is-swapping');
      };
      img.src = photoImg(z.photo);
    }
  });

  // a seat chosen in the 3D venue picker
  document.addEventListener('wok:venue-seat', (e) => {
    const id = e.detail?.zone;
    if (!id) return;
    setBooking({ zone: id });
    paintZones();
    paintSummary();
    const z = ZONES.find((x) => x.id === id);
    if (z) toast(`Seat set to ${z.name}.`);
  });

  // form fields follow the store
  ['name', 'phone', 'notes'].forEach((field) => {
    const input = form.elements[field];
    if (!input) return;
    input.addEventListener('input', () => setBooking({ [field]: input.value }));
  });

  /* ---- submit -------------------------------------------------------- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorEl.hidden = true;
    errorEl.classList.remove('is-on');

    const nameInput = form.elements.name;
    const phoneInput = form.elements.phone;
    const fieldWrap = (el) => el.closest('.field');
    $$('.field', form).forEach((f) => f.classList.remove('has-error'));

    const problems = [];
    if (!selectedDay || selectedDay.closed) problems.push('pick a day we are open');
    if (!selectedTime) problems.push('pick a time');
    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      problems.push('your name');
      fieldWrap(nameInput).classList.add('has-error');
    }
    const digits = phoneInput.value.replace(/[^\d]/g, '');
    if (digits.length < 8) {
      problems.push('a phone number we can call');
      fieldWrap(phoneInput).classList.add('has-error');
    }

    if (problems.length) {
      errorEl.hidden = false;
      errorEl.classList.add('is-on');
      errorEl.textContent = `Please add ${problems.join(', ')}.`;
      if (fieldWrap(nameInput).classList.contains('has-error')) nameInput.focus();
      else if (fieldWrap(phoneInput).classList.contains('has-error')) phoneInput.focus();
      return;
    }

    const payload = {
      ref: $('[data-booking-ref]', section).textContent,
      date: selectedDay.iso,
      dateLong: selectedDay.long,
      time: selectedTime,
      guests: state.booking.guests,
      zone: state.booking.zone || 'any',
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      notes: form.elements.notes?.value.trim() || '',
      preorder: Object.entries(state.order).filter(([id]) => dishById.has(id)),
      createdAt: new Date().toISOString(),
    };

    // keep it locally: there is no server in this static build
    try {
      const all = JSON.parse(localStorage.getItem('wok.bookings.v1') || '[]');
      all.push(payload);
      localStorage.setItem('wok.bookings.v1', JSON.stringify(all));
      localStorage.setItem('wok.lastBooking.v1', JSON.stringify(payload));
    } catch {
      /* ignore storage failures */
    }

    const zoneName = ZONES.find((z) => z.id === payload.zone)?.name || 'Any seat';
    $('[data-booking-done-copy]', section).textContent =
      `${selectedDay.long} at ${prettyTime(selectedTime)} for ${payload.guests} — ${zoneName}. We will call ${payload.phone} to confirm.`;

    doneEl.hidden = false;
    doneEl.querySelector('.booking__stamp').style.animation = 'none';
    void doneEl.offsetWidth;
    doneEl.querySelector('.booking__stamp').style.animation = '';
    toast(BOOKING_COPY.success, 3600);
    doneEl.setAttribute('tabindex', '-1');
    doneEl.focus({ preventScroll: true });

    // remember for the calendar button
    section.dataset.lastBooking = JSON.stringify(payload);
  });

  /* ---- .ics ---------------------------------------------------------- */
  function buildICS(payload) {
    const [hh, mm] = payload.time.split(':').map(Number);
    const start = new Date(`${payload.date}T00:00:00`);
    start.setHours(hh, mm, 0, 0);
    const end = new Date(start.getTime() + 120 * 60_000);
    const fmt = (d) =>
      `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
    const zones = 'VTIMEZONE';
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//The Wok//Booking//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${Date.now()}@thewok.example`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART;TZID=Asia/Karachi:${fmt(start)}`,
      `DTEND;TZID=Asia/Karachi:${fmt(end)}`,
      `SUMMARY:Table at The Wok — ${payload.guests} guests`,
      `DESCRIPTION:${payload.ref} · ${payload.zone} · request pending confirmation`,
      `LOCATION:${BRAND.address} (${BRAND.coordsDecimal})`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
  }

  $('[data-booking-ics]', section)?.addEventListener('click', () => {
    let payload;
    try {
      payload = JSON.parse(section.dataset.lastBooking || localStorage.getItem('wok.lastBooking.v1') || 'null');
    } catch { payload = null; }
    if (!payload) {
      toast('Request a table first, then add it to your calendar.');
      return;
    }
    const blob = new Blob([buildICS(payload)], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'the-wok-table.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Calendar file downloaded.');
  });

  $('[data-booking-again]', section)?.addEventListener('click', () => {
    doneEl.hidden = true;
    form.elements.name.value = state.booking.name || '';
    form.elements.phone.value = state.booking.phone || '';
    form.elements.notes.value = state.booking.notes || '';
  });

  /* ---- first paint --------------------------------------------------- */
  subscribe(() => {
    paintSummary();
  });

  paintDays();
  renderTimes();
  paintZones();
  paintSummary();

  return { selectedDay, form };
}

/* The booking view needs a human time helper for the summary line. */
export function hhmmToPretty(t) {
  return prettyTime(t);
}
