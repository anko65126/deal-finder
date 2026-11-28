[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/anko65126/deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/anko65126/deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# DealLedger — Black Friday deals, checked

DealLedger is a Black Friday deal finder with a strict house rule: **no deal goes on the board unless its price was actually read** — at the store's own product page, or in a named deals guide — during the sale. Every card shows the product, the store, the sale price, the usual price, the computed discount, a link to the store, the time the price was checked, and where it was read.

Each deal also carries an honest verdict with its evidence. Verdicts follow one rule, applied in code: a **True deal** is 40% or more off, or a price a tracker called an all-time low; a **Solid deal** is 20–39% off; anything under 20% is labelled a **Modest cut**, however loudly it is advertised. Detail pages put the whole check on the record — both prices, the saving, the source, the check time, any conditions (like a price that applies to one colorway only), and the same product's price at other stores when one was reported.

The board holds 17 deals checked on Nov 28, 2026 across Amazon, Best Buy, Target and Walmart: audio, TVs, computers, phones and tablets, wearables and smart home, gaming, and home. Search, category chips, store and discount filters, a "True deals only" toggle and five sort orders (including a board score that blends discount, dollars saved and verdict) all run locally in the browser.

## Run it

The site is plain static files — no build step, no dependencies, nothing loaded over the network.

```sh
node serve.ts            # serves app/ at http://localhost:8080
# or open app/index.html in a browser directly
```

To produce the hand-in (copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/data.js` — the deals, each with its source and check time recorded
- `app/logic.js` — discount math, the verdict rule, the board score, filtering and sorting
- `app/render.js` — board cards, the stats strip and the detail view
- `app/app.js` — hash routing (`#/`, `#/?cat=…`, `#/deal/<id>`) and control wiring
- `app/style.css` — the ledger look, including the phone layout
- `main.ts` / `serve.ts` — the hand-in program and a local static server
- `vendor/makefun-frontend.ts` — the make.fun dossier library, vendored unchanged

---

Entered in [make.fun's Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01) — more bounties like it at [make.fun](https://make.fun/?ref=m2a7shmr&campaign=black-friday-deal-finder-01).
