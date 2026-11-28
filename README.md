# Rowan Household Budget

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/danilsamchenckodmitrievich-netizen/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/danilsamchenckodmitrievich-netizen/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

A working household budget site for an invented family — the Rowans of Maple Street — built for the
make.fun competition **“Make the best household budget site”** (`best-household-budget-site-20261126-1457`).

## What it does

- **Dashboard** — income vs spending, money left over, bills still to pay, a donut chart of where the
  money went, the budgets closest to their limit, and the latest transactions.
- **Transactions** — add a transaction (it updates every total and chart at once), delete one, filter by
  category, search by description, and sort by date or amount.
- **Budget** — monthly limits per category with progress bars; amber over 80%, red over the limit.
- **Bills & subscriptions** — every regular bill with its due day and autopay status; mark bills paid.
- **Savings goals** — four goals with targets, deadlines and progress bars; add money to a goal.
- **Reports** — income vs spending by month (October vs November 2026) and spending by category,
  drawn as canvas charts, plus three plain-language lessons from the month.

Everything is original: own design, text and names. All figures are the Rowan household's own
October/November 2026 budget, held in one source of truth (`app/data.js`). Changes are saved in the
browser's local storage only; nothing leaves the browser and nothing is fetched from the network.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Open it in desktop Chrome or on a phone. There is no build step: `app/` is plain static files
(`index.html`, `style.css`, `main.js`, `views.js`, `charts.js`, `data.js`).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with
`vendor/makefun-frontend.ts`.

## Screenshots

`shots.json` lists the four screenshots in `screenshots/`: the dashboard and transactions on desktop
(1280×800), the budget page on desktop, and the dashboard on a phone (390×844).
