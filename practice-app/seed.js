// Fake test accounts and data. Restored by POST /api/reset (products only).
const users = [
  { username: 'admin', password: 'admin123', role: 'admin', locked: false },
  { username: 'viewer', password: 'viewer123', role: 'viewer', locked: false },
  { username: 'locked', password: 'locked123', role: 'viewer', locked: true },
];

const rows = [
  ['Wireless Mouse', 'Electronics', 24.99, 40], ['Mechanical Keyboard', 'Electronics', 89.5, 12],
  ['USB-C Hub', 'Electronics', 39, 0], ['4K Monitor', 'Electronics', 329, 7],
  ['Clean Code', 'Books', 33.5, 25], ['The Pragmatic Programmer', 'Books', 41, 18],
  ['Testing Handbook', 'Books', 27.75, 0], ['Desk Lamp', 'Home', 19.9, 60],
  ['Coffee Grinder', 'Home', 54, 9], ['Office Chair', 'Home', 189, 4],
  ['Building Blocks', 'Toys', 29.99, 33], ['Puzzle 1000', 'Toys', 14.5, 21],
];

const seedProducts = () =>
  rows.map(([name, category, price, stock], i) => ({ id: i + 1, name, category, price, stock, active: stock > 0 }));

module.exports = { users, seedProducts };
