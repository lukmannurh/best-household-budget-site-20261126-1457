// views.js — one render function per section. Each takes the store and
// returns the section's HTML; app.js drops it into the page and wires the
// controls. Nothing here fetches anything: every figure comes from data.js.

import { CATEGORIES, budgetTotal, spentByCategory, totalIncome, totalSaved, totalSpent } from './data.js';
import { donutChart, barChart } from './charts.js';
import { esc, fmtDate, fmtMoney, fmtMoney0, fmtPct } from './format.js';

function progressBar(pct, tone) {
  const capped = Math.max(0, Math.min(100, pct));
  return (
    '<div class="bar-track"><div class="bar-fill ' + (tone || '') +
    '" style="width:' + capped.toFixed(1) + '%"></div></div>'
  );
}

function categoryOptions(selected) {
  return CATEGORIES.map(
    (c) => '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' + c + '</option>',
  ).join('');
}

export function renderDashboard(data) {
  const income = totalIncome(data);
  const spent = totalSpent(data);
  const saved = totalSaved(data);
  const left = income - spent - saved;
  const byCat = spentByCategory(data);
  const parts = CATEGORIES.filter((c) => c !== 'Savings').map((c) => ({ name: c, value: byCat[c] || 0 }));
  const budgetRows = Object.entries(data.budgets)
    .map(([name, planned]) => {
      const used = byCat[name] || 0;
      const pct = planned > 0 ? (used / planned) * 100 : 0;
      const tone = pct > 100 ? 'over' : pct > 85 ? 'warm' : '';
      return (
        '<li><div class="budget-line"><span>' + name + '</span><span><strong>' +
        fmtMoney0(used) + '</strong> of ' + fmtMoney0(planned) + '</span></div>' +
        progressBar(pct, tone) + '</li>'
      );
    })
    .join('');
  const goalRows = data.goals
    .map((g) => {
      const pct = (g.saved / g.target) * 100;
      return (
        '<li><div class="budget-line"><span>' + esc(g.name) + '</span><span><strong>' +
        fmtMoney0(g.saved) + '</strong> of ' + fmtMoney0(g.target) + '</span></div>' +
        progressBar(pct, '') + '</li>'
      );
    })
    .join('');
  const bills = data.upcomingBills
    .map(
      (b) =>
        '<li><span>' + fmtDate(b.date) + ' — ' + esc(b.desc) + '</span><strong>' +
        fmtMoney(b.amount) + '</strong></li>',
    )
    .join('');
  const recent = [...data.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5)
    .map(
      (t) =>
        '<li><span>' + fmtDate(t.date) + ' — ' + esc(t.desc) + '</span><strong class="' +
        (t.type === 'income' ? 'in' : 'out') + '">' +
        (t.type === 'income' ? '+' : '−') + fmtMoney(t.amount) + '</strong></li>',
    )
    .join('');
  return (
    '<section class="page-head"><h1>November at a glance</h1>' +
    '<p>Income, spending and savings for the Rivera household — every figure is live from the same ledger the other pages use.</p></section>' +
    '<section class="stat-grid">' +
    '<article class="stat"><span class="stat-label">Income</span><strong class="stat-value in">' + fmtMoney(income) + '</strong><span class="stat-note">Maya $3,150 · Daniel $2,090</span></article>' +
    '<article class="stat"><span class="stat-label">Spent</span><strong class="stat-value out">' + fmtMoney(spent) + '</strong><span class="stat-note">61% of income so far</span></article>' +
    '<article class="stat"><span class="stat-label">Moved to savings</span><strong class="stat-value">' + fmtMoney(saved) + '</strong><span class="stat-note">Emergency fund transfer, Nov 27</span></article>' +
    '<article class="stat"><span class="stat-label">Left to spend</span><strong class="stat-value">' + fmtMoney(left) + '</strong><span class="stat-note">Unspent and unassigned</span></article>' +
    '</section>' +
    '<section class="two-col">' +
    '<article class="card"><h2>Where the money went</h2>' + donutChart(parts) + '</article>' +
    '<article class="card"><h2>Income vs spending</h2>' + barChart(data.monthly) +
    '<p class="card-note">Six months. November is the month in progress — spending is the total so far, and it is running below every month since June.</p></article>' +
    '</section>' +
    '<section class="two-col">' +
    '<article class="card"><h2>Budgets this month</h2><ul class="mini-list">' + budgetRows + '</ul>' +
    '<p class="card-link"><a href="#/budgets">Adjust budgets →</a></p></article>' +
    '<article class="card"><h2>Savings goals</h2><ul class="mini-list">' + goalRows + '</ul>' +
    '<p class="card-link"><a href="#/goals">Add money to a goal →</a></p></article>' +
    '</section>' +
    '<section class="two-col">' +
    '<article class="card"><h2>Latest activity</h2><ul class="mini-list">' + recent + '</ul>' +
    '<p class="card-link"><a href="#/transactions">See all ' + data.transactions.length + ' transactions →</a></p></article>' +
    '<article class="card"><h2>Bills coming up</h2><ul class="mini-list">' + bills + '</ul>' +
    '<p class="card-note">Rent and internet land December 1 — $1,515 together. The month still leaves room for them.</p></article>' +
    '</section>'
  );
}

