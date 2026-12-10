import { test, expect, type APIRequestContext } from '@playwright/test';

type ApiProduct = { id: string; name: string; price: number };

// Reads every page of a product request, so a product on page 2 is not missed.
async function getAllPages(request: APIRequestContext, query: string): Promise<ApiProduct[]> {
    const products: ApiProduct[] = [];
    let lastPage = 1;

    for (let pageNumber = 1; pageNumber <= lastPage; pageNumber++) {
        const response = await request.get(
            `https://api.practicesoftwaretesting.com/products?${query}&page=${pageNumber}`,
            {
                headers: { Accept: 'application/json' },
                timeout: 15000
            }
        );

        if (!response.ok()) {
            const errorBody = await response.text();

            throw new Error(
                `Request failed: ${response.status()} ${response.statusText()}\n` +
                `URL: ${response.url()}\n` +
                `Response: ${errorBody}`
            );
        }

        expect(response.status()).toBe(200);

        const body = await response.json();
        lastPage = body.last_page;

        for (const item of body.data) {
            products.push({
                id: item.id,
                name: item.name,
                price: Number(item.price)
            });
        }
    }

    return products;
}

/**
 * TC-10
 * Risk: The price filter may leave out a product priced exactly at the
 * selected minimum or maximum, or let other prices through.
 *
 * Expected behavior:
 * - The product with that price is returned.
 * - Every product returned has exactly that price.
 *
 * Source: Product owner's answers (both ends of the price range are included).
 */
test('TC-10 Minimum and maximum price are included', async ({ request }) => {
    // Pick one real product from the current catalogue, so no product ID or price is hard-coded.
    const catalogue = await getAllPages(request, 'sort=name,desc');

    expect(catalogue.length).toBeGreaterThan(0);

    const chosen = catalogue[0];
    const price = chosen.price;

    // Set both the minimum and the maximum to that product's price.
    const filtered = await getAllPages(
        request,
        `between=price,${price},${price}`
    );

    const filteredIds = filtered.map((product) => product.id);

    // The product with that price should be included.
    expect(filteredIds).toContain(chosen.id);

    // Every product returned should have exactly that price.
    for (const product of filtered) {
        expect(product.price).toBe(price);
    }
});