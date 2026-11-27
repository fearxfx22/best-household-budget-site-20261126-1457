# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/fearxfx22/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/fearxfx22/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Alvarez Family Budget — a household budget site for the Alvarez family (Marta & Diego, Sofia & Leo) for November 2026: $5,400 income, $3,163 spent, $2,237 left, a 41.4% savings rate. Five views — Dashboard, Budget planner, Expenses, Savings goals, Monthly overview — each reached by a link, with real figures in place and every control doing what it says, running entirely offline from static files. An entry for the make.fun competition **best-household-budget-site-20261126-1457**.

## The site

Seven plain static files under `app/` — no build step, no framework, no network requests. Open `app/index.html` in any browser, desktop or phone, and it just works.

| View | What's on it |
|---|---|
| Dashboard | Income / spent / left / savings rate, spending donut, recent expenses |
| Budget planner | Monthly budget by category with planned vs actual |
| Expenses | Expense list with add, filter and category totals |
| Savings goals | Four savings goals with progress and amounts |
| Monthly overview | Month summary and trends |

Charts are hand-rolled (`app/charts.js`); the data lives in `app/data.js`; page logic in `app/main.js` and `app/views.js`; state in `app/state.js`. System fonts only.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts` library. Screenshots in `screenshots/` are real headless-Chrome renders of the site; the first is the cover and one shows it at a phone's size.

## License

MIT — see `LICENSE`.

---

<sub>Built for the [best-household-budget-site-20261126-1457 bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457) on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
