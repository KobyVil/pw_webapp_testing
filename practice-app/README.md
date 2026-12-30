# Playwright practice app

A local web app with no runtime dependencies (Node 18+). Data lives in memory.

## Run

```bash
npm start
```

Open http://localhost:4321.

## Test

```bash
npm install
npx playwright install chromium
npm test
```

`playwright.config.ts` starts the app for you. Starter tests are in `tests/smoke.spec.ts`.

## Test accounts

| Username | Password | Behaviour |
|---|---|---|
| admin | admin123 | Full access |
| viewer | viewer123 | Read only, no Users page |
| locked | locked123 | Login rejected |

## Pages

| Page | What to practise |
|---|---|
| `/login.html` | Forms, error messages, disabled button |
| `/dashboard.html` | Auto-waiting on delayed content |
| `/products.html` | Table, debounced search, filter, sort, pagination, modal, toast |
| `/product-form.html` (`?id=1` to edit) | Inputs, select, checkbox, validation |
| `/users.html` | Role-based access |
| `/playground.html` | Dialogs, upload, download, drag and drop, hover, new tab, iframe, shadow DOM, slow API |

## API

Sign in with `POST /api/login` `{username, password}`. It sets a session cookie and also returns a token for `Authorization: Bearer <token>`.

| Method | Path | Notes |
|---|---|---|
| POST | `/api/reset` | Restores products; no sign-in needed |
| POST | `/api/logout` | |
| GET | `/api/me`, `/api/stats`, `/api/slow` | `slow` takes 1–3 s |
| GET | `/api/users` | Admin only |
| GET | `/api/products` | `search`, `category`, `sort`, `dir`, `page`, `size` |
| GET | `/api/products/:id` | |
| POST / PUT / DELETE | `/api/products[/:id]` | Admin only; 400 returns `errors` per field |

## Exercises

Easy
1. All login cases: empty fields, wrong password, locked account, logout.
2. Sort products by price and assert the order of the whole page.
3. Walk every pagination page and count 12 products.

Medium

4. Sign in once in a setup project and reuse `storageState` for both roles.
5. Move selectors into Page Objects and provide them through fixtures.
6. Create data through the API, then verify and delete it in the UI.
7. Playground: one test per widget.

Advanced

8. Use `page.route` to fake an empty list, a 500 error and a slow response. How does the UI behave? (The app has gaps here: report them as bugs.)
9. API tests for every endpoint, including 401, 403, 404 and 400.
10. Make the suite parallel-safe without `/api/reset`, then raise `workers`.
11. Add visual snapshots and an accessibility check.
