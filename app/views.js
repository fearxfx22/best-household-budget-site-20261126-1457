// Page renderers: each takes the state and returns an HTML string for #view.
// All buttons and forms are wired by main.js through event delegation.

import { donutChart, barsChart } from './charts.js';
import { totalIncome, totalSpent, categorySpent, plannedTotal, formatMoney, formatMoney0, monthLabel } from './state.js';

export function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const NOV = '2026-11';

function categoryById(state, id) {
  return state.categories.find((c) => c.id === id) || { label: id, color: '#7a7f85' };
}

function progressBar(pct, color) {
  const clamped = Math.max(0, Math.min(100, pct));
  return `<div class="bar" role="progressbar" aria-valuenow="${Math.round(clamped)}" aria-valuemin="0" aria-valuemax="100">
    <div class="bar-fill" style="width:${clamped}%;background:${color || '#2f6f6a'}"></div>
  </div>`;
}

function statCard(label, value, sub, tone) {
  return `<div class="stat ${tone || ''}"><p class="stat-label">${label}</p>
    <p class="stat-value">${value}</p><p class="stat-sub">${sub}</p></div>`;
}

export function renderDashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state, NOV);
  const left = income - spent;
  const rate = income > 0 ? Math.max(0, ((income - spent) / income) * 100) : 0;
  const slices = state.categories
    .map((c) => ({ label: c.label, value: categorySpent(state, c.id, NOV), color: c.color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const recent = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const over = state.categories
    .map((c) => ({ ...c, spent: categorySpent(state, c.id, NOV) }))
    .filter((c) => c.spent > c.planned)
    .sort((a, b) => b.spent - b.planned);
  const health = over.length === 0
    ? '<p class="ok-note">Every category is within its November plan. Nice work.</p>'
    : `<ul class="alert-list">${over.map((c) => `<li><strong>${escapeHtml(c.label)}</strong> is ${formatMoney(c.spent - c.planned)} over plan (${formatMoney(c.spent)} of ${formatMoney(c.planned)}).</li>`).join('')}</ul>`;

  return `<section class="hero">
      <div>
        <p class="eyebrow">November 2026 · ${escapeHtml('Marta & Diego Alvarez')}</p>
        <h1>Your household, on budget.</h1>
        <p class="lede">One page for the whole month: what came in, what went out, and what is left for the goals that matter.</p>
      </div>
      <div class="hero-cta">
        <a class="btn primary" href="#/expenses">Add an expense</a>
        <a class="btn" href="#/budget">Review the plan</a>
      </div>
    </section>
    <section class="stats" aria-label="November snapshot">
      ${statCard('Monthly income', formatMoney0(income), '2 paycheques, after tax')}
      ${statCard('Spent in November', formatMoney0(spent), `${state.expenses.filter((e) => e.date.startsWith(NOV)).length} expenses logged`, spent > income ? 'bad' : '')}
      ${statCard('Left to save & spend', formatMoney0(left), left >= 0 ? 'on track for the month' : 'over income — see budget', left >= 0 ? 'good' : 'bad')}
      ${statCard('Savings rate', rate.toFixed(1) + '%', 'of income kept this month', rate >= 15 ? 'good' : '')}
    </section>
    <section class="grid-2">
      <div class="card">
        <h2>Where November went</h2>
        ${donutChart(slices, 'spent', formatMoney0(spent))}
      </div>
      <div class="card">
        <h2>Budget health</h2>
        ${health}
        <h3 class="subhead">Recent expenses</h3>
        <ul class="recent-list">
          ${recent.map((e) => `<li><span class="dot" style="background:${categoryById(state, e.category).color}"></span>
            <span class="recent-desc">${escapeHtml(e.description)}</span>
            <span class="recent-date">${e.date.slice(5)}</span>
            <strong>${formatMoney(e.amount)}</strong></li>`).join('')}
        </ul>
        <p><a class="btn small" href="#/expenses">See all expenses →</a></p>
      </div>
    </section>`;
}

export function renderBudget(state) {
  const income = totalIncome(state);
  const planned = plannedTotal(state);
  const spent = totalSpent(state, NOV);
  const rows = state.categories
    .map((c) => {
      const actual = categorySpent(state, c.id, NOV);
      const pct = c.planned > 0 ? (actual / c.planned) * 100 : 0;
      const diff = c.planned - actual;
      const flag = actual > c.planned
        ? `<span class="flag over">Over by ${formatMoney(actual - c.planned)}</span>`
        : `<span class="flag under">${formatMoney(diff)} left</span>`;
      return `<tr>
        <td><span class="dot" style="background:${c.color}"></span> ${escapeHtml(c.label)}</td>
        <td><label class="sr-only" for="plan-${c.id}">Planned amount for ${escapeHtml(c.label)}</label>
          <input id="plan-${c.id}" class="money-input" type="number" min="0" step="1" value="${c.planned}" data-action="edit-plan" data-id="${c.id}"> <span class="per">/ mo</span></td>
        <td>${formatMoney(actual)}</td>
        <td>${progressBar(pct, c.color)}<span class="pct">${pct.toFixed(0)}% used</span></td>
        <td>${flag}</td>
      </tr>`;
    })
    .join('');
  return `<section class="page-head">
      <h1>Budget planner</h1>
      <p class="lede">Set what each part of the household should cost this month, then watch the real spending catch up. Edit any planned amount — the totals update straight away.</p>
    </section>
    <section class="stats" aria-label="Plan totals">
      ${statCard('Monthly income', formatMoney0(income), 'edit the paycheques below')}
      ${statCard('Planned spending', formatMoney0(planned), 'across ' + state.categories.length + ' categories')}
      ${statCard('Actually spent', formatMoney0(spent), 'November, so far')}
      ${statCard('Planned savings', formatMoney0(income - planned), income - planned >= 0 ? 'income minus plan' : 'plan exceeds income', income - planned >= 0 ? 'good' : 'bad')}
    </section>
    <section class="card">
      <h2>Income</h2>
      <ul class="income-list">
        ${state.incomeSources.map((s, i) => `<li>
          <label for="inc-${i}">${escapeHtml(s.label)}</label>
          <span class="money-wrap">$<input id="inc-${i}" class="money-input" type="number" min="0" step="1" value="${s.amount}" data-action="edit-income" data-id="${i}"></span>
        </li>`).join('')}
      </ul>
      <p class="hint">Income is the money after tax that actually lands in the account each month.</p>
    </section>
    <section class="card">
      <h2>November plan by category</h2>
      <div class="table-wrap"><table class="budget-table">
        <thead><tr><th>Category</th><th>Planned</th><th>Actual</th><th>Progress</th><th>Status</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <p class="actions-row"><button class="btn" type="button" data-action="reset-plan">Reset to the November plan</button></p>
    </section>`;
}

export function renderExpenses(state, filter) {
  const months = [...new Set(state.expenses.map((e) => e.date.slice(0, 7)))].sort().reverse();
  const cat = filter.category || 'all';
  const month = filter.month || 'all';
  let list = [...state.expenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  if (cat !== 'all') list = list.filter((e) => e.category === cat);
  if (month !== 'all') list = list.filter((e) => e.date.startsWith(month));
  const shownTotal = list.reduce((s, e) => s + Number(e.amount), 0);
  const rows = list
    .map((e) => {
      const c = categoryById(state, e.category);
      if (filter.editing === e.id) {
        return `<tr class="editing"><td><input type="date" value="${e.date}" data-edit-field="date" aria-label="Date"></td>
          <td><select data-edit-field="category" aria-label="Category">${state.categories.map((cc) => `<option value="${cc.id}"${cc.id === e.category ? ' selected' : ''}>${escapeHtml(cc.label)}</option>`).join('')}</select></td>
          <td><input type="text" value="${escapeHtml(e.description)}" data-edit-field="description" aria-label="Description"></td>
          <td><input type="number" min="0" step="0.01" value="${e.amount}" data-edit-field="amount" aria-label="Amount"></td>
          <td class="row-actions"><button class="btn small primary" type="button" data-action="save-edit" data-id="${e.id}">Save</button>
          <button class="btn small" type="button" data-action="cancel-edit">Cancel</button></td></tr>`;
      }
      return `<tr><td>${e.date}</td>
        <td><span class="dot" style="background:${c.color}"></span> ${escapeHtml(c.label)}</td>
        <td>${escapeHtml(e.description)}</td>
        <td>${formatMoney(e.amount)}</td>
        <td class="row-actions"><button class="btn small" type="button" data-action="edit-expense" data-id="${e.id}">Edit</button>
        <button class="btn small danger" type="button" data-action="delete-expense" data-id="${e.id}">Delete</button></td></tr>`;
    })
    .join('');
  return `<section class="page-head">
      <h1>Expense tracker</h1>
      <p class="lede">Every dollar out, in one list. Add what you spend, fix a mistake, filter by category or month — the total follows along.</p>
    </section>
    <section class="card">
      <h2>Add an expense</h2>
      <form id="expense-form" class="form-grid">
        <label>Date <input type="date" id="f-date" value="2026-11-26" required></label>
        <label>Category <select id="f-category">${state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join('')}</select></label>
        <label class="wide">Description <input type="text" id="f-description" placeholder="e.g. Weekly shop — GreenMart" maxlength="80" required></label>
        <label>Amount ($) <input type="number" id="f-amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <button class="btn primary" type="submit">Add expense</button>
      </form>
      <p class="form-msg" id="expense-msg" role="status"></p>
    </section>
    <section class="card">
      <h2>All expenses <span class="count">${list.length} shown · ${formatMoney(shownTotal)}</span></h2>
      <div class="filters">
        <label>Category
          <select id="filter-category" data-action="filter-category">
            <option value="all">All categories</option>
            ${state.categories.map((c) => `<option value="${c.id}"${c.id === cat ? ' selected' : ''}>${escapeHtml(c.label)}</option>`).join('')}
          </select></label>
        <label>Month
          <select id="filter-month" data-action="filter-month">
            <option value="all">All months</option>
            ${months.map((m) => `<option value="${m}"${m === month ? ' selected' : ''}>${monthLabel(m)}</option>`).join('')}
          </select></label>
        <button class="btn small" type="button" data-action="clear-filters">Clear filters</button>
      </div>
      <div class="table-wrap"><table class="expense-table">
        <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>Actions</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="5">No expenses match these filters.</td></tr>'}</tbody>
      </table></div>
    </section>`;
}

export function renderGoals(state) {
  const cards = state.goals
    .map((g) => {
      const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      const remaining = Math.max(0, g.target - g.saved);
      const monthsLeft = remaining > 0 && g.monthly > 0 ? Math.ceil(remaining / g.monthly) : 0;
      const done = remaining <= 0;
      const eta = done
        ? 'Goal reached — well done!'
        : `About ${monthsLeft} month${monthsLeft === 1 ? '' : 's'} to go at ${formatMoney(g.monthly)}/month.`;
      return `<article class="goal-card">
        <h3>${escapeHtml(g.name)}</h3>
        <p class="goal-note">${escapeHtml(g.note)}</p>
        <p class="goal-figures"><strong>${formatMoney0(g.saved)}</strong> of ${formatMoney0(g.target)} saved</p>
        ${progressBar(pct, '#2f6f6a')}
        <p class="goal-pct">${pct.toFixed(1)}% · ${formatMoney0(remaining)} to go</p>
        <p class="goal-eta">${eta}</p>
        <form class="contribute" data-goal="${g.id}">
          <label class="sr-only" for="add-${g.id}">Add to ${escapeHtml(g.name)}</label>
          <input id="add-${g.id}" type="number" min="1" step="1" placeholder="Amount ($)" required>
          <button class="btn primary small" type="submit">Add contribution</button>
        </form>
      </article>`;
    })
    .join('');
  const totalSaved = state.goals.reduce((s, g) => s + Number(g.saved), 0);
  const totalTarget = state.goals.reduce((s, g) => s + Number(g.target), 0);
  return `<section class="page-head">
      <h1>Savings goals</h1>
      <p class="lede">Four things the family is saving for. Add a contribution whenever money comes in — the bar and the finish date move with it.</p>
    </section>
    <section class="stats" aria-label="Goals totals">
      ${statCard('Saved across goals', formatMoney0(totalSaved), 'in the savings pots')}
      ${statCard('Combined target', formatMoney0(totalTarget), 'for all four goals')}
      ${statCard('Overall progress', ((totalSaved / totalTarget) * 100).toFixed(1) + '%', 'of the way there', 'good')}
    </section>
    <section class="goals-grid">${cards}</section>
    <p class="hint">Contributions move money from the month's leftover into the goal — they do not change November's spending total.</p>`;
}

export function renderOverview(state) {
  const novSpent = totalSpent(state, NOV);
  const history = state.history.map((h) => (h.month === 'Nov' ? { ...h, spent: novSpent } : h));
  const oct = history.find((h) => h.month === 'Oct');
  const trend = oct ? novSpent - oct.spent : 0;
  const byCat = state.categories
    .map((c) => ({ ...c, actual: categorySpent(state, c.id, NOV) }))
    .sort((a, b) => b.actual - a.actual);
  const biggest = byCat[0];
  const topExpense = [...state.expenses]
    .filter((e) => e.date.startsWith(NOV))
    .sort((a, b) => b.amount - a.amount)[0];
  const income = totalIncome(state);
  const savingsRate = income > 0 ? ((income - novSpent) / income) * 100 : 0;
  const insights = [
    `<strong>${escapeHtml(biggest.label)}</strong> is the biggest November cost at ${formatMoney(biggest.actual)} — ${((biggest.actual / novSpent) * 100).toFixed(0)}% of all spending.`,
    trend >= 0
      ? `November spending is <strong>${formatMoney(trend)} higher</strong> than October's ${formatMoney(oct.spent)}.`
      : `November spending is <strong>${formatMoney(-trend)} lower</strong> than October's ${formatMoney(oct.spent)} — the plan is working.`,
    `The largest single expense was <strong>${escapeHtml(topExpense.description)}</strong> at ${formatMoney(topExpense.amount)}.`,
    savingsRate >= 15
      ? `At a <strong>${savingsRate.toFixed(1)}% savings rate</strong>, the family keeps about ${formatMoney(income - novSpent)} of November's income.`
      : `The savings rate is <strong>${savingsRate.toFixed(1)}%</strong> — under the 15% target. Check Dining out and Entertainment first.`,
  ];
  return `<section class="page-head">
      <h1>Monthly overview</h1>
      <p class="lede">Six months at a glance: income against spending, where the money actually went in November, and what to do about it.</p>
    </section>
    <section class="card">
      <h2>Income vs spending — Jun to Nov 2026</h2>
      ${barsChart(history)}
    </section>
    <section class="grid-2">
      <div class="card">
        <h2>November by category</h2>
        <div class="table-wrap"><table class="budget-table">
          <thead><tr><th>Category</th><th>Planned</th><th>Actual</th><th>Difference</th></tr></thead>
          <tbody>${byCat.map((c) => {
            const diff = c.planned - c.actual;
            return `<tr><td><span class="dot" style="background:${c.color}"></span> ${escapeHtml(c.label)}</td>
              <td>${formatMoney(c.planned)}</td><td>${formatMoney(c.actual)}</td>
              <td class="${diff >= 0 ? 'good-text' : 'bad-text'}">${diff >= 0 ? formatMoney(diff) + ' under' : formatMoney(-diff) + ' over'}</td></tr>`;
          }).join('')}</tbody>
        </table></div>
      </div>
      <div class="card">
        <h2>What November says</h2>
        <ul class="insight-list">${insights.map((i) => `<li>${i}</li>`).join('')}</ul>
        <h3 class="subhead">November totals</h3>
        <dl class="totals-list">
          <div><dt>Income</dt><dd>${formatMoney(income)}</dd></div>
          <div><dt>Spent</dt><dd>${formatMoney(novSpent)}</dd></div>
          <div><dt>Left over</dt><dd>${formatMoney(income - novSpent)}</dd></div>
          <div><dt>Planned spending</dt><dd>${formatMoney(plannedTotal(state))}</dd></div>
        </dl>
      </div>
    </section>`;
}
