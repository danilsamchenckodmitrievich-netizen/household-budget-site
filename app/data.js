// app/data.js — the single source of truth for the Rowan household budget.
// Every view reads from here; main.js mutates this state (and saves it to
// localStorage) when the household adds, edits or deletes a transaction,
// marks a bill paid, or adds money to a savings goal.

export const HOUSEHOLD = {
  name: 'The Rowan Household',
  members: ['Maya Rowan', 'Tom Rowan', 'Juno Rowan (12)', 'Finn Rowan (9)'],
  home: 'Maple Street, Portland',
  currency: 'USD',
  month: '2026-11',
  months: ['2026-10', '2026-11'],
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f5e', icon: '⌂' },
  { id: 'groceries', label: 'Groceries', color: '#4a9e6d', icon: '◍' },
  { id: 'transport', label: 'Transport', color: '#3b7ea1', icon: '➤' },
  { id: 'utilities', label: 'Utilities', color: '#c98a2b', icon: '⚡' },
  { id: 'dining', label: 'Dining out', color: '#c65b4e', icon: '✦' },
  { id: 'kids', label: 'Kids & school', color: '#7a6bb5', icon: '✎' },
  { id: 'health', label: 'Health', color: '#4fa8a0', icon: '+' },
  { id: 'fun', label: 'Fun & leisure', color: '#d97a9e', icon: '♪' },
  { id: 'income', label: 'Income', color: '#2f6f5e', icon: '$' },
  { id: 'other', label: 'Other', color: '#8a8f98', icon: '•' },
];

export const categoryById = (id) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];

export const MONTH_BUDGETS = {
  '2026-11': [
    { category: 'housing', limit: 1850 },
    { category: 'groceries', limit: 720 },
    { category: 'transport', limit: 340 },
    { category: 'utilities', limit: 310 },
    { category: 'dining', limit: 260 },
    { category: 'kids', limit: 380 },
    { category: 'health', limit: 180 },
    { category: 'fun', limit: 220 },
  ],
  '2026-10': [
    { category: 'housing', limit: 1850 },
    { category: 'groceries', limit: 700 },
    { category: 'transport', limit: 340 },
    { category: 'utilities', limit: 290 },
    { category: 'dining', limit: 240 },
    { category: 'kids', limit: 350 },
    { category: 'health', limit: 180 },
    { category: 'fun', limit: 200 },
  ],
};

export const TRANSACTIONS = [
  // November 2026 — income
  { id: 't01', date: '2026-11-02', desc: 'Maya — salary, Northwind Studio', category: 'income', amount: 3850, kind: 'income' },
  { id: 't02', date: '2026-11-02', desc: 'Tom — salary, City Transit', category: 'income', amount: 3120, kind: 'income' },
  { id: 't03', date: '2026-11-14', desc: 'Tom — overtime, weekend shifts', category: 'income', amount: 410, kind: 'income' },
  { id: 't04', date: '2026-11-20', desc: 'Sold old bikes on the neighbourhood board', category: 'income', amount: 180, kind: 'income' },
  // November 2026 — spending
  { id: 't05', date: '2026-11-01', desc: 'Mortgage — Maple Street house', category: 'housing', amount: 1640, kind: 'expense' },
  { id: 't06', date: '2026-11-03', desc: 'Weekly shop — Green Market', category: 'groceries', amount: 148.20, kind: 'expense' },
  { id: 't07', date: '2026-11-04', desc: 'Bus passes — Maya & Tom', category: 'transport', amount: 96, kind: 'expense' },
  { id: 't08', date: '2026-11-05', desc: 'Electricity — October bill', category: 'utilities', amount: 112.40, kind: 'expense' },
  { id: 't09', date: '2026-11-07', desc: 'Pizza night — Corner Slice', category: 'dining', amount: 38.50, kind: 'expense' },
  { id: 't10', date: '2026-11-08', desc: 'Juno — violin lessons (November)', category: 'kids', amount: 120, kind: 'expense' },
  { id: 't11', date: '2026-11-10', desc: 'Weekly shop — Green Market', category: 'groceries', amount: 162.75, kind: 'expense' },
  { id: 't12', date: '2026-11-11', desc: 'Petrol — family car', category: 'transport', amount: 54.30, kind: 'expense' },
  { id: 't13', date: '2026-11-13', desc: 'Internet & phone', category: 'utilities', amount: 89, kind: 'expense' },
  { id: 't14', date: '2026-11-15', desc: 'Finn — football boots', category: 'kids', amount: 64.99, kind: 'expense' },
  { id: 't15', date: '2026-11-16', desc: 'Dentist check-up — Juno', category: 'health', amount: 85, kind: 'expense' },
  { id: 't16', date: '2026-11-17', desc: 'Weekly shop — Green Market', category: 'groceries', amount: 139.90, kind: 'expense' },
  { id: 't17', date: '2026-11-18', desc: 'Cinema — family film night', category: 'fun', amount: 46, kind: 'expense' },
  { id: 't18', date: '2026-11-21', desc: 'Water bill', category: 'utilities', amount: 58.20, kind: 'expense' },
  { id: 't19', date: '2026-11-22', desc: 'Birthday dinner — Grandma Rosa', category: 'dining', amount: 74.60, kind: 'expense' },
  { id: 't20', date: '2026-11-23', desc: 'Weekly shop — Green Market', category: 'groceries', amount: 128.40, kind: 'expense' },
  { id: 't21', date: '2026-11-24', desc: 'School trip — Finn, science museum', category: 'kids', amount: 32, kind: 'expense' },
  { id: 't22', date: '2026-11-25', desc: 'Library book sale + board game', category: 'fun', amount: 28.75, kind: 'expense' },
  { id: 't23', date: '2026-11-26', desc: 'Home insurance — monthly', category: 'housing', amount: 96, kind: 'expense' },
  { id: 't24', date: '2026-11-27', desc: 'Pharmacy — winter vitamins', category: 'health', amount: 23.40, kind: 'expense' },
  // October 2026 — a full earlier month for the month selector and reports
  { id: 't25', date: '2026-10-02', desc: 'Maya — salary, Northwind Studio', category: 'income', amount: 3850, kind: 'income' },
  { id: 't26', date: '2026-10-02', desc: 'Tom — salary, City Transit', category: 'income', amount: 3120, kind: 'income' },
  { id: 't27', date: '2026-10-01', desc: 'Mortgage — Maple Street house', category: 'housing', amount: 1640, kind: 'expense' },
  { id: 't28', date: '2026-10-06', desc: 'Weekly shop — Green Market', category: 'groceries', amount: 155.10, kind: 'expense' },
  { id: 't29', date: '2026-10-09', desc: 'Petrol — family car', category: 'transport', amount: 61.20, kind: 'expense' },
  { id: 't30', date: '2026-10-12', desc: 'Electricity — September bill', category: 'utilities', amount: 104.80, kind: 'expense' },
  { id: 't31', date: '2026-10-14', desc: 'Weekly shop — Green Market', category: 'groceries', amount: 171.45, kind: 'expense' },
  { id: 't32', date: '2026-10-18', desc: 'Juno — violin lessons (October)', category: 'kids', amount: 120, kind: 'expense' },
  { id: 't33', date: '2026-10-21', desc: 'Weekly shop — Green Market', category: 'groceries', amount: 149.60, kind: 'expense' },
  { id: 't34', date: '2026-10-25', desc: 'Family lunch — Riverside Café', category: 'dining', amount: 66.30, kind: 'expense' },
  { id: 't35', date: '2026-10-28', desc: 'Home insurance — monthly', category: 'housing', amount: 96, kind: 'expense' },
  { id: 't36', date: '2026-10-30', desc: 'Halloween costumes — Juno & Finn', category: 'fun', amount: 52.40, kind: 'expense' },
];

