import { test, expect, type APIRequestContext } from '@playwright/test';
import { HomePage } from '../pages/HomePage';

// Define the structure of a product.
type Product = { name: string; price: number };

// Reads every page of the product list from the API.
// This is my expected-result source.
async function getAllProducts(request: APIRequestContext): Promise<{ products: Product[]; perPage: number }> {
    const products: Product[] = [];
    let perPage = 0;
    let lastPage = 1;

    // Loop through all API pages until the last page is reached.
    for (let pageNumber = 1; pageNumber <= lastPage; pageNumber++) {

        // Send a GET request to retrieve products from the current page.
        const response = await request.get(
            `https://api.practicesoftwaretesting.com/products?page=${pageNumber}`,
            {
                headers: { Accept: 'application/json' },
                timeout: 15000
            }
        );

        // Verify that the API request was successful.
        expect(response.status()).toBe(200);

        // Read the response body as JSON.
        const body = await response.json();

        // Get the pagination information from the first API response.
        if (pageNumber === 1) {
            perPage = body.data.length;
            lastPage = body.last_page;
        }

        // Add each product's name and price to the products array.
        for (const item of body.data) {
            products.push({
                name: item.name,
                price: Number(item.price)
            });
        }
    }

    // Return the complete product list and the number of products per page.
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

    // Try different minimum and maximum price combinations.
    for (let min = lowest; min <= highest; min++) {
        for (let max = min; max <= highest; max++) {

            // Count how many products fall within the selected range.
            const count = prices.filter(
                (price) => price >= min && price <= max
            ).length;

            // Return the first range containing at least 3 products
            // and no more than the number of products on one page.
            if (count >= 3 && count <= perPage) {
                return { min, max };
            }

            // Stop checking higher maximum values if the range is too large.
            if (count > perPage) {
                break;
            }
        }
    }

    // Throw an error if no suitable range can be found.
    throw new Error('No price range found that fits the catalogue');
}

// TC-06: Verify that the price filter only displays products within the selected range.
test('TC-06 Price range only shows products in the range', async ({ page, request }) => {

    // Increase the overall test timeout to allow for API requests and UI updates.
    test.setTimeout(60000);

    // Get the complete product catalogue and pagination information from the API.
    const { products, perPage } = await getAllProducts(request);

    // Initialise the homepage page object and navigate to the homepage.
    const homePage = new HomePage(page);
    await homePage.goto();

    // Get the minimum and maximum allowed slider values.
    const { lowest, highest } = await homePage.getSliderLimits();

    // Dynamically choose a price range based on the API product prices.
    const { min, max } = chooseRange(
        products.map((product) => product.price),
        lowest,
        highest,
        perPage
    );

    // Apply the selected price range using the UI sliders.
    await homePage.setPriceRange(min, max);

    // Log the selected range and actual slider values for debugging.
    console.log(
        'Selected range:',
        min,
        max,
        'Slider values:',
        await homePage.minHandle.getAttribute('aria-valuenow'),
        await homePage.maxHandle.getAttribute('aria-valuenow')
    );

    // Expected result comes from the full API list, not from the filtered page.
    // Keep only products whose prices are within the selected range.
    const expectedNames = products
        .filter((product) => product.price >= min && product.price <= max)
        .map((product) => product.name)
        .sort();

    // Wait until the displayed product names match the expected API results.
    // Poll repeatedly because the UI needs time to update after applying the filter.
    await expect
        .poll(
            async () => (await homePage.getProducts())
                .map((product) => product.name)
                .sort(),
            { timeout: 15000 }
        )
        .toEqual(expectedNames);

    // Get the products currently displayed after filtering.
    const shown = await homePage.getProducts();

    // Verify that every displayed product is within the selected price boundaries.
    for (const product of shown) {
        expect(product.price).toBeGreaterThanOrEqual(min);
        expect(product.price).toBeLessThanOrEqual(max);
    }
});