# Revenue Ledger

An MVP revenue aggregator: fetches sales from three branches, merges products
that appear in more than one branch (summing revenue), and renders a
sortable, filterable ledger table with a live total.

## Why it looks like a receipt

Three branches' tills are being rolled up into one master ledger, so the UI
leans into that: a perforated receipt header, monospace tabular numerals for
aligned currency, dashed rule lines, and an ink-stamped **TOTAL** badge that
updates as you filter.

## Setup

```bash
npm install   # no dependencies to install — included for parity with the brief
npm test      # runs the automated test suite in watch mode (node --test --watch)
npm start     # serves the app at http://localhost:3000/
```

Only Node.js is required. There is no build step: React and ReactDOM are
loaded from the unpkg CDN as UMD production builds, and the app itself is
plain JavaScript (`React.createElement`, no JSX/Babel).

To run tests once (CI mode) instead of watch mode:

```bash
npm run test:ci
```

## Project structure

```
index.html        entry point (loads React/ReactDOM from CDN, then app.js)
app.js            UI: fetches branches, renders the table, search, and total
logic.mjs         pure functions: merge/aggregate, filter, sum, formatNumber
logic.test.mjs    Node's built-in test runner (node:test) — no npm packages
serve.mjs         zero-dependency static file server used by `npm start`
api/branch1.json  sample branch data
api/branch2.json
api/branch3.json
```

`logic.mjs` is a plain ES module imported by both the browser app and the
Node test file, so the tests exercise the exact code that ships.

## Implementation notes

- **Fetching**: `app.js` requests all three branch JSON files in parallel
  with `fetch`/`Promise.all` and waits for all of them before rendering the
  table (no partial rendering, per the brief).
- **Merging**: `mergeAndAggregate` sums revenue for every occurrence of a
  product name, whether repeated within one branch's file or across
  different branches, then sorts alphabetically (case-insensitive) with
  `localeCompare`.
- **Filtering**: `filterProducts` does a case-insensitive substring match on
  product name. The result count and the total both recompute from the
  filtered list, so the total always reflects what's on screen.
- **formatNumber**: the brief references a provided `formatNumber` helper
  that wasn't included with this task description, so `logic.mjs` defines
  one — GBP currency formatting with thousands separators and 2 decimal
  places via `Intl.NumberFormat`, e.g. `formatNumber(1234.5) → "£1,234.50"`.
  If you have the original helper, swap it in directly; call sites are
  isolated to `app.js`.
- **No external npm libraries**: the only third-party code is React and
  ReactDOM themselves, loaded via `<script>` tags from the CDN, since the
  brief calls this a "React-based" app. Everything else — the dev server,
  the test runner — uses only Node's standard library.

## Deploying (GitHub + a live link)

Because there's no build step, this ships as static files, so GitHub Pages
is the fastest route to a live link:

```bash
git init
git add .
git commit -m "Revenue ledger MVP"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main

# Enable Pages: repo Settings → Pages → Source: "Deploy from a branch"
# → Branch: main → /(root). GitHub will publish it at:
# https://<your-username>.github.io/<your-repo>/
```

Any other static host (Netlify, Vercel, Cloudflare Pages) works the same
way — just point it at the repo root with no build command.