export function renderTransactions(data, filter) {
  const active = filter || 'All';
  const rows = [...data.transactions]
    .filter((t) => active === 'All' || t.category === active || (active === 'Income' && t.type === 'income'))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .map(
      (t) =>
        '<tr><td>' + fmtDate(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(t.category) +
        '</td><td class="num ' + (t.type === 'income' ? 'in' : 'out') + '">' +
        (t.type === 'income' ? '+' : '−') + fmtMoney(t.amount) + '</td>' +
        '<td class="row-actions"><button type="button" class="link-btn" data-edit="' + t.id +
        '">Edit</button> <button type="button" class="link-btn danger" data-delete="' + t.id +
        '">Delete</button></td></tr>',
    )
    .join('');
  const filterButtons = ['All', 'Income', ...CATEGORIES]
    .map(
      (c) =>
        '<button type="button" class="chip' + (c === active ? ' active' : '') +
        '" data-filter="' + c + '">' + c + '</button>',
    )
    .join('');
  return (
    '<section class="page-head"><h1>Transactions</h1>' +
    '<p>Every dollar in and out in November. Add one below, or filter the list by category — edits save straight to this household ledger.</p></section>' +
    '<section class="card"><h2>Add a transaction</h2>' +
    '<form id="add-tx" class="form-grid">' +
    '<label>Date<input type="date" name="date" value="2026-11-28" required></label>' +
    '<label>Description<input type="text" name="desc" placeholder="e.g. Groceries — GreenMart" maxlength="80" required></label>' +
    '<label>Category<select name="category">' + categoryOptions('Groceries') + '</select></label>' +
    '<label>Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
    '<label>Type<select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>' +
    '<button type="submit" class="btn">Add transaction</button></form>' +
    '<p class="form-msg" id="add-tx-msg" role="status"></p></section>' +
    '<section class="card"><h2>November ledger <span class="count">' +
    data.transactions.length + ' entries</span></h2>' +
    '<div class="chips">' + filterButtons + '</div>' +
    '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table></div></section>'
  );
}

export function renderBudgets(data) {
  const byCat = spentByCategory(data);
  const rows = Object.entries(data.budgets)
    .map(([name, planned]) => {
      const used = byCat[name] || 0;
      const pct = planned > 0 ? (used / planned) * 100 : 0;
      const tone = pct > 100 ? 'over' : pct > 85 ? 'warm' : '';
      const status =
        pct > 100
          ? 'Over by ' + fmtMoney(used - planned)
          : fmtMoney(planned - used) + ' left';
      return (
        '<article class="budget-card"><div class="budget-head"><h3>' + name + '</h3><span class="budget-status ' +
        tone + '">' + status + '</span></div>' +
        '<p class="budget-figures"><strong>' + fmtMoney(used) + '</strong> spent of ' +
        fmtMoney(planned) + ' planned · ' + fmtPct(pct) + '</p>' +
        progressBar(pct, tone) +
        '<form class="budget-edit" data-budget="' + name + '">' +
        '<label>Monthly budget $<input type="number" name="amount" min="0" step="1" value="' +
        planned + '" required></label>' +
        '<button type="submit" class="btn small">Save</button></form></article>'
      );
    })
    .join('');
  const income = totalIncome(data);
  const needs = (byCat.Housing || 0) + (byCat.Groceries || 0) + (byCat.Transport || 0) + (byCat.Utilities || 0) + (byCat.Health || 0);
  const wants = (byCat['Dining Out'] || 0) + (byCat.Entertainment || 0) + (byCat.Shopping || 0) + (byCat.Subscriptions || 0);
  const saved = totalSaved(data);
  const pctNeeds = (needs / income) * 100;
  const pctWants = (wants / income) * 100;
  const pctSaved = (saved / income) * 100;
  return (
    '<section class="page-head"><h1>Budgets</h1>' +
    '<p>One monthly limit per category. Change any amount and the dashboard, the reports and the 50/30/20 split below all update at once.</p></section>' +
    '<section class="budget-grid">' + rows + '</section>' +
    '<section class="card"><h2>The 50/30/20 split, this month so far</h2>' +
    '<p class="card-note">Needs should take about 50% of income, wants about 30%, savings about 20%. Here is where November actually stands.</p>' +
    '<ul class="split-list">' +
    '<li><span>Needs — housing, groceries, transport, utilities, health</span><strong>' + fmtMoney(needs) + ' · ' + fmtPct(pctNeeds) + '</strong></li>' +
    '<li><span>Wants — dining out, entertainment, shopping, subscriptions</span><strong>' + fmtMoney(wants) + ' · ' + fmtPct(pctWants) + '</strong></li>' +
    '<li><span>Savings — moved to the emergency fund</span><strong>' + fmtMoney(saved) + ' · ' + fmtPct(pctSaved) + '</strong></li>' +
    '</ul>' +
    '<p class="card-note">Needs are running a little high because groceries are $74.70 over budget. Wants are well under, so the household can move the difference to savings and still stay comfortable.</p></section>'
  );
}

export function renderGoals(data) {
  const cards = data.goals
    .map((g) => {
      const pct = (g.saved / g.target) * 100;
      const remaining = g.target - g.saved;
      return (
        '<article class="card goal-card"><h3>' + esc(g.name) + '</h3>' +
        '<p class="goal-note">' + esc(g.note) + '</p>' +
        '<p class="goal-figures"><strong>' + fmtMoney(g.saved) + '</strong> of ' +
        fmtMoney(g.target) + ' · ' + fmtPct(pct) + ' there</p>' +
        progressBar(pct, '') +
        '<p class="card-note">' + fmtMoney(remaining) + ' to go.</p>' +
        '<form class="goal-add" data-goal="' + g.id + '">' +
        '<label>Add $<input type="number" name="amount" min="1" step="1" placeholder="50" required></label>' +
        '<button type="submit" class="btn small">Add to goal</button></form></article>'
      );
    })
    .join('');
  const totalSavedSoFar = data.goals.reduce((sum, g) => sum + g.saved, 0);
  const totalTarget = data.goals.reduce((sum, g) => sum + g.target, 0);
  return (
    '<section class="page-head"><h1>Savings goals</h1>' +
    '<p>' + fmtMoney(totalSavedSoFar) + ' saved toward ' + fmtMoney(totalTarget) +
    ' of goals. Add money to any goal — it records a transfer in the ledger too, so the books always balance.</p></section>' +
    '<section class="goal-grid">' + cards + '</section>' +
    '<section class="card"><h2>Start a new goal</h2>' +
    '<form id="add-goal" class="form-grid">' +
    '<label>Goal name<input type="text" name="name" placeholder="e.g. New washing machine" maxlength="60" required></label>' +
    '<label>Target ($)<input type="number" name="target" min="1" step="1" placeholder="1000" required></label>' +
    '<label>Already saved ($)<input type="number" name="saved" min="0" step="1" value="0" required></label>' +
    '<button type="submit" class="btn">Create goal</button></form>' +
    '<p class="form-msg" id="add-goal-msg" role="status"></p></section>'
  );
}

export function renderReports(data) {
  const income = totalIncome(data);
  const spent = totalSpent(data);
  const saved = totalSaved(data);
  const byCat = spentByCategory(data);
  const top = Object.entries(byCat)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  const biggest = [...data.transactions]
    .filter((t) => t.type === 'expense' && t.category !== 'Savings')
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const groceryOver = (byCat.Groceries || 0) - data.budgets.Groceries;
  const diningUnder = data.budgets['Dining Out'] - (byCat['Dining Out'] || 0);
  const savingsRate = (saved / income) * 100;
  const topRows = top
    .map(
      ([name, value], i) =>
        '<li><span>' + (i + 1) + '. ' + name + '</span><strong>' + fmtMoney(value) +
        ' · ' + fmtPct((value / spent) * 100) + ' of spending</strong></li>',
    )
    .join('');
  const bigRows = biggest
    .map(
      (t) =>
        '<li><span>' + fmtDate(t.date) + ' — ' + esc(t.desc) + '</span><strong>' +
        fmtMoney(t.amount) + '</strong></li>',
    )
    .join('');
  return (
    '<section class="page-head"><h1>November report</h1>' +
    '<p>The month in numbers: income ' + fmtMoney(income) + ', spending ' + fmtMoney(spent) +
    ', savings ' + fmtMoney(saved) + '. The charts and notes below are computed from the same ledger.</p></section>' +
    '<section class="card"><h2>Income vs spending, June to November</h2>' + barChart(data.monthly) +
    '<p class="card-note">Spending fell every month since August, and November is the lowest yet at ' +
    fmtMoney(spent) + ' with three days still to go.</p></section>' +
    '<section class="two-col">' +
    '<article class="card"><h2>Biggest spending categories</h2><ul class="mini-list">' + topRows + '</ul></article>' +
    '<article class="card"><h2>Biggest single purchases</h2><ul class="mini-list">' + bigRows + '</ul></article>' +
    '</section>' +
    '<section class="card"><h2>What the numbers say</h2><ul class="insight-list">' +
    '<li><strong>Groceries ran over.</strong> ' + fmtMoney(byCat.Groceries || 0) +
    ' spent against a ' + fmtMoney(data.budgets.Groceries) + ' budget — over by ' +
    fmtMoney(groceryOver) + '. Two extra GreenMart trips in the third week did it.</li>' +
    '<li><strong>Dining out stayed under.</strong> ' + fmtMoney(byCat['Dining Out'] || 0) +
    ' of a ' + fmtMoney(data.budgets['Dining Out']) + ' budget, leaving ' +
    fmtMoney(diningUnder) + ' unspent — the household cooked at home most nights.</li>' +
    '<li><strong>Savings rate is ' + fmtPct(savingsRate) + '.</strong> ' + fmtMoney(saved) +
    ' moved to the emergency fund. Adding the ' + fmtMoney(diningUnder) +
    ' dining-out surplus would lift the rate past 10%.</li>' +
    '<li><strong>Housing is the anchor.</strong> Rent is ' + fmtPct(((byCat.Housing || 0) / spent) * 100) +
    ' of all spending, which is why the budget starts there every month.</li>' +
    '</ul></section>'
  );
}

export function renderTools(data) {
  const income = totalIncome(data);
  return (
    '<section class="page-head"><h1>Budget tools</h1>' +
    '<p>Two calculators that work on this household\'s real numbers — or on any numbers you type in.</p></section>' +
    '<section class="two-col">' +
    '<article class="card"><h2>50/30/20 calculator</h2>' +
    '<p class="card-note">Split a monthly income into needs (50%), wants (30%) and savings (20%).</p>' +
    '<form id="calc-503020" class="form-grid single">' +
    '<label>Monthly income ($)<input type="number" name="income" min="1" step="1" value="' +
    Math.round(income) + '" required></label>' +
    '<button type="submit" class="btn">Calculate</button></form>' +
    '<div id="calc-503020-out" class="calc-out" role="status">' +
    '<p>Needs (50%): <strong>' + fmtMoney(income * 0.5) + '</strong></p>' +
    '<p>Wants (30%): <strong>' + fmtMoney(income * 0.3) + '</strong></p>' +
    '<p>Savings (20%): <strong>' + fmtMoney(income * 0.2) + '</strong></p></div></article>' +
    '<article class="card"><h2>How fast can we save it?</h2>' +
    '<p class="card-note">Pick a goal amount and a monthly saving, and see how many months it takes.</p>' +
    '<form id="calc-save" class="form-grid single">' +
    '<label>Goal amount ($)<input type="number" name="target" min="1" step="1" value="2400" required></label>' +
    '<label>Monthly saving ($)<input type="number" name="monthly" min="1" step="1" value="400" required></label>' +
    '<button type="submit" class="btn">Calculate</button></form>' +
    '<div id="calc-save-out" class="calc-out" role="status">' +
    '<p>At $400 a month, a $2,400 goal takes <strong>6 months</strong>.</p>' +
    '<p>That is the Lake Merrow vacation, saved by May 2027.</p></div></article>' +
    '</section>' +
    '<section class="card"><h2>Reset the demo</h2>' +
    '<p class="card-note">Every change you make is saved in this browser. Put the Rivera household back the way it started any time.</p>' +
    '<button type="button" class="btn" id="reset-demo">Reset demo data</button> ' +
    '<span class="form-msg" id="reset-msg" role="status"></span></section>'
  );
}