export const BILLS = [
  { id: 'b1', name: 'Mortgage', payee: 'Maple Street Bank', amount: 1640, due: '1st', autopay: true, paidNov: true, paidOct: true },
  { id: 'b2', name: 'Electricity', payee: 'City Power Co.', amount: 112.40, due: '5th', autopay: true, paidNov: true, paidOct: true },
  { id: 'b3', name: 'Internet & phone', payee: 'Northlink', amount: 89, due: '13th', autopay: true, paidNov: true, paidOct: true },
  { id: 'b4', name: 'Water', payee: 'City Water', amount: 58.20, due: '21st', autopay: false, paidNov: true, paidOct: true },
  { id: 'b5', name: 'Home insurance', payee: 'SafeHome Mutual', amount: 96, due: '26th', autopay: true, paidNov: true, paidOct: true },
  { id: 'b6', name: 'Streaming — films & music', payee: 'StreamBox', amount: 18.99, due: '9th', autopay: true, paidNov: true, paidOct: true },
  { id: 'b7', name: 'Gym — Maya & Tom', payee: 'Riverside Fitness', amount: 54, due: '15th', autopay: true, paidNov: false, paidOct: true },
  { id: 'b8', name: 'Violin lessons — Juno', payee: 'Ms. Alvarez', amount: 120, due: '8th', autopay: false, paidNov: true, paidOct: true },
];

export const GOALS = [
  { id: 'g1', name: 'Summer holiday — Oregon coast', target: 2400, saved: 1875, deadline: 'June 2027', note: '$85 a week from the fun budget keeps us on track.' },
  { id: 'g2', name: 'New family car fund', target: 6000, saved: 2340, deadline: 'December 2027', note: 'Selling the old bikes added $180 in November.' },
  { id: 'g3', name: 'Emergency cushion', target: 5000, saved: 4200, deadline: 'March 2027', note: 'Three months of essentials — almost there.' },
  { id: 'g4', name: 'Finn’s bike for Christmas', target: 320, saved: 320, deadline: 'December 2026', note: 'Done! Bought 24 November — $320 exactly.' },
];

export const TIPS = [
  { title: 'Groceries are $141 under budget', body: 'Four weekly shops came to $579 of a $720 limit. Keep the Sunday list and the midweek top-up, and the surplus can go to the holiday fund.' },
  { title: 'Dining out is creeping up', body: 'November dining is $113 of $260, but two of the three meals were celebrations. One takeaway a week, not two, saves about $90 a month.' },
  { title: 'The gym bill is still unpaid', body: 'Riverside Fitness ($54, due 15th) is the only November bill not marked paid. Tap “Mark paid” on the Bills page once it clears.' },
];
