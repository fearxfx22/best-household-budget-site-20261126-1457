// App entry: hash router, event delegation, and state persistence.
// Views render markup; this file owns every interaction.

import { loadState, saveState, resetState, formatMoney } from './state.js';
import { CATEGORIES } from './data.js';
import { renderDashboard, renderBudget, renderExpenses, renderGoals, renderOverview } from './views.js';

const state = loadState();
const filters = { category: 'all', month: 'all', editing: null };
const viewEl = document.getElementById('view');

const ROUTES = {
  '': renderDashboard,
  budget: renderBudget,
  expenses: (s) => renderExpenses(s, filters),
  goals: renderGoals,
  overview: renderOverview,
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return Object.prototype.hasOwnProperty.call(ROUTES, hash) ? hash : '';
}

function render() {
  const route = currentRoute();
  viewEl.innerHTML = ROUTES[route](state);
  document.querySelectorAll('.nav a').forEach((a) => {
    const target = a.getAttribute('href').replace(/^#\/?/, '');
    a.classList.toggle('active', target === route);
    if (target === route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

function readEditRow(row) {
  const get = (field) => row.querySelector(`[data-edit-field="${field}"]`);
  return {
    date: get('date').value,
    category: get('category').value,
    description: get('description').value.trim(),
    amount: parseFloat(get('amount').value),
  };
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const id = el.dataset.id;

  if (action === 'edit-expense') {
    filters.editing = id;
    render();
  } else if (action === 'cancel-edit') {
    filters.editing = null;
    render();
  } else if (action === 'save-edit') {
    const row = el.closest('tr');
    const values = readEditRow(row);
    const expense = state.expenses.find((e) => e.id === id);
    const msg = document.getElementById('expense-msg');
    if (!expense || !values.date || !values.description || !(values.amount > 0)) {
      if (msg) msg.textContent = 'Please fill in a date, description and an amount above $0.';
      return;
    }
    Object.assign(expense, values);
    filters.editing = null;
    rerender();
  } else if (action === 'delete-expense') {
    const index = state.expenses.findIndex((e) => e.id === id);
    if (index >= 0) state.expenses.splice(index, 1);
    filters.editing = null;
    rerender();
  } else if (action === 'reset-plan') {
    state.categories.forEach((c) => {
      const seed = CATEGORIES.find((s) => s.id === c.id);
      if (seed) c.planned = seed.planned;
    });
    rerender();
  } else if (action === 'clear-filters') {
    filters.category = 'all';
    filters.month = 'all';
    filters.editing = null;
    render();
  } else if (action === 'reset-all') {
    const fresh = resetState();
    state.incomeSources = fresh.incomeSources;
    state.categories = fresh.categories;
    state.expenses = fresh.expenses;
    state.goals = fresh.goals;
    state.history = fresh.history;
    state.income = fresh.income;
    filters.category = 'all';
    filters.month = 'all';
    filters.editing = null;
    rerender();
  }
});

document.addEventListener('change', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'edit-plan') {
    const cat = state.categories.find((c) => c.id === el.dataset.id);
    const value = parseFloat(el.value);
    if (cat && value >= 0 && Number.isFinite(value)) {
      cat.planned = Math.round(value);
      rerender();
    }
  } else if (action === 'edit-income') {
    const source = state.incomeSources[Number(el.dataset.id)];
    const value = parseFloat(el.value);
    if (source && value >= 0 && Number.isFinite(value)) {
      source.amount = Math.round(value);
      rerender();
    }
  } else if (action === 'filter-category') {
    filters.category = el.value;
    filters.editing = null;
    render();
  } else if (action === 'filter-month') {
    filters.month = el.value;
    filters.editing = null;
    render();
  }
});

document.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;

  if (form.id === 'expense-form') {
    const date = document.getElementById('f-date').value;
    const category = document.getElementById('f-category').value;
    const description = document.getElementById('f-description').value.trim();
    const amount = parseFloat(document.getElementById('f-amount').value);
    const msg = document.getElementById('expense-msg');
    if (!date || !description || !(amount > 0)) {
      msg.textContent = 'Please fill in a date, a description and an amount above $0.';
      return;
    }
    const n = state.expenses.length + 1;
    let newId = `e${String(n).padStart(2, '0')}`;
    while (state.expenses.some((e) => e.id === newId)) newId += 'x';
    state.expenses.unshift({ id: newId, date, category, description, amount: Math.round(amount * 100) / 100 });
    msg.textContent = `Added ${description} — ${formatMoney(amount)}.`;
    document.getElementById('f-description').value = '';
    document.getElementById('f-amount').value = '';
    rerender();
    const after = document.getElementById('expense-msg');
    if (after) after.textContent = msg.textContent;
  } else if (form.classList.contains('contribute')) {
    const goal = state.goals.find((g) => g.id === form.dataset.goal);
    const input = form.querySelector('input');
    const amount = parseFloat(input.value);
    if (!goal || !(amount > 0)) return;
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    if (goal.saved > goal.target) goal.saved = goal.target;
    rerender();
  }
});

window.addEventListener('hashchange', render);
render();
