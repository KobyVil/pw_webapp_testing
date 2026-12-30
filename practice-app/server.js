// Zero-dependency practice app server: static pages + JSON API, in-memory data.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { users, seedProducts } = require('./seed');

const PORT = Number(process.env.PORT) || 4321;
const PUBLIC = path.join(__dirname, 'public');
const CATEGORIES = ['Electronics', 'Books', 'Home', 'Toys'];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

let products, nextId;
const sessions = new Map(); // token -> user

function reset() {
  products = seedProducts();
  nextId = products.length + 1;
}
reset();

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}') || {}); } catch { resolve({}); }
    });
  });
}

function token(req) {
  const bearer = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (bearer) return bearer;
  return /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie || '')?.[1];
}

function validate(p) {
  const errors = {};
  if (typeof p.name !== 'string' || p.name.trim().length < 3) errors.name = 'Name must be at least 3 characters';
  if (!CATEGORIES.includes(p.category)) errors.category = 'Choose a category';
  if (!(Number(p.price) > 0)) errors.price = 'Price must be greater than 0';
  if (p.stock === '' || !Number.isInteger(Number(p.stock)) || Number(p.stock) < 0) errors.stock = 'Stock must be a whole number, 0 or more';
  return errors;
}

const clean = (p) => ({
  name: p.name.trim(),
  category: p.category,
  price: Number(p.price),
  stock: Number(p.stock),
  active: Boolean(p.active),
});

function listProducts(res, query) {
  const search = (query.get('search') || '').toLowerCase();
  const category = query.get('category');
  const sort = ['name', 'price', 'stock', 'id'].includes(query.get('sort')) ? query.get('sort') : 'id';
  const dir = query.get('dir') === 'desc' ? -1 : 1;
  const size = Math.max(1, Number(query.get('size')) || 5);

  const found = products
    .filter((p) => p.name.toLowerCase().includes(search) && (!category || p.category === category))
    .sort((a, b) => dir * (sort === 'name' ? a.name.localeCompare(b.name) : a[sort] - b[sort]));
  const pages = Math.max(1, Math.ceil(found.length / size));
  const page = Math.min(Math.max(1, Number(query.get('page')) || 1), pages);
  send(res, 200, { items: found.slice((page - 1) * size, page * size), total: found.length, page, pages });
}

async function api(req, res, url) {
  const route = `${req.method} ${url.pathname}`;

  if (route === 'POST /api/reset') { reset(); return send(res, 204); }

  if (route === 'POST /api/login') {
    const { username, password } = await readBody(req);
    const user = users.find((u) => u.username === username && u.password === password);
    if (!user) return send(res, 401, { error: 'Invalid username or password' });
    if (user.locked) return send(res, 423, { error: 'This account is locked' });
    const id = crypto.randomUUID();
    const profile = { username: user.username, role: user.role };
    sessions.set(id, profile);
    return send(res, 200, { token: id, user: profile }, { 'Set-Cookie': `session=${id}; Path=/; HttpOnly; SameSite=Lax` });
  }

  const user = sessions.get(token(req));
  if (!user) return send(res, 401, { error: 'Not signed in' });

  if (route === 'POST /api/logout') {
    sessions.delete(token(req));
    return send(res, 204, undefined, { 'Set-Cookie': 'session=; Path=/; Max-Age=0' });
  }
  if (route === 'GET /api/me') return send(res, 200, user);
  if (route === 'GET /api/users') {
    if (user.role !== 'admin') return send(res, 403, { error: 'Admins only' });
    return send(res, 200, users.map(({ password, ...rest }) => rest));
  }
  if (route === 'GET /api/stats') {
    return send(res, 200, {
      total: products.length,
      active: products.filter((p) => p.active).length,
      outOfStock: products.filter((p) => p.stock === 0).length,
      value: Number(products.reduce((sum, p) => sum + p.price * p.stock, 0).toFixed(2)),
    });
  }
  if (route === 'GET /api/slow') {
    return setTimeout(() => send(res, 200, { message: 'Data loaded' }), 1000 + Math.random() * 2000);
  }
  if (route === 'GET /api/products') return listProducts(res, url.searchParams);

  const id = Number(/^\/api\/products\/(\d+)$/.exec(url.pathname)?.[1]);
  const existing = products.find((p) => p.id === id);
  if (id && !existing) return send(res, 404, { error: 'Product not found' });
  if (req.method === 'GET' && existing) return send(res, 200, existing);

  const writing = route === 'POST /api/products' || (existing && ['PUT', 'DELETE'].includes(req.method));
  if (!writing) return send(res, 404, { error: 'Not found' });
  if (user.role !== 'admin') return send(res, 403, { error: 'Admins only' });

  if (req.method === 'DELETE') {
    products = products.filter((p) => p.id !== id);
    return send(res, 204);
  }
  const body = await readBody(req);
  const errors = validate(body);
  if (Object.keys(errors).length) return send(res, 400, { errors });
  if (req.method === 'PUT') return send(res, 200, Object.assign(existing, clean(body)));
  const created = { id: nextId++, ...clean(body) };
  products.push(created);
  send(res, 201, created);
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) return api(req, res, url);

  const name = url.pathname === '/' ? 'login.html' : path.basename(url.pathname);
  fs.readFile(path.join(PUBLIC, name), (err, content) => {
    if (err) { res.writeHead(404); return res.end('Page not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(name)] || 'text/plain' });
    res.end(content);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`Practice app: http://localhost:${PORT}`));
