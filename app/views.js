// app/views.js — one render function per page. Each view reads the shared
// state from data.js (via the helpers in main.js) and returns HTML; main.js
// then wires up the controls and draws the charts.
import { categoryById, MONTH_BUDGETS, TIPS } from './data.js';
import { money, monthLabel, monthTx, totalsFor, paidKey } from './main.js';

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function kpiCards(state) {
  const t = totalsFor(state);
  const saved = t.income - t.expense;
  const goal = state.goals.reduce((s, g) => s + g.saved, 0);
  const due = state.bills.filter((b) => !b[paidKey(state.month)]).length;
  return `<section class="grid kpis" aria-label="Month at a glance">
    <div class="card kpi good"><div class="label">Income · ${esc(monthLabel(state.month))}</div><div class="num">${money(t.income)}</div><div class="sub">2 salaries + extras</div></div>
    <div class="card kpi bad"><div class="label">Spending · ${esc(monthLabel(state.month))}</div><div class="num">${money(t.expense)}</div><div class="sub">${t.count} transactions</div></div>
    <div class="card kpi ${saved >= 0 ? 'good' : 'bad'}"><div class="label">Left over</div><div class="num">${money(saved)}</div><div class="sub">${saved >= 0 ? 'on track to save this month' : 'over income this month'}</div></div>
    <div class="card kpi ${due ? 'warn' : 'good'}"><div class="label">Bills still to pay</div><div class="num">${due}</div><div class="sub">${money(state.bills.filter((b) => !b[paidKey(state.month)]).reduce((s, b) => s + b.amount, 0))} outstanding · ${money(goal)} saved toward goals</div></div>
  </section>`;
}

