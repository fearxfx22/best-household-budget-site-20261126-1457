// Household budget state: load, save, and the totals every view needs.
// Storage is best-effort: if localStorage is blocked the site still works
// fully in memory for the session.

import { seedState } from './data.js';

const STORAGE_KEY = 'alvarez-budget-v1';

function loadStored() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.expenses) || !Array.isArray(parsed.categories)) return null;
    return parsed;
  } catch (err) {
    return null;
  }
}

export function loadState() {
  return loadStored() ?? seedState();
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Storage unavailable (private mode, hosting policy) — keep going in memory.
  }
}

export function resetState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // ignore
  }
  return seedState();
}

export function totalIncome(state) {
  return state.incomeSources.reduce((sum, s) => sum + Number(s.amount || 0), 0);
}

export function totalSpent(state, monthPrefix) {
  return state.expenses
    .filter((e) => !monthPrefix || e.date.startsWith(monthPrefix))
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
}

export function categorySpent(state, categoryId, monthPrefix) {
  return state.expenses
    .filter((e) => e.category === categoryId && (!monthPrefix || e.date.startsWith(monthPrefix)))
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);
}

export function plannedTotal(state) {
  return state.categories.reduce((sum, c) => sum + Number(c.planned || 0), 0);
}

export function monthLabel(dateStr) {
  const [y, m] = dateStr.split('-');
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[Number(m) - 1]} ${y}`;
}

export function formatMoney(n) {
  return '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatMoney0(n) {
  return '$' + Math.round(Number(n || 0)).toLocaleString('en-US');
}

export function nextId(prefix, items) {
  let n = items.length + 1;
  let id = prefix + String(n).padStart(2, '0');
  while (items.some((item) => item.id === id)) {
    n += 1;
    id = prefix + String(n).padStart(2, '0');
  }
  return id;
}
