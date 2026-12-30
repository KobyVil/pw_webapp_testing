// Shared helpers for the signed-in pages.
const $ = (selector) => document.querySelector(selector);

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json' },
  });
  if (res.status === 401) {
    location.href = '/login.html';
    return new Promise(() => {}); // page is leaving
  }
  const data = res.status === 204 ? null : await res.json();
  return { ok: res.ok, status: res.status, data };
}

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.textContent = message;
  document.body.append(el);
  setTimeout(() => el.remove(), 3000);
}

// Draws the nav bar and returns the signed-in user.
async function initPage() {
  const { data: user } = await api('/me');
  const links = [['dashboard.html', 'Dashboard'], ['products.html', 'Products'], ['playground.html', 'Playground']];
  if (user.role === 'admin') links.push(['users.html', 'Users']);

  const nav = document.createElement('nav');
  nav.innerHTML =
    links.map(([href, text]) => `<a href="/${href}"${location.pathname === `/${href}` ? ' aria-current="page"' : ''}>${text}</a>`).join('') +
    `<span class="who" data-testid="current-user">${escapeHtml(user.username)} (${user.role})</span>` +
    '<button type="button" class="secondary">Log out</button>';
  nav.querySelector('button').onclick = async () => {
    await api('/logout', { method: 'POST' });
    location.href = '/login.html';
  };
  document.body.prepend(nav);
  return user;
}
