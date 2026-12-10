import { test, expect } from '@playwright/test';
import { HomePage, SORT } from '../pages/HomePage';
import { getCatalogue, type CatalogueProduct } from '../helpers/catalogue';

function isAscending(values: number[]): boolean {
    return values.every((value, index) => index === 0 || values[index - 1] <= value);
}

function isDescending(values: number[]): boolean {
    return values.every((value, index) => index === 0 || values[index - 1] >= value);
}

function namesAreAtoZ(names: string[]): boolean {
    const lower = names.map((name) => name.toLowerCase());
    return lower.every((name, index) => index === 0 || lower[index - 1] <= name);
}

// Picks a search word from the catalogue that matches 3 to 9 products.
function pickSearchWord(products: CatalogueProduct[]): string {
    for (const product of products) {
        const word = product.name.split(' ')[0];
        if (word.length < 4) {
            continue;
        }
        const matches = products.filter((item) => item.name.toLowerCase().includes(word.toLowerCase())).length;
        if (matches >= 3 && matches <= 9) {
            return word;
        }
    }
    throw new Error('No search word found that matches 3 to 9 products');
}

/**
 * TC-13
 * Risk: The sort may stop working when a shopper searches or filters after sorting.
 *
 * Expected behavior:
 * - The results stay sorted the way the shopper chose.
 * - Changing the direction after a filter updates the results and keeps the filter.
 *
 * Source: Assumption 17 (not confirmed by the product owner).
 */
test('TC-13 Sort stays after searching or filtering', async ({ page, request }) => {
    test.setTimeout(120000);

    const { products } = await getCatalogue(request);
    const word = pickSearchWord(products);
    const category = 'Pliers';
    const categoryNames = products
        .filter((product) => product.category === category)
        .map((product) => product.name)
        .sort();

    const homePage = new HomePage(page);

    await test.step('Sort by price, then search', async () => {
        await homePage.goto();
        await homePage.sortBy(SORT.priceLowHigh);
        await homePage.searchFor(word);

        await expect
            .poll(async () => {
                const shown = await homePage.getProducts();
                return shown.length > 1 && isAscending(shown.map((product) => product.price));
            })
            .toBe(true);
    });

    await test.step('Sort by name, then select a category', async () => {
        await homePage.goto();
        await homePage.sortBy(SORT.nameAscending);
        await homePage.selectCategory(category);

        await expect
            .poll(async () => {
                const shown = await homePage.getProducts();
                return shown.length > 1 && namesAreAtoZ(shown.map((product) => product.name));
            })
            .toBe(true);
    });

    await test.step('Filter, then change the sort direction', async () => {
        await homePage.goto();
        await homePage.sortBy(SORT.priceLowHigh);
        await homePage.selectCategory(category);

        // Wait until the category filter has been applied before changing the direction.
        await expect
            .poll(async () => (await homePage.getProducts()).map((product) => product.name).sort())
            .toEqual(categoryNames);

        await homePage.sortBy(SORT.priceHighLow);

        await expect(async () => {
            const prices = (await homePage.getProducts()).map((product) => product.price);
            expect(prices.length).toBeGreaterThan(1);
            expect(
                isDescending(prices),
                `Prices shown after switching to Price (High - Low): ${prices.join(', ')}`
            ).toBe(true);
        }).toPass({ timeout: 15000 });

        // The filter is still applied after the sort direction changed.
        const shownNames = (await homePage.getProducts()).map((product) => product.name).sort();
        expect(shownNames).toEqual(categoryNames);
    });
});