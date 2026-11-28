// app/main.js — the app shell: state, routing, and wiring.
// State is the data.js seed, overlaid with anything saved in localStorage.
// Hash routes: #/ dashboard, #/transactions, #/budget, #/bills, #/goals, #/reports.
import { HOUSEHOLD, CATEGORIES, TRANSACTIONS, BILLS, GOALS } from './data.js';
import { dashboardView, transactionsView, budgetView, billsView, goalsView, reportsView, esc } from './views.js';
import { drawDonut, drawBars, drawMonthlyBars } from './charts.js';

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function monthLabel(m) {
  const [y, mo] = m.split('-');
  return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][Number(mo) - 1] + ' ' + y;
}
export function paidKey(month) {
  return month === '2026-10' ? 'paidOct' : 'paidNov';
}
export function monthTx(state) {
  return state.transactions.filter((x) => x.date.startsWith(state.month));
}
export function totalsFor(state) {
  const tx = monthTx(state);
  return {
    income: tx.filter((x) => x.kind === 'income').reduce((s, x) => s + x.amount, 0),
    expense: tx.filter((x) => x.kind === 'expense').reduce((s, x) => s + x.amount, 0),
    count: tx.length,
  };
}

const STORE_KEY = 'rowan-budget-v1';
function loadState() {
  const base = {
    month: HOUSEHOLD.month,
    months: HOUSEHOLD.months,
    categories: CATEGORIES,
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved && Array.isArray(saved.transactions)) {
      base.transactions = saved.transactions;
      base.bills = saved.bills || base.bills;
      base.goals = saved.goals || base.goals;
      base.month = saved.month || base.month;
    }
  } catch {
    // A browser without storage just uses the seed data.
  }
  return base;
}
const state = loadState();
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ transactions: state.transactions, bills: state.bills, goals: state.goals, month: state.month }));
  } catch { /* storage unavailable: the page still works for this visit */ }
}

const app = document.getElementById('app');
const monthSelect = document.getElementById('monthSelect');
monthSelect.innerHTML = state.months.map((m) => `<option value="${m}">${monthLabel(m)}</option>`).join('');
monthSelect.value = state.month;
monthSelect.addEventListener('change', () => { state.month = monthSelect.value; save(); render(); });

const themeBtn = document.getElementById('themeBtn');
function applyTheme() {
  const dark = localStorage.getItem('rowan-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  themeBtn.textContent = dark ? '☀ Light' : '◐ Dark';
}
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('rowan-theme', next); } catch { /* ignore */ }
  applyTheme();
  render();
});
applyTheme();

