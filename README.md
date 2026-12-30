# Playwright web app testing

End-to-end tests in Playwright and TypeScript for a small local web app, built with the Page Object Model.

## Layout

| Folder | Contents |
|---|---|
| [`practice-app/`](practice-app/) | The app under test: static pages and a JSON API on Node, with in-memory data and no runtime dependencies |
| [`practice_app_testing/`](practice_app_testing/) | The test suite |

Inside `practice_app_testing/`:

| Folder | Contents |
|---|---|
| `pages/` | One page object per page |
| `blocks/` | Parts shared between pages or frames: the navigation header and the email form |
| `models/` | TypeScript types and enums for users and products |
| `tests/` | The specs |
| `consts.ts` | Base URL and test accounts |

## Run

Needs Node 18 or newer.

```bash
cd practice_app_testing
npm install
npx playwright install chromium
npm test
```

Playwright starts the app on http://localhost:4321, or reuses one already running there (except when `CI` is set).

| Command | What it does |
|---|---|
| `npm run test:headed` | Shows the browser |
| `npm run test:ui` | Opens UI mode |
| `npm run test:debug` | Steps through a test |
| `npm run report` | Opens the HTML report |
| `npm run typecheck` | Checks TypeScript types |

Run `npx playwright` commands from `practice_app_testing/`. From any other folder Playwright does not find the config, so there is no base URL.

## Coverage

27 tests, running in Chromium.

| Area | Tests | What is checked |
|---|---|---|
| Login | 3 | Admin and viewer sign in, locked account is rejected |
| Dashboard | 1 | Product counts, inventory value, logout |
| Products | 1 | Totals calculated from the rows of every pagination page |
| Product form | 7 | Add, edit, cancel, field validation, unknown id, viewer permission |
| Users | 3 | Admin list, viewer denied, signed-out redirect |
| Playground | 12 | Slow loading, dialogs, upload, download, drag and drop, hover, new tab, delayed button, iframe, shadow DOM |

## Design notes

- **One worker:** the app keeps its data in memory, so tests run one at a time.
- **Data reset:** the product form and CSV export tests call `POST /api/reset`.
- **Failures:** a trace and a screenshot are kept for each failed test.

The test accounts are fake and exist only in the local app.
