/* =========================================================================
   Store — the shared state: the pre-order table and the booking.
   Both are persisted so a refresh does not lose the order.
   ========================================================================= */

const ORDER_KEY = 'wok.order.v1';

const listeners = new Set();

export const state = {
  order: loadOrder(), // { [dishId]: qty }
  booking: {
    day: null,
    time: null,
    guests: 2,
    zone: null,
    name: '',
    phone: '',
    notes: '',
  },
};

function loadOrder() {
  try {
    const raw = JSON.parse(localStorage.getItem(ORDER_KEY) || '{}');
    const clean = {};
    Object.entries(raw).forEach(([k, v]) => {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0) clean[k] = Math.min(20, Math.round(n));
    });
    return clean;
  } catch {
    return {};
  }
}

function persist() {
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(state.order));
  } catch {
    /* storage may be blocked — the order still works for this visit */
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  listeners.forEach((fn) => fn(state));
}

/* ---- order ------------------------------------------------------------ */
export function addDish(id, by = 1) {
  const next = (state.order[id] || 0) + by;
  if (next <= 0) delete state.order[id];
  else state.order[id] = Math.min(20, next);
  persist();
  emit();
}

export function removeDish(id) {
  delete state.order[id];
  persist();
  emit();
}

export function setQty(id, qty) {
  const n = Math.max(0, Math.min(20, Math.round(qty)));
  if (!n) delete state.order[id];
  else state.order[id] = n;
  persist();
  emit();
}

export function clearOrder() {
  state.order = {};
  persist();
  emit();
}

export function orderCount() {
  return Object.values(state.order).reduce((a, b) => a + b, 0);
}

/* ---- booking ---------------------------------------------------------- */
export function setBooking(patch) {
  Object.assign(state.booking, patch);
  emit();
}
