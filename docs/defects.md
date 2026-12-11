## Defect: Search results lose the price sort (DEF-01)

- **Where:** Toolshop home page, sort dropdown and search box.
- **Environment:** Chrome, Thu 10 Dec and Fri 11 Dec 2026, https://practicesoftwaretesting.com. The issue was also observed in GitHub Actions CI.
- **Steps to repeat:**
  1. Open the home page.
  2. Choose **Price (Low - High)** in the sort dropdown.
  3. Search for **"pliers"**.
  4. Check the prices of the products shown, in order.
- **Expected:** The search results should stay sorted from the lowest to the highest price. The dropdown still shows **Price (Low - High)** after searching, so I expect the results to follow that order. This is based on the sort dropdown and Assumption 17 in my test plan, which still needs confirmation from the product owner.
- **Actual:** Sorting works correctly when I select **Price (Low - High)** without searching. However, when I search for **"pliers"** afterwards, the dropdown still shows **Price (Low - High)** but the product prices are no longer in order. In one run, they appeared as $14.15, $12.01 and $14.24. This suggests that the issue happens when searching after sorting.
- **Evidence:**
  - Sorting without searching: `docs/evidence/DEF-01-sort-without-search.png` — products appear in the correct price order.
  ![Sorting without searching](evidence/DEF-01-sort-without-search.png)
  - Searching for "pliers" after sorting: `docs/evidence/DEF-01-search-breaks-sort.png` — the sort dropdown still shows Price (Low - High), but the product prices are no longer in order.
  ![Search breaks the sort](evidence/DEF-01-search-breaks-sort.png)
  - I also repeated TC-13a five times. The sort order was wrong in three runs and correct in two, so the issue is intermittent.
- **Severity:** High, because shoppers can get results in a different order from the one they selected. My release criteria treat this as a Hold. The issue is intermittent, so I have marked TC-13a with `test.fixme()` instead of treating it as a consistent expected failure. The product owner still needs to confirm Assumption 17.

## Defect: Price filter sometimes shows products above the maximum price (DEF-02)

- **Where:** Toolshop home page, price range slider.
- **Environment:** Chrome on my laptop (Thu 10 Dec 2026) and GitHub Actions CI (Fri 11 Dec 2026), https://practicesoftwaretesting.com.
- **Steps to repeat:**
  1. Open the home page.
  2. Set the price range to 0 to 5 using the slider.
  3. Read the price of every product shown.
- **Expected:** Every product shown costs between the minimum and the maximum, and both ends are included. This is based on the product owner's answers and my risk table.
- **Actual:** Sometimes the page still shows products above the maximum. In CI, with a range of 0 to 5, it showed Cross-head screws ($7.99), Nuts and bolts ($5.55), Screws ($6.25) and Tape Measure 7.5m ($7.23). On Thursday, with a range of 0 to 4, it showed M4 Nuts ($4.65) and Phillips Screwdriver ($4.92). The extra products stayed on screen until the test timed out. TC-06 passes most runs, so it is intermittent.
- **Evidence:** The failed CI run (https://github.com/chemtaii/qa-bootcamp-capstone-Daisy/actions/runs/48770946943) and the Thursday failure output from TC-06.
- **Severity:** High, because the shopper sees products outside the price they chose, and my release criteria treat this as a Hold. I could not confirm whether it is the product or the way my test moves the slider (one key press at a time), so I have not marked the test as an expected failure.