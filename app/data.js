// Seed data for the Alvarez household budget.
// All figures are realistic made-up numbers for November 2026. The app loads
// this seed on first visit and keeps any later edits in localStorage.

export const HOUSEHOLD = {
  name: 'The Alvarez Family',
  month: 'November 2026',
  members: 'Marta & Diego Alvarez, Sofia (9), Leo (6)',
  incomeSources: [
    { label: 'Marta — clinic nurse, salary', amount: 3400 },
    { label: 'Diego — delivery driver, pay', amount: 2000 },
  ],
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f6a', planned: 1650 },
  { id: 'groceries', label: 'Groceries', color: '#4d9e57', planned: 720 },
  { id: 'transport', label: 'Transport', color: '#d9930d', planned: 380 },
  { id: 'utilities', label: 'Utilities', color: '#5b7fa6', planned: 310 },
  { id: 'dining', label: 'Dining out', color: '#c65d4e', planned: 240 },
  { id: 'entertainment', label: 'Entertainment', color: '#8a6fb8', planned: 180 },
  { id: 'healthcare', label: 'Healthcare', color: '#3e8e8a', planned: 220 },
  { id: 'kids', label: 'Kids & school', color: '#b4763b', planned: 350 },
  { id: 'misc', label: 'Miscellaneous', color: '#7a7f85', planned: 150 },
];

// November 2026 expenses, newest first. Amounts in USD.
export const SEED_EXPENSES = [
  { id: 'e01', date: '2026-11-25', category: 'groceries', description: 'Weekly shop — GreenMart', amount: 142.60 },
  { id: 'e02', date: '2026-11-24', category: 'transport', description: 'Fuel — Shell, Diego van', amount: 48.20 },
  { id: 'e03', date: '2026-11-23', category: 'kids', description: 'Sofia ballet shoes', amount: 39.95 },
  { id: 'e04', date: '2026-11-22', category: 'dining', description: 'Pizza night — family', amount: 34.50 },
  { id: 'e05', date: '2026-11-21', category: 'entertainment', description: 'Cinema tickets x4', amount: 52.00 },
  { id: 'e06', date: '2026-11-20', category: 'groceries', description: 'Costco bulk run', amount: 186.40 },
  { id: 'e07', date: '2026-11-19', category: 'healthcare', description: 'Leo dentist check-up', amount: 65.00 },
  { id: 'e08', date: '2026-11-18', category: 'utilities', description: 'Electric bill — Nov', amount: 128.75 },
  { id: 'e09', date: '2026-11-17', category: 'transport', description: 'Bus passes — Marta', amount: 72.00 },
  { id: 'e10', date: '2026-11-15', category: 'groceries', description: 'Weekly shop — GreenMart', amount: 118.30 },
  { id: 'e11', date: '2026-11-14', category: 'misc', description: 'Hardware store — light bulbs', amount: 24.80 },
  { id: 'e12', date: '2026-11-13', category: 'dining', description: 'Lunch with Marta’s mum', amount: 41.20 },
  { id: 'e13', date: '2026-11-12', category: 'kids', description: 'Leo school trip fee', amount: 28.00 },
  { id: 'e14', date: '2026-11-11', category: 'healthcare', description: 'Pharmacy — vitamins', amount: 31.45 },
  { id: 'e15', date: '2026-11-10', category: 'transport', description: 'Fuel — Shell, family car', amount: 44.10 },
  { id: 'e16', date: '2026-11-09', category: 'groceries', description: 'Weekly shop — GreenMart', amount: 129.85 },
  { id: 'e17', date: '2026-11-08', category: 'entertainment', description: 'Streaming — Nov', amount: 15.99 },
  { id: 'e18', date: '2026-11-07', category: 'utilities', description: 'Water bill — Nov', amount: 64.30 },
  { id: 'e19', date: '2026-11-06', category: 'dining', description: 'Takeaway tacos', amount: 27.60 },
  { id: 'e20', date: '2026-11-05', category: 'kids', description: 'Sofia school books', amount: 46.75 },
  { id: 'e21', date: '2026-11-04', category: 'groceries', description: 'Farmers market', amount: 58.20 },
  { id: 'e22', date: '2026-11-03', category: 'misc', description: 'Birthday gift — Aunt Rosa', amount: 35.00 },
  { id: 'e23', date: '2026-11-02', category: 'transport', description: 'Car wash + parking', amount: 18.50 },
  { id: 'e24', date: '2026-11-01', category: 'housing', description: 'Rent — November', amount: 1650.00 },
  { id: 'e25', date: '2026-11-01', category: 'utilities', description: 'Internet — Nov', amount: 59.99 },
];

export const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', note: 'Six months of essentials, kept in a separate savings account.', target: 10000, saved: 6250, monthly: 400 },
  { id: 'g2', name: 'Family holiday', note: 'A week at the coast next summer — flights, stay and spending money.', target: 3200, saved: 1450, monthly: 250 },
  { id: 'g3', name: 'New car', note: 'Replace the 2011 hatchback before it gives up for good.', target: 15000, saved: 3800, monthly: 300 },
  { id: 'g4', name: 'Home deposit', note: 'Saving towards a deposit on a small three-bedroom house.', target: 25000, saved: 8200, monthly: 250 },
];

// Income vs spending for the last six months, in USD.
export const MONTH_HISTORY = [
  { month: 'Jun', income: 5400, spent: 4410 },
  { month: 'Jul', income: 5400, spent: 4685 },
  { month: 'Aug', income: 5550, spent: 4920 },
  { month: 'Sep', income: 5400, spent: 4355 },
  { month: 'Oct', income: 5400, spent: 4590 },
  { month: 'Nov', income: 5400, spent: 0 }, // Nov spent is computed live from expenses
];

export function seedState() {
  return {
    income: 5400,
    incomeSources: HOUSEHOLD.incomeSources.map((s) => ({ ...s })),
    categories: CATEGORIES.map((c) => ({ ...c })),
    expenses: SEED_EXPENSES.map((e) => ({ ...e })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    history: MONTH_HISTORY.map((h) => ({ ...h })),
  };
}
