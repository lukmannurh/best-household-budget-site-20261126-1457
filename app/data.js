// data.js — the Rivera household's budget data and the store that keeps it.
//
// Everything the site shows comes from here: one demo month (November 2026)
// with real, consistent figures. The store loads from localStorage when the
// household has made changes, and falls back to the seed below otherwise.

export const CATEGORIES = [
  'Housing',
  'Groceries',
  'Dining Out',
  'Transport',
  'Utilities',
  'Entertainment',
  'Health',
  'Shopping',
  'Subscriptions',
  'Savings',
];

export const CATEGORY_COLORS = {
  Housing: '#1e5c46',
  Groceries: '#7a9b3f',
  'Dining Out': '#c05a2e',
  Transport: '#3e7ca6',
  Utilities: '#d9a441',
  Entertainment: '#8a5a9e',
  Health: '#c94f6d',
  Shopping: '#5a6b7c',
  Subscriptions: '#a9803e',
  Savings: '#2e7d6b',
};

const STORE_KEY = 'hearth-ledger-v1';

// The demo household: Maya and Daniel Rivera, two incomes, one month of
// everyday spending. Every figure below is used by the dashboard, the
// budgets, the goals and the reports, so the pages always agree.
export const SEED = {
  household: 'Rivera household',
  monthLabel: 'November 2026',
  month: '2026-11',
  members: ['Maya', 'Daniel'],
  income: [
    { source: 'Maya — salary, Northside Clinic', amount: 3150, date: '2026-11-02' },
    { source: 'Daniel — contract work, Brightline Studio', amount: 2090, date: '2026-11-15' },
  ],
  budgets: {
    Housing: 1450,
    Groceries: 620,
    'Dining Out': 220,
    Transport: 310,
    Utilities: 260,
    Entertainment: 150,
    Health: 180,
    Shopping: 200,
    Subscriptions: 85,
  },
  transactions: [
    { id: 't01', date: '2026-11-01', desc: 'Rent — Maple Court, Apt 4B', category: 'Housing', amount: 1450, type: 'expense' },
    { id: 't02', date: '2026-11-01', desc: 'Internet — Fiber 200', category: 'Utilities', amount: 65, type: 'expense' },
    { id: 't03', date: '2026-11-02', desc: 'Maya — salary, Northside Clinic', category: 'Income', amount: 3150, type: 'income' },
    { id: 't04', date: '2026-11-02', desc: 'Groceries — GreenMart', category: 'Groceries', amount: 148.2, type: 'expense' },
    { id: 't05', date: '2026-11-03', desc: 'Electric bill — City Power', category: 'Utilities', amount: 112.4, type: 'expense' },
    { id: 't06', date: '2026-11-04', desc: 'Bus pass — November', category: 'Transport', amount: 48, type: 'expense' },
    { id: 't07', date: '2026-11-05', desc: 'Coffee and pastries — Corner Cafe', category: 'Dining Out', amount: 18.5, type: 'expense' },
    { id: 't08', date: '2026-11-06', desc: 'Groceries — GreenMart', category: 'Groceries', amount: 96.75, type: 'expense' },
    { id: 't09', date: '2026-11-07', desc: 'Movie night — Grand Cinema', category: 'Entertainment', amount: 34, type: 'expense' },
    { id: 't10', date: '2026-11-08', desc: 'Fuel — Route 9 station', category: 'Transport', amount: 42, type: 'expense' },
    { id: 't11', date: '2026-11-09', desc: 'Pharmacy — cold medicine', category: 'Health', amount: 28.9, type: 'expense' },
    { id: 't12', date: '2026-11-10', desc: 'Lunch with coworkers — Deli Lane', category: 'Dining Out', amount: 24.6, type: 'expense' },
    { id: 't13', date: '2026-11-11', desc: 'Water bill — City Water', category: 'Utilities', amount: 38.2, type: 'expense' },
    { id: 't14', date: '2026-11-12', desc: 'Groceries — Market Square', category: 'Groceries', amount: 132.4, type: 'expense' },
    { id: 't15', date: '2026-11-13', desc: "Kids' shoes — Footsteps", category: 'Shopping', amount: 56, type: 'expense' },
    { id: 't16', date: '2026-11-14', desc: 'Streaming bundle — movies and music', category: 'Subscriptions', amount: 24.99, type: 'expense' },
    { id: 't17', date: '2026-11-15', desc: 'Daniel — contract work, Brightline Studio', category: 'Income', amount: 2090, type: 'income' },
    { id: 't18', date: '2026-11-15', desc: 'Dinner — Bella Trattoria', category: 'Dining Out', amount: 68.4, type: 'expense' },
    { id: 't19', date: '2026-11-16', desc: 'Fuel — Route 9 station', category: 'Transport', amount: 45, type: 'expense' },
    { id: 't20', date: '2026-11-17', desc: 'Groceries — GreenMart', category: 'Groceries', amount: 121.3, type: 'expense' },
    { id: 't21', date: '2026-11-18', desc: 'Gym — Riverside Fitness', category: 'Health', amount: 35, type: 'expense' },
    { id: 't22', date: '2026-11-19', desc: 'School supplies — Paper Trail', category: 'Shopping', amount: 42.8, type: 'expense' },
    { id: 't23', date: '2026-11-20', desc: 'Takeout — Thai Orchid', category: 'Dining Out', amount: 31.75, type: 'expense' },
    { id: 't24', date: '2026-11-21', desc: 'Phone plan — Maya and Daniel', category: 'Utilities', amount: 45, type: 'expense' },
    { id: 't25', date: '2026-11-22', desc: 'Groceries — Market Square', category: 'Groceries', amount: 108.6, type: 'expense' },
    { id: 't26', date: '2026-11-23', desc: 'Concert tickets — The Hollows', category: 'Entertainment', amount: 78, type: 'expense' },
    { id: 't27', date: '2026-11-24', desc: 'Fuel — Route 9 station', category: 'Transport', amount: 40, type: 'expense' },
    { id: 't28', date: '2026-11-25', desc: 'Groceries — GreenMart', category: 'Groceries', amount: 87.45, type: 'expense' },
    { id: 't29', date: '2026-11-26', desc: 'Dentist copay — Bright Smile', category: 'Health', amount: 60, type: 'expense' },
    { id: 't30', date: '2026-11-27', desc: 'Winter jackets — North Outlet', category: 'Shopping', amount: 129.99, type: 'expense' },
    { id: 't31', date: '2026-11-27', desc: 'Transfer to emergency fund', category: 'Savings', amount: 400, type: 'expense' },
  ],
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4150, note: 'Three months of essentials, for the unexpected.' },
    { id: 'g2', name: 'Family vacation — Lake Merrow', target: 2400, saved: 1180, note: 'A week by the lake next summer, cabin included.' },
    { id: 'g3', name: 'New car down payment', target: 8000, saved: 2300, note: 'Replacing the old sedan before winter 2027.' },
  ],
  // Six months of totals for the trend chart. November is the month in
  // progress, so its spending is the total so far.
  monthly: [
    { month: 'Jun', income: 5240, spent: 4380 },
    { month: 'Jul', income: 5240, spent: 4120 },
    { month: 'Aug', income: 5240, spent: 4590 },
    { month: 'Sep', income: 5240, spent: 3980 },
    { month: 'Oct', income: 5240, spent: 4210 },
    { month: 'Nov', income: 5240, spent: 3213.23 },
  ],
  upcomingBills: [
    { date: '2026-12-01', desc: 'Rent — Maple Court, Apt 4B', amount: 1450 },
    { date: '2026-12-01', desc: 'Internet — Fiber 200', amount: 65 },
    { date: '2026-12-05', desc: 'Electric bill — City Power', amount: 110 },
    { date: '2026-12-18', desc: 'Gym — Riverside Fitness', amount: 35 },
    { date: '2026-12-21', desc: 'Phone plan — Maya and Daniel', amount: 45 },
  ],
};

