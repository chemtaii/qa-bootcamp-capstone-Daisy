import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { getCatalogue } from '../helpers/catalogue';

/**
 * TC-07
 * Risk: The category filter may show products that do not belong to the selected category.
 *
 * Expected behavior:
 * - Every product shown belongs to the selected category.
 * - No product of that category is missing.
 *
 * Source: Brief (shoppers can narrow results by category), Assumption 6.
 */
test('TC-07 Category filter only shows products from that category', async ({ page, request }) => {
    test.setTimeout(120000);

    const category = 'Pliers';

    const homePage = new HomePage(page);
    await homePage.goto();
    await homePage.selectCategory(category);

    // The catalogue is shared and can change, so read the API again on each attempt.
    await expect(async () => {
        const { products, perPage } = await getCatalogue(request);

        const expectedNames = products
            .filter((product) => product.category === category)
            .map((product) => product.name)
            .sort();

        expect(expectedNames.length, `No products found in category ${category}`).toBeGreaterThan(0);
        expect(expectedNames.length, 'Category does not fit on one page').toBeLessThanOrEqual(perPage);

        const shownNames = (await homePage.getProducts())
            .map((product) => product.name)
            .sort();

        expect(shownNames).toEqual(expectedNames);
    }).toPass({ timeout: 30000 });
});