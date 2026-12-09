# Test Plan

## 1. Scope

Testing will cover the product search, filtering and sorting functionality.

- **Product search:** Verify that search results match the search term, partial product names return relevant results, and changing the letter case does not affect the results.
- **Category filtering:** Verify that displayed products belong to the selected category and that selecting multiple categories produces the expected results.
- **Price filtering:** Verify that displayed products fall within the selected price range.
- **Sorting:** Verify that products are sorted correctly by name (A–Z and Z–A) and price (ascending and descending).
- **Combined functionality:** Verify that sorting continues to work correctly when a shopper searches for products or applies a filter after sorting.

## 2. Exclusions

The following areas are outside the scope of this feature:

- User registration and login: not part of search, filter or sort.
- Shopping cart, checkout and payment: not part of search, filter or sort.
- Creating, editing or deleting products: the tests only read data, and I can't change the product.
- Category and price filters together (Assumption 8) and clearing filters (Assumption 11): lower risk than the cases I chose, so I only check them during exploratory testing.
- Out-of-stock products (Assumptions 12 to 14): the catalogue may not have any, so I check them by hand if I find some.
- Default order (Assumption 15): the product owner hasn't defined it yet.
- UI and API consistency (Assumption 18): not a separate test. I compare the two only where a scenario needs it.
- Pagination (Assumption 19): not in my top risks, and I have one day to build the tests.
- Search length limit (Assumption 20): no limit is given in the brief.
- Response time (Assumption 21): the brief gives no threshold, so performance is not a pass or fail criterion.

## 3. Assumptions

1. Product search should be case-insensitive.
2. Searching with part of a product name should return products whose names contain the search term.
3. Searching for a product that does not exist should display an appropriate no-results message.
4. An empty or whitespace-only search should display all available products.
5. Special characters in search terms should not cause errors or unexpected results.
6. A product can belong to one or more categories.
7. Selecting multiple categories should return products according to the intended category-selection rule.
8. Applying category and price filters together should return products that satisfy both criteria.
9. The minimum and maximum price boundaries should be inclusive.
10. An invalid price range should be prevented or display an appropriate validation message.
11. Clearing filters should restore the unfiltered product results.
12. Out-of-stock products should remain visible in search results unless otherwise specified.
13. Out-of-stock products should follow the same category and price filtering rules as other products.
14. Stock availability should not affect the selected sorting order.
15. Products should initially appear in the application's defined default order.
16. Products with equal names or prices should follow a consistent ordering rule.
17. The selected sorting order should remain applied when a shopper searches or applies a filter.
18. The UI and API should return consistent results when given equivalent search, filtering and sorting criteria.
19. Pagination should return products across pages without missing or repeating results.
20. Search terms should be accepted within an agreed input-length limit.
21. Search, filtering and sorting should return results within an acceptable response time.
22. Search, filtering and sorting should use current catalogue data rather than fixed product counts or IDs.

## 4. Risks

| Risk | Likelihood | Impact | Why | A test idea |
| --- | --- | --- | --- | --- |
| Price filtering displays products outside the selected price range | High | High | This could mislead shoppers by showing products that aren’t in the price range selected | Set a minimum and maximum price and check that all displayed products fall within that range |
| Search results contain products whose names don't match the search term | Medium | High | The search becomes less useful because the shopper sees products that they weren’t even looking for | Search for "pliers" and check that all returned products have "pliers" in their names |
| Partial product searches return irrelevant products or miss relevant ones | Medium | High | The shoppers may not find what they’re looking for if they only remember part of the name or type part of the name | Search using part of a product name, such as "ham" and check that products containing that term are displayed |
| Category filtering displays products outside the selected category | Medium | High | The shoppers will see products that don’t belong in the category they selected which defeats the purpose of narrowing down the search | Select the Hand Tools category and check that all displayed products belong to that category. Select the Pliers subcategory and verify that the results only contain products belonging to it |
| Applying multiple category filters produces incorrect results | Medium | High | Shoppers may get results that don't match the categories they selected which could make filtering unreliable | Select multiple categories and verify that products outside the selected categories are not displayed |
| Sorting stops working correctly when a shopper searches or applies a filter after sorting | Medium | High | Shoppers may have to sort the products again or may end up with results that aren't arranged in the order they want | Sort products by price and then search for a product. Check that the search results remain sorted by price. Sort products by name and then select a category. Check that the filtered results remain sorted by name. Sort products by price, apply a filter, then change the sorting direction and check that the results update correctly |
| Search results differ depending on uppercase or lowercase letters. | Medium | Medium | Shoppers might not get the same results just because they typed the search term using different letter cases | Search for "Pliers", “PLIERS” and “pliers” and check whether the same products are returned for each search |
| Price sorting displays products in the opposite order from the selection | Medium | Medium | Shoppers may struggle to find the cheapest or most expensive products first | Select price ascending and check that products are arranged from the lowest to the highest price. Select price descending and check that products are arranged from the highest to the lowest price |
| Name sorting displays products in the opposite alphabetical order from the selection | Medium | Medium | Shoppers may have difficulty finding products when they expect them to be arranged alphabetically in a particular direction | Select A–Z and check that products are arranged alphabetically from A to Z. Select Z–A and check that products are arranged alphabetically from Z to A. |

