import { test, expect, type APIRequestContext } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

type Product = { name: string; price: number };

// Reads every page of the product list from the API.
// This is my expected-result source.
async function getAllProducts(request: APIRequestContext): Promise<{ products: Product[]; perPage: number }> {
    const products: Product[] = [];
    let perPage = 0;
    let lastPage = 1;

    for (let pageNumber = 1; pageNumber <= lastPage; pageNumber++) {
        const response = await request.get(
            `https://api.practicesoftwaretesting.com/products?page=${pageNumber}`,
            {
                headers: { Accept: 'application/json' },
                timeout: 15000
            }
        );

        expect(response.status()).toBe(200);

        const body = await response.json();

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

test('TC-06 Price range only shows products in the range', async ({ page, request }) => {
    test.setTimeout(60000);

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

    console.log(
        'Selected range:',
        min,
        max,
        'Slider values:',
        await homePage.minHandle.getAttribute('aria-valuenow'),
        await homePage.maxHandle.getAttribute('aria-valuenow')
    );

    // Expected result comes from the full API list, not from the filtered page.
    const expectedNames = products
        .filter((product) => product.price >= min && product.price <= max)
        .map((product) => product.name)
        .sort();

    // Wait until the displayed product names match the expected API results.
    await expect
        .poll(
            async () => (await homePage.getProducts())
                .map((product) => product.name)
                .sort(),
            { timeout: 15000 }
        )
        .toEqual(expectedNames);

    const shown = await homePage.getProducts();

    for (const product of shown) {
        expect(product.price).toBeGreaterThanOrEqual(min);
        expect(product.price).toBeLessThanOrEqual(max);
    }
});
