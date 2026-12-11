import { test, expect } from '@playwright/test';
import { HomePage, SORT } from '../pages/HomePage';

function isAscending(values: number[]): boolean {
    return values.every((value, index) => index === 0 || values[index - 1] <= value);
}

function isDescending(values: number[]): boolean {
    return values.every((value, index) => index === 0 || values[index - 1] >= value);
}

/**
 * TC-11
 * Risk: Price sorting may display products in the opposite order from the selection.
 *
 * Expected behavior:
 * - Low to high: each price is the same or higher than the one before.
 * - High to low: each price is the same or lower than the one before.
 *
 * Source: Brief (shoppers can sort the results by price).
 */
test('TC-11 Price sort goes in the right direction', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();

    await homePage.sortBy(SORT.priceLowHigh);
    await expect
        .poll(async () => isAscending((await homePage.getProducts()).map((product) => product.price)), { timeout: 15000 })
        .toBe(true);

    await homePage.sortBy(SORT.priceHighLow);
    await expect
        .poll(async () => isDescending((await homePage.getProducts()).map((product) => product.price)), { timeout: 15000 })
        .toBe(true);

    // Guard against a list where every price is the same, which would pass either way.
    const prices = (await homePage.getProducts()).map((product) => product.price);
    expect(new Set(prices).size).toBeGreaterThan(1);
});