# QA Bootcamp Week 2 Starter

This is the starting point for Week 2 of the QA bootcamp. During the week you will use it to practise:

- TypeScript
- Playwright (UI testing)
- Postman (API testing)
- The Toolshop REST API

There are no tests in this repo. You will write them during the week.

## Prerequisites

Install these before you start:

- [Node.js](https://nodejs.org/) (the current LTS version)
- [Git](https://git-scm.com/)
- [VS Code](https://code.visualstudio.com/)

## Setup

Run these steps in order from a terminal.

1. Clone the repo and open the folder:

   ```bash
   git clone <repo-url>
   cd qa-bootcamp-week2-starter
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Install the Chromium browser for Playwright:

   ```bash
   npx playwright install chromium
   ```

4. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   `.env` already contains the Toolshop website URL (`TOOLSHOP_URL`) and the Toolshop API URL (`TOOLSHOP_API_URL`). Only change them if your trainer gives you different URLs.

5. Check that your setup works:

   ```bash
   npm run check
   ```

   This sends a GET request to the Toolshop API's `/products` endpoint (no login needed). If everything is set up correctly, it prints your Node version, the HTTP status (200), the number of products, and a last line that says `PASS`.

> **Warning:** never commit `.env`. It is where your own settings and, later in the course, your secrets (keys, tokens, passwords) live. It is listed in `.gitignore` so Git ignores it. Do not remove it from there.

## Folders

| Folder     | What it is for |
|------------|----------------|
| `tests/`   | Your Playwright tests. It is empty for now; you will add tests during the week. |
| `scripts/` | Helper scripts. `check.ts` checks your setup and is run by `npm run check`. |

## Scripts

- `npm run check`: checks your `.env` and that you can reach the Toolshop API.
- `npm test`: runs the Playwright tests in `tests/`.

# Toolshop capstone: product search, filter and sort

Automated tests and test documents for the product search, filter and sort feature of the Toolshop (https://practicesoftwaretesting.com), tested as the QA for release 2.4. Tests are written in TypeScript with Playwright.

## How to run the tests

```
npm ci
npx playwright install chromium
npm test
```

The tests use the live Toolshop website and API, so they need an internet connection. If the site is slow, a test can time out. That is an environment problem, so run it again.

## What the suite covers

| Test | What it checks | Type |
| --- | --- | --- |
| TC-02 | Partial search returns the products with that text in the name | API |
| TC-03 | Search gives the same results in any letter case | API |
| TC-06 | The price range only shows products in the range | UI |
| TC-07 | The category filter only shows products from that category | UI |
| TC-10 | Minimum and maximum price are both included | API |
| TC-11 | Price sort goes in the right direction | UI |

The tests read the current catalogue from the API on each run. They don't hard-code product names, prices or counts.

## What the suite doesn't cover

- TC-13 (sort stays after searching or filtering): the test is written but marked `test.fixme()`. The search part did not fail on every run, and the category part failed in my last runs. I haven't worked out yet whether that is the product or my test.
- Scenarios marked "No (skipped)" in the Automate column of `docs/test-plan.md` (TC-01, TC-04, TC-05, TC-08, TC-09, TC-12, TC-14, TC-15).
- Multiple category selection, an invalid price range, equal prices or names, maximum search length, response time, and mobile and accessibility. The product owner hasn't decided these, or I check them by hand.
- Pagination, other than checking that sorting applies across pages.

## Known defects (expected failures)

| Defect | Test | What happens |
| --- | --- | --- |
| DEF-01 | TC-13 | After sorting by price, searching loses the sort. The dropdown still says Price (Low - High) but the results are not in price order. It happened in 3 of 5 repeat runs, so it is intermittent. |
| DEF-02 | TC-06 | The price filter sometimes shows products above the maximum price. Intermittent, cause not confirmed. |

No test is marked `test.fail()` at the moment. DEF-01 did not happen on every run, so I could not call it repeatable, and I marked TC-13 `test.fixme()` instead. See `docs/defects.md`.

## Documents

- `docs/test-plan.md`: scope, assumptions, risks, scenarios and release criteria
- `docs/defects.md`: defect reports
- `docs/release-recommendation.md`: ship, hold or ship with known risks
- `docs/ai-log.md`: how I used AI