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