function cloneSeed() {
  return JSON.parse(JSON.stringify(SEED));
}

export function loadData() {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return cloneSeed();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return cloneSeed();
    return parsed;
  } catch (err) {
    return cloneSeed();
  }
}

export function saveData(data) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(data));
  } catch (err) {
    // Private mode or a full store: the site keeps working in memory.
  }
}

export function resetData() {
  try {
    window.localStorage.removeItem(STORE_KEY);
  } catch (err) {
    // Nothing stored, nothing to clear.
  }
  return cloneSeed();
}

// --- Totals the pages share, so no page disagrees with another -----------

export function totalIncome(data) {
  return data.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent(data) {
  return data.transactions
    .filter((t) => t.type === 'expense' && t.category !== 'Savings')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSaved(data) {
  return data.transactions
    .filter((t) => t.type === 'expense' && t.category === 'Savings')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(data) {
  const out = {};
  for (const name of CATEGORIES) out[name] = 0;
  for (const t of data.transactions) {
    if (t.type !== 'expense' || t.category === 'Savings') continue;
    if (out[t.category] === undefined) out[t.category] = 0;
    out[t.category] += t.amount;
  }
  return out;
}

export function budgetTotal(data) {
  return Object.values(data.budgets).reduce((sum, v) => sum + v, 0);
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