## 5. Scenarios

| ID | Requirement | Type | Scenario | Steps | Expected result | Source | UI or API | Automate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Search | Positive | Search results match the search term | 1. Search for a word from a product name that is in the catalogue, for example "pliers". 2. Read every product name in the results. | Every product shown has the search word in its name. | Brief, Assumption 2 | UI | No |
| TC-02 | Search | Positive | Partial search finds the right products | 1. Get the full product list. 2. Search for part of a name, for example "ham". 3. Compare the results with the products in the full list whose names contain "ham". | The results show all the products with "ham" in the name, and no others. | Assumption 2 | API | Yes |
| TC-03 | Search | Positive | Search works the same in any letter case | 1. Search "Pliers". 2. Search "PLIERS". 3. Search "pliers". 4. Compare the three results. | All three searches return the same products. | Assumption 1 | API | Yes |
| TC-04 | Search | Negative | Search with a term that should find nothing | 1. Search for a word that is not a product, for example "zzqxv". 2. Search for special characters, one at a time: %, &, ' and \<script>. | No products are shown and a no-results message appears for the nonexistent term. Special characters do not cause an error or break the page. | Assumption 3, Assumption 5 | UI | No |
| TC-05 | Search | Boundary | Empty or space-only search | 1. Submit the search box with nothing in it. 2. Submit it with only spaces. 3. Compare each result with the full product list. | Both show all the available products. | Assumption 4 | UI | No |
| TC-06 | Filter | Positive | Price range only shows products in the range | 1. Get the full product list. 2. Pick two prices from products in the catalogue, one low and one high. 3. Set them as the minimum and maximum price. 4. Check the price of every product shown and compare the results with the full product list. | Every product shown costs between the minimum and the maximum, and no product with a price in the range is missing. | Brief, Assumption 9 | UI | Yes |
| TC-07 | Filter | Positive | Category filter only shows products from that category | 1. Select the Hand Tools category and check every product shown. 2. Clear it, select the Pliers subcategory and check again. | Every product belongs to the category or subcategory I selected. | Brief, Assumption 6 | UI | Yes |
| TC-08 | Filter | Positive | Selecting more than one category | 1. Select two categories. 2. Check the category of every product shown. | Every product belongs to the expected category or categories according to the agreed multiple-selection behavior. No unrelated product is shown. | Assumption 6, Assumption 7 | UI | No |
| TC-09 | Filter | Negative | Minimum price is higher than maximum price | 1. Enter a minimum of 100 and a maximum of 10. 2. Apply the filter. | The filter is stopped or a clear validation message is shown. The page does not show a wrong list as if it worked. | Assumption 10 | UI | No |
| TC-10 | Filter | Boundary | Minimum and maximum price are included | 1. Pick one product from the catalogue and note its price. 2. Set both the minimum and the maximum to that price. 3. Check the results. | That product is shown, and every product shown has exactly that price. | Assumption 9 | API | Yes |
| TC-11 | Sort | Positive | Price sort goes in the right direction | 1. Sort by price from low to high and read the prices in order. 2. Sort from high to low and read them again. | Low to high: each price is the same or higher than the one before. High to low: each price is the same or lower. | Brief | UI | Yes |
| TC-12 | Sort | Positive | Name sort goes in the right direction | 1. Sort by name A to Z and read the names in order. 2. Sort Z to A and read them again. | A to Z follows alphabetical order. Z to A follows reverse alphabetical order. | Brief | UI | No |
| TC-13 | Sort | Positive | Sort stays after searching or filtering | 1. Sort by price from low to high. 2. Search for a product and check the order. 3. Sort by name A to Z, then select a category and check the order. 4. Sort by price from low to high, apply a filter, then change the sorting direction and check the order. | The results stay sorted the way I chose, without picking the sort again. Changing the sorting direction after applying a filter also updates the results correctly. | Assumption 17 | UI | Yes |
| TC-14 | Sort | Negative | Sorting when there are no results | 1. Search for a word that is not a product, for example "zzqxv". 2. Change the sort option. | No products are shown with a no-results message. There is no error and the page still works. | Assumption 3 | UI | No |
| TC-15 | Sort | Boundary | Products with the same price or name | 1. Sort by price. 2. Find products that have the same price. 3. Reload and sort again two or three times. 4. Check the order of those products each time. | Products with the same price or name always appear in the same order, if a consistent tie-breaking order is required. | Assumption 16 | API | No |

