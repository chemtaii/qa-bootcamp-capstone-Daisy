# Release Recommendation – Toolshop 2.4

**Recommendation: Hold**

I would recommend holding release 2.4 for now because I found issues with sorting and price filtering that still need to be investigated.

I tested the live Toolshop website and API as a stand-in for release 2.4. I can't confirm that the live site is exactly the same as the release, so this recommendation depends on that being the case.

## What I tested

I focused on product search, category filtering, price filtering and sorting.

I created 15 test scenarios and automated seven using Playwright and TypeScript. I also did manual checks for some of the scenarios that I didn't automate.

The automated tests cover partial search, case-insensitive search, price filtering, category filtering, price boundaries and price sorting. I also have tests for sorting after searching and filtering, but these still need attention.

I checked full product search (TC-01), searches with no results and special characters (TC-04) and multiple category selection (TC-08) manually, and they all passed. The page also worked on a smaller screen. The results are recorded next to each scenario in [docs/test-plan.md](https://github.com/chemtaii/qa-bootcamp-capstone-Daisy/blob/main/docs/test-plan.md).

TC-02, TC-03, TC-07 and TC-10 passed every time I ran them, so I am confident that partial search, letter case, the category filter and the price boundaries work. TC-11 (price sort direction) passed most runs but failed once in CI.

## What I found

### DEF-01 – Sorting after searching

When I select Price (Low - High) and then search for a product, the results sometimes stop being sorted correctly. The dropdown still shows Price (Low - High), but the product prices are out of order.

I saw this in three out of five repeat runs of the automated test TC-13a. I saved screenshots showing the sorting before and after searching. The issue does not happen every time, so I still need to investigate it.

Evidence:

- DEF-01 screenshot, sorting without searching (the products are in price order):

  ![DEF-01: sorting without searching](evidence/DEF-01-sort-without-search.png)

- DEF-01 screenshot, after searching (the dropdown still says Price (Low - High) but the prices are out of order):

  ![DEF-01: search breaks the sort](evidence/DEF-01-search-breaks-sort.png)

- [Sorting test (TC-13)](https://github.com/chemtaii/qa-bootcamp-capstone-Daisy/blob/main/tests/TC-13.spec.ts)
- [Defect report](https://github.com/chemtaii/qa-bootcamp-capstone-Daisy/blob/main/docs/defects.md)

### DEF-02 – Price filtering

During automated testing, I selected a price range of $0–$5 and products costing more than $5 appeared in the results. I saw this on my laptop (a range of $0–$4 on Thursday) and in CI.

I checked it manually again using a range of $0–$6, and only products costing $6 or less appeared. I couldn't reproduce the issue during that manual check. That range was different from the ones that failed, so I haven't confirmed that it is consistently happening.

I still need to investigate why the automated test showed products outside the selected range. It could be the product, or the way my test moves the slider.

Evidence:

- [Price filter test (TC-06)](https://github.com/chemtaii/qa-bootcamp-capstone-Daisy/blob/main/tests/TC-06.spec.ts)
- [Failed CI run](https://github.com/chemtaii/qa-bootcamp-capstone-Daisy/actions/runs/48770946943)
- [Defect report](https://github.com/chemtaii/qa-bootcamp-capstone-Daisy/blob/main/docs/defects.md)

### TC-13b – Sorting after filtering

I also had an issue with the test for sorting after filtering. I couldn't confirm whether it was caused by the application or my test, so I haven't treated it as a confirmed defect.

## What I haven't tested

I haven't completed all 15 scenarios.

I still need to check:

- What happens when the minimum price is higher than the maximum price.
- Whether products with the same price or name always appear in the same order.
- Whether search, category and price filters work correctly when used together.

I also tried entering a long search term, but nothing happened and no error message appeared. I haven't confirmed what the expected behaviour should be.

Mobile layout and accessibility are also not confirmed requirements for this release.

## Why I recommend holding

I don't think I have enough evidence to recommend shipping yet.

The sorting issue could affect the order in which shoppers see products. The price filtering issue also needs more investigation because the automated test showed products outside the selected range, even though I couldn't reproduce it manually.

I also haven't completed all the important manual checks. These gaps mean I can't confidently say that search, filtering and sorting are working as expected.

Against my release criteria: I can't recommend shipping, because tests did not pass reliably in CI and two High defects are open. My Hold conditions are possibly met, because the price filter may show a product outside the range (DEF-02) and the sort may be lost after a search (DEF-01).

The biggest risk is that a shopper who sets a price range sees products above the maximum they chose. This was my highest-ranked risk. The latest CI result: [add result].

## What would change my mind

I would move to "Ship with known risks" if:

1. I find out that DEF-02 comes from my test and not the product, or the product owner accepts it.
2. TC-06, TC-11 and TC-13 pass several times in a row in CI.
3. The product owner confirms that the sort should stay after a search (Assumption 17), and DEF-01 is fixed or accepted.
4. The remaining manual checks pass.

If DEF-01 or DEF-02 is confirmed as a product problem and not fixed, the recommendation stays Hold.

## What needs to happen next

1. Investigate DEF-01 and check why the sorting issue is not reproduced consistently.
2. Investigate DEF-02 and rerun the price filter checks with suitable test data.
3. Complete the remaining important manual checks.
4. Confirm the expected behaviour for the assumptions that are still unresolved.
5. Rerun the tests and check the latest CI results.
6. Update this recommendation once I have the results.