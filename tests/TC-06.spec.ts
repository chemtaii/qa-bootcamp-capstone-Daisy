import { test, expect, type APIRequestContext } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { getWithRetry } from '../helpers/api';

type Product = { name: string; price: number };

// Reads every page of the product list from the API.
// The sort keeps the pages in a fixed order, so no product is skipped between pages.
// This is my expected-result source.
async function getAllProducts(request: APIRequestContext): Promise<{ products: Product[]; perPage: number }> {
    const products: Product[] = [];
    let perPage = 0;
    let lastPage = 1;

    for (let pageNumber = 1; pageNumber <= lastPage; pageNumber++) {
        const response = await getWithRetry(
            request,
            `https://api.practicesoftwaretesting.com/products?sort=name,asc&page=${pageNumber}`
        );

        const text = await response.text();
        expect(response.status(), `GET ${response.url()} returned: ${text}`).toBe(200);

        const body = JSON.parse(text);

        if (pageNumber === 1) {
            perPage = body.data.length;
            lastPage = body.last_page;
        }

        for (const item of body.data) {
            products.push({
                name: item.name,
                price: Number(item.price)
            });
        }
    }

    return { products, perPage };
}

// Finds a whole-number range inside the slider limits that matches
// a few products and fits on one page of results.
function chooseRange(
    prices: number[],
    lowest: number,
    highest: number,
    perPage: number
): { min: number; max: number } {
    for (let min = lowest; min <= highest; min++) {
        for (let max = min; max <= highest; max++) {
            const count = prices.filter(
                (price) => price >= min && price <= max
            ).length;

            if (count >= 3 && count <= perPage) {
                return { min, max };
            }

            if (count > perPage) {
                break;
            }
        }
    }

    throw new Error('No price range found that fits the catalogue');
}

/**
 * TC-06
 * Risk: The price filter may show products outside the selected range
 * or leave out products inside it.
 *
 * Expected behavior:
 * - Every product shown costs between the minimum and the maximum.
 * - No product with a price in the range is missing.
 *
 * Source: Brief (shoppers can narrow results by price range) and
 * Product owner's answers (both ends of the range are included).
 */
test('TC-06 Price range only shows products in the range', async ({ page, request }) => {
    test.setTimeout(120000);

    const { products, perPage } = await getAllProducts(request);

    const homePage = new HomePage(page);
    await homePage.goto();

    const { lowest, highest } = await homePage.getSliderLimits();

    const { min, max } = chooseRange(
        products.map((product) => product.price),
        lowest,
        highest,
        perPage
    );

    await homePage.setPriceRange(min, max);

    // The catalogue is shared and can change while the test runs,
    // so read the API again on each attempt and wait until the page matches it.
    // Prices are shown next to the names, so a failure says what each side saw.
    await expect(async () => {
        const latest = await getAllProducts(request);

        const expected = latest.products
            .filter((product) => product.price >= min && product.price <= max)
            .map((product) => `${product.name} ($${product.price})`)
            .sort();

        const shown = (await homePage.getProducts())
            .map((product) => `${product.name} ($${product.price})`)
            .sort();

        expect(shown, `Selected range: ${min} to ${max}`).toEqual(expected);
    }).toPass({ timeout: 20000 });

    const shown = await homePage.getProducts();

    for (const product of shown) {
        expect(product.price).toBeGreaterThanOrEqual(min);
        expect(product.price).toBeLessThanOrEqual(max);
    }
});