## 6. Test data and environment

### Where I will test

- I will use the live Toolshop website for UI tests and the live Toolshop API at `api.practicesoftwaretesting.com` for API tests.
- The live site stands in for release 2.4 because I can't test a release candidate. My recommendation only holds if the live site matches the release.
- UI tests run in Chromium with Playwright in TypeScript. I run them on my laptop and in GitHub Actions on every push and pull request to main.
- I have no source code and I can't change the product.

### Test data

| Test data | What I need it for |
| --- | --- |
| Existing product names | Testing full and partial product searches |
| Search terms with different letter cases | Checking whether search results remain the same regardless of letter case |
| A search term that does not match any product | Testing searches with no matching results |
| Special characters such as %, &, ' and `<script>` | Checking how search handles special characters |
| An empty search and a search with only spaces | Testing empty searches |
| Existing product categories and subcategories | Testing category filtering |
| Two available categories | Testing multiple category selection |
| Product prices from the current catalogue | Testing price filtering and sorting |
| One low and one high price taken from real products | Testing price range filtering (TC-06) |
| The price of one real product taken from the API at the start of each run | Testing minimum and maximum price boundaries (TC-10) |
| A minimum price higher than the maximum price, for example 100 and 10 | Testing an invalid price range (TC-09) |
| Products with equal prices or names, if available | Testing consistent sorting order (TC-15) |

- I will read the product list from the API at the start of each run. All prices, names and categories I use come from this list, so I never hard-code a product count, a price or a product ID.
- I will record the date and time of testing so I can refer to the catalogue data used during each run.
- No login or account is needed. The tests only read data and don't create, change or delete anything, so there is nothing to clean up.

### Environment risks

- The catalogue changes during the week, so a test must not depend on one fixed product.
- The Toolshop is a public site. If it is slow or down, I treat the failure as an environment problem and run the test again later. I don't report it as a product defect.
- Before I report any failure, I decide if it is the product, my test or the environment.

## 7. Release criteria

### How I rate a defect

- **High:** The shopper sees wrong products, products are missing, or search, filter or sort is broken or gives an error.
- **Medium:** The feature works but is confusing or inconsistent.
- **Low:** Small things that don't change what the shopper sees or can do.

### Ship

I would recommend shipping when:

- All automated UI and API tests pass in CI and from a fresh clone.
- All manual checks are done.
- No High or Medium defect is open.
- The Product Owner's answers match my assumptions, or I have updated the plan where they don't.

### Ship with known risks

I would recommend shipping with known risks when:

- No High-impact defects are open.
- The open defects are Medium or Low, written down with their effect on the shopper, and the Product Owner has seen the list.
- The remaining issues do not prevent shoppers from using search, filtering or sorting correctly.
- For example, products with equal prices or names appear in a different order each time (TC-15), or the validation message for an incorrect price range is unclear (TC-09).

### Hold

I would recommend holding the release if any one of these is true:

- The price filter shows a product outside the selected range or leaves out a product inside it (TC-06, TC-10).
- The category filter shows a product from outside the selected category or categories (TC-07, TC-08).
- Search shows a product whose name does not contain the term or misses a product whose name does (TC-01, TC-02, TC-03).
- Sorting by price or name goes in the wrong direction, or the sort is lost after a search or filter (TC-11, TC-12, TC-13).
- Search, filter or sort gives an error or breaks the page (TC-04, TC-09, TC-14).
- The Product Owner's answers show that the feature should work differently from the live site, and the difference affects what shoppers see.
- Important test scenarios cannot be completed because of application or environment issues.
- I can't tell if a failure is caused by the product, my test or the environment, and it affects one of the important areas above.

### Known risks and limitations

- The product catalogue may change during testing, so I will use the current catalogue rather than fixed product counts or IDs.
- Some expected behaviors, including multiple category selection and sorting products with equal prices or names, still need confirmation from the Product Owner.
- The brief says results should be quick but does not give an exact acceptable response time. I cannot use performance as a release pass/fail criterion until a threshold is agreed.
- I am testing the live Toolshop website and API as a stand-in for release 2.4. If I can't be sure that the live site matches the release, I will give a conditional recommendation instead of a plain ship.