export function dashboardView(state) {
  const t = totalsFor(state);
  const budgets = MONTH_BUDGETS[state.month] || [];
  const spentByCat = {};
  monthTx(state).filter((x) => x.kind === 'expense').forEach((x) => { spentByCat[x.category] = (spentByCat[x.category] || 0) + x.amount; });
  const slices = budgets
    .map((b) => ({ label: categoryById(b.category).label, value: spentByCat[b.category] || 0, color: categoryById(b.category).color }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const topCats = budgets
    .map((b) => ({ ...b, spent: spentByCat[b.category] || 0, pct: ((spentByCat[b.category] || 0) / b.limit) * 100 }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);
  const recent = [...monthTx(state)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const upcoming = state.bills.filter((b) => !b[paidKey(state.month)]);
  return `
  <div class="page-head"><h1>Good evening, Rowans — ${esc(monthLabel(state.month))} at a glance</h1>
  <p>Income ${money(t.income)} against spending ${money(t.expense)}. Everything below is live: add a transaction and every number on this page moves.</p></div>
  ${kpiCards(state)}
  <div class="grid two" style="margin-top:16px">
    <section class="card"><h2>Where the money went</h2>
      <canvas class="chart" id="donutChart" height="260" aria-label="Donut chart of spending by category"></canvas>
      <div class="legend">${slices.map((s) => `<span><span class="dot" style="background:${s.color}"></span>${esc(s.label)} · ${money(s.value)}</span>`).join('')}</div>
    </section>
    <section class="card"><h2>Budgets closest to the limit</h2>
      ${topCats.map((b) => `<div class="budget-row"><div class="budget-top"><b>${esc(categoryById(b.category).label)}</b><span class="amounts">${money(b.spent)} of ${money(b.limit)}</span></div>
      <div class="bar ${b.pct > 100 ? 'over' : b.pct > 80 ? 'near' : ''}"><span style="width:${Math.min(b.pct, 100)}%"></span></div>
      <span class="small muted">${Math.round(b.pct)}% used · ${money(Math.max(b.limit - b.spent, 0))} left</span></div>`).join('')}
      <p style="margin:12px 0 0"><a href="#/budget">See all category budgets →</a></p>
    </section>
  </div>
  <div class="grid two" style="margin-top:16px">
    <section class="card"><h2>Latest transactions</h2>
      <table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th></tr></thead><tbody>
      ${recent.map((x) => `<tr><td>${esc(x.date.slice(5))}</td><td><span class="dot" style="background:${categoryById(x.category).color}"></span>${esc(x.desc)}</td><td class="num ${x.kind === 'income' ? 'pos' : 'neg'}">${x.kind === 'income' ? '+' : '−'}${money(x.amount)}</td></tr>`).join('')}
      </tbody></table>
      <p style="margin:12px 0 0"><a href="#/transactions">All transactions — add, edit, filter →</a></p>
    </section>
    <section class="card"><h2>Bills still to pay · ${esc(monthLabel(state.month))}</h2>
      ${upcoming.length ? upcoming.map((b) => `<div class="bill"><div class="who"><b>${esc(b.name)}</b><span class="muted small">${esc(b.payee)} · due ${esc(b.due)}</span></div><span class="pill due">${money(b.amount)}</span></div>`).join('') : '<p>All bills are paid for this month. 🎉</p>'}
      <p style="margin:12px 0 0"><a href="#/bills">All bills &amp; subscriptions →</a></p>
      <h3 style="margin-top:18px">Worth knowing</h3>
      ${TIPS.slice(0, 2).map((tip) => `<div class="tip"><b>${esc(tip.title)}</b><br><span class="small">${esc(tip.body)}</span></div>`).join('')}
    </section>
  </div>`;
}

export function transactionsView(state) {
  const cats = [{ id: 'all', label: 'All categories' }, ...state.categories];
  return `
  <div class="page-head"><h1>Transactions</h1>
  <p>Every dollar in and out. Add a new one below, filter by category, search by name, or sort the table — the totals above follow the month you picked.</p></div>
  ${kpiCards(state)}
  <section class="card" style="margin-top:16px"><h2>Add a transaction</h2>
    <form class="add" id="addForm">
      <div><label for="fDesc">What was it?</label><input id="fDesc" required maxlength="80" placeholder="e.g. Weekly shop — Green Market"></div>
      <div><label for="fCat">Category</label><select id="fCat">${state.categories.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></div>
      <div><label for="fKind">Type</label><select id="fKind"><option value="expense">Spending</option><option value="income">Income</option></select></div>
      <div><label for="fAmt">Amount ($)</label><input id="fAmt" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
      <button class="btn" type="submit">Add</button>
    </form>
    <p class="small muted" id="addMsg" style="margin:8px 0 0">New entries land in the month you have selected and are saved in this browser.</p>
  </section>
  <section class="card" style="margin-top:16px"><h2>All transactions · <span id="txCount"></span></h2>
    <div class="toolbar">
      <div class="field"><label for="fFilter">Category</label><select id="fFilter">${cats.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select></div>
      <div class="field search"><label for="fSearch">Search</label><input id="fSearch" type="search" placeholder="Search description, e.g. Green Market"></div>
      <div class="field"><label for="fSort">Sort by</label><select id="fSort"><option value="date-desc">Newest first</option><option value="date-asc">Oldest first</option><option value="amount-desc">Amount: high to low</option><option value="amount-asc">Amount: low to high</option></select></div>
    </div>
    <div style="overflow-x:auto"><table id="txTable">
      <thead><tr><th><button type="button" data-sort="date">Date ↕</button></th><th>Description</th><th>Category</th><th class="num"><button type="button" data-sort="amount">Amount ↕</button></th><th></th></tr></thead>
      <tbody id="txBody"></tbody>
    </table></div>
    <p class="small muted" id="txEmpty" hidden>No transactions match that filter. Try another category or clear the search.</p>
  </section>`;
}

export function budgetView(state) {
  const budgets = MONTH_BUDGETS[state.month] || [];
  const spentByCat = {};
  monthTx(state).filter((x) => x.kind === 'expense').forEach((x) => { spentByCat[x.category] = (spentByCat[x.category] || 0) + x.amount; });
  const rows = budgets.map((b) => ({ ...b, spent: spentByCat[b.category] || 0 }));
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  return `
  <div class="page-head"><h1>Budget by category — ${esc(monthLabel(state.month))}</h1>
  <p>Monthly limits the Rowans set together at the start of the month. Bars fill as spending lands; amber means over 80%, red means over the limit.</p></div>
  <section class="grid kpis">
    <div class="card kpi"><div class="label">Total budget</div><div class="num">${money(totalLimit)}</div><div class="sub">across ${rows.length} categories</div></div>
    <div class="card kpi ${totalSpent > totalLimit ? 'bad' : 'good'}"><div class="label">Spent so far</div><div class="num">${money(totalSpent)}</div><div class="sub">${Math.round((totalSpent / totalLimit) * 100)}% of the budget used</div></div>
    <div class="card kpi good"><div class="label">Still to spend</div><div class="num">${money(Math.max(totalLimit - totalSpent, 0))}</div><div class="sub">if every limit holds</div></div>
    <div class="card kpi ${rows.some((r) => r.spent > r.limit) ? 'bad' : 'good'}"><div class="label">Categories over limit</div><div class="num">${rows.filter((r) => r.spent > r.limit).length}</div><div class="sub">${rows.filter((r) => r.spent / r.limit > 0.8 && r.spent <= r.limit).length} more over 80%</div></div>
  </section>
  <section class="card" style="margin-top:16px"><h2>Category limits</h2>
    ${rows.map((r) => {
      const pct = (r.spent / r.limit) * 100;
      return `<div class="budget-row"><div class="budget-top"><b><span class="dot" style="background:${categoryById(r.category).color}"></span>${esc(categoryById(r.category).label)}</b><span class="amounts">${money(r.spent)} of ${money(r.limit)} · ${Math.round(pct)}%</span></div>
      <div class="bar ${pct > 100 ? 'over' : pct > 80 ? 'near' : ''}"><span style="width:${Math.min(pct, 100)}%"></span></div>
      <span class="small ${pct > 100 ? 'neg' : 'muted'}">${pct > 100 ? `${money(r.spent - r.limit)} over the limit — move money from Fun or Dining, or raise the limit next month.` : `${money(r.limit - r.spent)} left in this category.`}</span></div>`;
    }).join('')}
  </section>
  <section class="card" style="margin-top:16px"><h2>How to set a good limit</h2>
  <p class="small">Start from last month's real spending (see Reports), not from a wish. Give groceries and transport a little slack — they swing with the seasons — and keep one category, Fun, deliberately small: a limit you can keep beats a perfect one you abandon by the 12th.</p></section>`;
}

export function billsView(state) {
  const key = paidKey(state.month);
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const paid = state.bills.filter((b) => b[key]).reduce((s, b) => s + b.amount, 0);
  const unpaid = state.bills.filter((b) => !b[key]);
  return `
  <div class="page-head"><h1>Bills &amp; subscriptions — ${esc(monthLabel(state.month))}</h1>
  <p>Everything regular the household pays, from the mortgage to the film streaming. Tick a bill paid when it clears; autopay ones are marked for you.</p></div>
  <section class="grid kpis">
    <div class="card kpi"><div class="label">Regular bills this month</div><div class="num">${money(total)}</div><div class="sub">${state.bills.length} bills &amp; subscriptions</div></div>
    <div class="card kpi good"><div class="label">Paid</div><div class="num">${money(paid)}</div><div class="sub">${state.bills.filter((b) => b[key]).length} of ${state.bills.length} paid</div></div>
    <div class="card kpi ${unpaid.length ? 'warn' : 'good'}"><div class="label">Still to pay</div><div class="num">${money(total - paid)}</div><div class="sub">${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} outstanding</div></div>
    <div class="card kpi"><div class="label">On autopay</div><div class="num">${state.bills.filter((b) => b.autopay).length}</div><div class="sub">never missed, never late</div></div>
  </section>
  <section class="card" style="margin-top:16px"><h2>All bills</h2>
    ${state.bills.map((b) => `<div class="bill">
      <div class="who"><b>${esc(b.name)}</b><span class="muted small">${esc(b.payee)} · due ${esc(b.due)} · ${b.autopay ? 'autopay' : 'pay by hand'}</span></div>
      <span><b>${money(b.amount)}</b> ${b[key] ? '<span class="pill done">✓ Paid</span>' : '<span class="pill due">Due</span>'} <button class="btn small ${b[key] ? 'ghost' : ''}" type="button" data-bill="${b.id}">${b[key] ? 'Mark unpaid' : 'Mark paid'}</button></span>
    </div>`).join('')}
  </section>
  <section class="card" style="margin-top:16px"><h2>Subscription check</h2>
  <p class="small">StreamBox ($18.99) is the household's only entertainment subscription — the music trial ended in October and was not renewed. Once a quarter, ask: did we use it this month? If not, cancel it from the provider's own page and remove it here.</p></section>`;
}

export function goalsView(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const unfinished = state.goals.filter((g) => g.saved < g.target);
  const closest = unfinished.length ? [...unfinished].sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0] : state.goals[0];
  const closestPct = Math.round((closest.saved / closest.target) * 100);
  return `
  <div class="page-head"><h1>Savings goals</h1>
  <p>What the Rowans are saving for, and how close each goal is. Add money to a goal and the bar moves — and the “left over” figure on the Dashboard is what funds it.</p></div>
  <section class="grid kpis">
    <div class="card kpi good"><div class="label">Saved across all goals</div><div class="num">${money(totalSaved)}</div><div class="sub">of ${money(totalTarget)} in total targets</div></div>
    <div class="card kpi"><div class="label">Goals reached</div><div class="num">${state.goals.filter((g) => g.saved >= g.target).length} of ${state.goals.length}</div><div class="sub">${state.goals.filter((g) => g.saved < g.target).length} still going</div></div>
    <div class="card kpi"><div class="label">Closest to done</div><div class="num">${closestPct}%</div><div class="sub">${esc(closest.name)}, ${money(Math.max(closest.target - closest.saved, 0))} to go</div></div>
    <div class="card kpi"><div class="label">This month's leftover</div><div class="num">${money(totalsFor(state).income - totalsFor(state).expense)}</div><div class="sub">available to move into goals</div></div>
  </section>
  <div class="grid two" style="margin-top:16px">
  ${state.goals.map((g) => {
    const pct = Math.min((g.saved / g.target) * 100, 100);
    const done = g.saved >= g.target;
    return `<section class="card"><div class="goal-head"><h2>${esc(g.name)}</h2><span class="pill ${done ? 'done' : ''}">${done ? '✓ Reached' : Math.round(pct) + '%'}</span></div>
    <p class="muted small" style="margin-top:0">Target ${money(g.target)} · by ${esc(g.deadline)}</p>
    <div class="bar ${done ? '' : pct > 80 ? 'near' : ''}"><span style="width:${pct}%"></span></div>
    <p><b>${money(g.saved)}</b> saved · <span class="muted">${money(Math.max(g.target - g.saved, 0))} to go</span></p>
    <p class="small">${esc(g.note)}</p>
    ${done ? '' : `<div class="goal-actions"><label class="small" for="add-${g.id}">Add $</label><input id="add-${g.id}" type="number" min="1" step="1" placeholder="50"><button class="btn small" type="button" data-goal="${g.id}">Add to goal</button></div>`}
    </section>`;
  }).join('')}
  </div>`;
}

export function reportsView(state) {
  const months = state.months;
  const rows = months.map((m) => {
    const saved = { ...state, month: m };
    const t = totalsFor(saved);
    return { label: monthLabel(m), income: t.income, expense: t.expense };
  });
  const spentByCat = {};
  monthTx(state).filter((x) => x.kind === 'expense').forEach((x) => { spentByCat[x.category] = (spentByCat[x.category] || 0) + x.amount; });
  const bars = Object.entries(spentByCat)
    .map(([id, value]) => ({ label: categoryById(id).label, value, color: categoryById(id).color }))
    .sort((a, b) => b.value - a.value);
  const top = bars[0];
  return `
  <div class="page-head"><h1>Reports — ${esc(monthLabel(state.month))}</h1>
  <p>Two months side by side, and where this month's spending actually went. Switch the month in the header to compare October with November.</p></div>
  <section class="grid two">
    <div class="card"><h2>Income vs spending, by month</h2>
      <canvas class="chart" id="monthlyChart" height="260" aria-label="Bar chart of income and spending by month"></canvas>
      <div class="legend"><span><span class="dot" style="background:#2f6f5e"></span>Income</span><span><span class="dot" style="background:#c65b4e"></span>Spending</span></div>
      <p class="small muted">November income ${money(rows[1].income)} vs spending ${money(rows[1].expense)} — ${money(rows[1].income - rows[1].expense)} left over, up from ${money(rows[0].income - rows[0].expense)} in October.</p>
    </div>
    <div class="card"><h2>Spending by category</h2>
      <canvas class="chart" id="catChart" height="260" aria-label="Bar chart of spending by category"></canvas>
      <p class="small muted">${top ? `${esc(top.label)} is the biggest slice at ${money(top.value)} — mostly the mortgage, which never changes. After housing, groceries lead the household's day-to-day spending.` : ''}</p>
    </div>
  </section>
  <section class="card" style="margin-top:16px"><h2>Three things this month taught us</h2>
    ${TIPS.map((tip) => `<div class="tip"><b>${esc(tip.title)}</b><br><span class="small">${esc(tip.body)}</span></div>`).join('')}
  </section>`;
}