function route() {
  return (location.hash || '#/').replace(/^#\/?/, '').split('/')[0] || '';
}

function render() {
  const r = route();
  document.querySelectorAll('.nav a').forEach((a) => a.classList.toggle('active', (a.dataset.route || '') === r));
  document.title = 'Rowan Household Budget — ' + ({ '': 'Dashboard', transactions: 'Transactions', budget: 'Budget', bills: 'Bills & subscriptions', goals: 'Savings goals', reports: 'Reports' }[r] || 'Dashboard');
  if (r === 'transactions') app.innerHTML = transactionsView(state);
  else if (r === 'budget') app.innerHTML = budgetView(state);
  else if (r === 'bills') app.innerHTML = billsView(state);
  else if (r === 'goals') app.innerHTML = goalsView(state);
  else if (r === 'reports') app.innerHTML = reportsView(state);
  else app.innerHTML = dashboardView(state);
  afterRender(r);
}

function afterRender(r) {
  if (r === '') {
    const donut = document.getElementById('donutChart');
    if (donut) {
      const spent = {};
      monthTx(state).filter((x) => x.kind === 'expense').forEach((x) => { spent[x.category] = (spent[x.category] || 0) + x.amount; });
      const slices = Object.entries(spent)
        .map(([id, value]) => ({ label: state.categories.find((c) => c.id === id)?.label || id, value, color: state.categories.find((c) => c.id === id)?.color || '#888' }))
        .sort((a, b) => b.value - a.value);
      drawDonut(donut, slices);
    }
  }
  if (r === 'reports') {
    const mc = document.getElementById('monthlyChart');
    if (mc) {
      drawMonthlyBars(mc, state.months.map((m) => {
        const t = totalsFor({ ...state, month: m });
        return { label: monthLabel(m).slice(0, 3) + ' ’26', income: t.income, expense: t.expense };
      }));
    }
    const cc = document.getElementById('catChart');
    if (cc) {
      const spent = {};
      monthTx(state).filter((x) => x.kind === 'expense').forEach((x) => { spent[x.category] = (spent[x.category] || 0) + x.amount; });
      drawBars(cc, Object.entries(spent)
        .map(([id, value]) => ({ label: state.categories.find((c) => c.id === id)?.label || id, value, color: state.categories.find((c) => c.id === id)?.color || '#888' }))
        .sort((a, b) => b.value - a.value));
    }
  }
  if (r === 'transactions') wireTransactions();
  if (r === 'bills') wireBills();
  if (r === 'goals') wireGoals();
}

function wireTransactions() {
  const form = document.getElementById('addForm');
  const msg = document.getElementById('addMsg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const desc = document.getElementById('fDesc').value.trim();
    const amount = Number(document.getElementById('fAmt').value);
    if (!desc || !(amount > 0)) return;
    const day = new Date().getDate();
    const date = `${state.month}-${String(Math.min(day, 28)).padStart(2, '0')}`;
    state.transactions.push({
      id: 'u' + Date.now(),
      date,
      desc,
      category: document.getElementById('fCat').value,
      amount: Math.round(amount * 100) / 100,
      kind: document.getElementById('fKind').value,
    });
    save();
    msg.textContent = `Added “${desc}” — ${money(amount)} on ${date}. Totals and charts updated.`;
    render();
  });

  let sortKey = 'date';
  let sortDir = -1;
  const body = document.getElementById('txBody');
  const countEl = document.getElementById('txCount');
  const emptyEl = document.getElementById('txEmpty');
  function drawTable() {
    const cat = document.getElementById('fFilter').value;
    const q = document.getElementById('fSearch').value.trim().toLowerCase();
    let rows = monthTx(state).filter((x) => (cat === 'all' || x.category === cat) && (!q || x.desc.toLowerCase().includes(q)));
    rows = [...rows].sort((a, b) => {
      if (sortKey === 'amount') return sortDir * (a.amount - b.amount);
      return sortDir * a.date.localeCompare(b.date);
    });
    countEl.textContent = `${rows.length} shown · ${money(rows.filter((x) => x.kind === 'income').reduce((s, x) => s + x.amount, 0))} in · ${money(rows.filter((x) => x.kind === 'expense').reduce((s, x) => s + x.amount, 0))} out`;
    emptyEl.hidden = rows.length > 0;
    body.innerHTML = rows.map((x) => {
      const c = state.categories.find((cc) => cc.id === x.category);
      return `<tr><td>${esc(x.date)}</td><td>${esc(x.desc)}</td><td><span class="dot" style="background:${c ? c.color : '#888'}"></span>${esc(c ? c.label : x.category)}</td><td class="num ${x.kind === 'income' ? 'pos' : 'neg'}">${x.kind === 'income' ? '+' : '−'}${money(x.amount)}</td><td class="num"><button class="btn small danger" type="button" data-del="${x.id}">Delete</button></td></tr>`;
    }).join('');
    body.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((x) => x.id !== btn.dataset.del);
      save();
      render();
    }));
  }
  document.getElementById('fFilter').addEventListener('change', drawTable);
  document.getElementById('fSearch').addEventListener('input', drawTable);
  document.getElementById('fSort').addEventListener('change', (e) => {
    const [key, dir] = e.target.value.split('-');
    sortKey = key;
    sortDir = dir === 'desc' ? -1 : 1;
    drawTable();
  });
  document.querySelectorAll('#txTable th button[data-sort]').forEach((btn) => btn.addEventListener('click', () => {
    const key = btn.dataset.sort;
    if (sortKey === key) sortDir = -sortDir; else { sortKey = key; sortDir = key === 'amount' ? -1 : -1; }
    drawTable();
  }));
  drawTable();
}

function wireBills() {
  document.querySelectorAll('[data-bill]').forEach((btn) => btn.addEventListener('click', () => {
    const bill = state.bills.find((b) => b.id === btn.dataset.bill);
    if (!bill) return;
    bill[paidKey(state.month)] = !bill[paidKey(state.month)];
    save();
    render();
  }));
}

function wireGoals() {
  document.querySelectorAll('[data-goal]').forEach((btn) => btn.addEventListener('click', () => {
    const input = document.getElementById('add-' + btn.dataset.goal);
    const amount = Number(input.value);
    if (!(amount > 0)) { input.focus(); return; }
    const goal = state.goals.find((g) => g.id === btn.dataset.goal);
    if (!goal) return;
    goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
    save();
    render();
  }));
}

window.addEventListener('hashchange', render);
render();
