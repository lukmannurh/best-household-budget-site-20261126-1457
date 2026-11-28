// app.js — routing and wiring. Reads the hash, renders the section, and
// makes every form and button on the page do what it says.

import {
  loadData,
  nextId,
  resetData,
  saveData,
} from './data.js';
import { fmtMoney } from './format.js';
import {
  renderBudgets,
  renderDashboard,
  renderGoals,
  renderReports,
  renderTools,
  renderTransactions,
} from './views.js';

let store = loadData();
let txFilter = 'All';

const view = document.getElementById('view');
const navLinks = [...document.querySelectorAll('.mainnav a')];

function route() {
  const hash = window.location.hash || '#/';
  const parts = hash.replace(/^#\/?/, '').split('/');
  const page = parts[0] || '';
  navLinks.forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === page);
  });
  if (page === 'transactions') view.innerHTML = renderTransactions(store, txFilter);
  else if (page === 'budgets') view.innerHTML = renderBudgets(store);
  else if (page === 'goals') view.innerHTML = renderGoals(store);
  else if (page === 'reports') view.innerHTML = renderReports(store);
  else if (page === 'tools') view.innerHTML = renderTools(store);
  else view.innerHTML = renderDashboard(store);
  window.scrollTo(0, 0);
}

function rerender() {
  saveData(store);
  route();
}

// --- Transaction form ------------------------------------------------------

function handleAddTx(form) {
  const data = new FormData(form);
  const date = String(data.get('date') || '').slice(0, 10);
  const desc = String(data.get('desc') || '').trim();
  const category = String(data.get('category') || 'Groceries');
  const amount = Number(data.get('amount'));
  const type = data.get('type') === 'income' ? 'income' : 'expense';
  const msg = document.getElementById('add-tx-msg');
  if (!date || !desc || !(amount > 0)) {
    if (msg) msg.textContent = 'Please fill in the date, a description and an amount over $0.';
    return;
  }
  store.transactions.push({
    id: nextId('t', store.transactions),
    date,
    desc,
    category: type === 'income' ? 'Income' : category,
    amount,
    type,
  });
  rerender();
  const again = document.getElementById('add-tx-msg');
  if (again) again.textContent = 'Added ' + desc + ' — ' + fmtMoney(amount) + '.';
}

// --- Editing and deleting --------------------------------------------------

function handleEdit(id) {
  const tx = store.transactions.find((t) => t.id === id);
  if (!tx) return;
  const amount = window.prompt('New amount for "' + tx.desc + '" ($):', String(tx.amount));
  if (amount === null) return;
  const parsed = Number(amount);
  if (!(parsed > 0)) {
    window.alert('That amount does not work — it has to be a number over $0.');
    return;
  }
  tx.amount = Math.round(parsed * 100) / 100;
  rerender();
}

function handleDelete(id) {
  const tx = store.transactions.find((t) => t.id === id);
  if (!tx) return;
  if (!window.confirm('Delete "' + tx.desc + '" (' + fmtMoney(tx.amount) + ')?')) return;
  store.transactions = store.transactions.filter((t) => t.id !== id);
  rerender();
}

// --- Budgets, goals and calculators ----------------------------------------

function handleBudgetEdit(form, category) {
  const amount = Number(new FormData(form).get('amount'));
  if (!(amount >= 0)) return;
  store.budgets[category] = Math.round(amount);
  rerender();
}

function handleGoalAdd(form, goalId) {
  const amount = Number(new FormData(form).get('amount'));
  const goal = store.goals.find((g) => g.id === goalId);
  if (!goal || !(amount > 0)) return;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  store.transactions.push({
    id: nextId('t', store.transactions),
    date: '2026-11-28',
    desc: 'Transfer to ' + goal.name,
    category: 'Savings',
    amount: Math.round(amount * 100) / 100,
    type: 'expense',
  });
  rerender();
}

function handleAddGoal(form) {
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  const target = Number(data.get('target'));
  const saved = Number(data.get('saved'));
  const msg = document.getElementById('add-goal-msg');
  if (!name || !(target > 0) || !(saved >= 0)) {
    if (msg) msg.textContent = 'Give the goal a name and a target over $0.';
    return;
  }
  store.goals.push({
    id: nextId('g', store.goals),
    name,
    target: Math.round(target),
    saved: Math.round(saved),
    note: 'Added by the household.',
  });
  rerender();
  const again = document.getElementById('add-goal-msg');
  if (again) again.textContent = 'Goal "' + name + '" created.';
}

function handleCalc503020(form) {
  const income = Number(new FormData(form).get('income'));
  const out = document.getElementById('calc-503020-out');
  if (!out || !(income > 0)) return;
  out.innerHTML =
    '<p>Needs (50%): <strong>' + fmtMoney(income * 0.5) + '</strong></p>' +
    '<p>Wants (30%): <strong>' + fmtMoney(income * 0.3) + '</strong></p>' +
    '<p>Savings (20%): <strong>' + fmtMoney(income * 0.2) + '</strong></p>';
}

function handleCalcSave(form) {
  const data = new FormData(form);
  const target = Number(data.get('target'));
  const monthly = Number(data.get('monthly'));
  const out = document.getElementById('calc-save-out');
  if (!out || !(target > 0) || !(monthly > 0)) return;
  const months = Math.ceil(target / monthly);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const span =
    years > 0
      ? years + ' year' + (years > 1 ? 's' : '') + (rest ? ' and ' + rest + ' months' : '')
      : months + ' month' + (months > 1 ? 's' : '');
  out.innerHTML =
    '<p>At ' + fmtMoney(monthly) + ' a month, a ' + fmtMoney(target) +
    ' goal takes <strong>' + months + ' months</strong>.</p>' +
    '<p>That is ' + span + ' of steady saving.</p>';
}

// --- Global wiring -----------------------------------------------------------

view.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  if (form.id === 'add-tx') handleAddTx(form);
  else if (form.id === 'add-goal') handleAddGoal(form);
  else if (form.id === 'calc-503020') handleCalc503020(form);
  else if (form.id === 'calc-save') handleCalcSave(form);
  else if (form.dataset.budget) handleBudgetEdit(form, form.dataset.budget);
  else if (form.dataset.goal) handleGoalAdd(form, form.dataset.goal);
});

view.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const editId = target.dataset.edit;
  const deleteId = target.dataset.delete;
  const filter = target.dataset.filter;
  if (editId) handleEdit(editId);
  else if (deleteId) handleDelete(deleteId);
  else if (filter) {
    txFilter = filter;
    route();
  } else if (target.id === 'reset-demo') {
    if (!window.confirm('Reset the demo back to the Rivera household as it started?')) return;
    store = resetData();
    txFilter = 'All';
    rerender();
    const msg = document.getElementById('reset-msg');
    if (msg) msg.textContent = 'Demo data restored.';
  }
});

window.addEventListener('hashchange', route);
route();
