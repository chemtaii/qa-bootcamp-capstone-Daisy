import { test, expect, type APIRequestContext } from '@playwright/test';
import { getWithRetry } from '../helpers/api';

type ApiProduct = { id: string; name: string; price: number };

// Reads every page of a product request, so a product on page 2 is not missed.
async function getAllPages(request: APIRequestContext, url: string): Promise<ApiProduct[]> {
    const products: ApiProduct[] = [];
    let lastPage = 1;

    for (let pageNumber = 1; pageNumber <= lastPage; pageNumber++) {
        const response = await getWithRetry(request, `${url}&page=${pageNumber}`);

        const text = await response.text();
        expect(response.status(), `GET ${response.url()} returned: ${text}`).toBe(200);

        const body = JSON.parse(text);
        lastPage = body.last_page ?? 1;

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

async function getCatalogue(request: APIRequestContext): Promise<ApiProduct[]> {
    return getAllPages(request, 'https://api.practicesoftwaretesting.com/products?sort=name,desc');
}

async function searchProducts(request: APIRequestContext, term: string): Promise<ApiProduct[]> {
    return getAllPages(
        request,
        `https://api.practicesoftwaretesting.com/products/search?q=${encodeURIComponent(term)}`
    );
}

// Picks a search word from a real product name, so nothing is hard-coded.
function pickWord(catalogue: ApiProduct[]): string {
    const product = catalogue.find((item) => item.name.split(' ')[0].length >= 4);
    if (!product) {
        throw new Error('No product name with a word of 4 or more letters');
    }
    return product.name.split(' ')[0];
}

/**
 * TC-02
 * Risk: A partial search may return irrelevant products or miss relevant ones.
 *
 * Expected behavior:
 * - Every product whose name contains the term is returned.
 * - No product whose name does not contain the term is returned.
 *
 * Source: Product owner's answers (search matches part of a name, anywhere in it).
 */
test('TC-02 Partial search finds the right products', async ({ request }) => {
    test.setTimeout(120000);

    const catalogue = await getCatalogue(request);
    const term = pickWord(catalogue).toLowerCase().slice(0, 3);

    // Expected result comes from the full product list, not from the search.
    const expectedNames = catalogue
        .filter((product) => product.name.toLowerCase().includes(term))
        .map((product) => product.name)
        .sort();

    const results = await searchProducts(request, term);

    expect(results.map((product) => product.name).sort()).toEqual(expectedNames);
});

/**
 * TC-03
 * Risk: Search results may differ depending on uppercase or lowercase letters.
 *
 * Expected behavior:
 * - Searching the same word in different letter cases returns the same products.
 *
 * Source: Product owner's answers (search is not case-sensitive).
 */
test('TC-03 Search works the same in any letter case', async ({ request }) => {
    test.setTimeout(120000);

    const catalogue = await getCatalogue(request);
    const word = pickWord(catalogue).toLowerCase();
    const capitalised = word.charAt(0).toUpperCase() + word.slice(1);

    const lower = (await searchProducts(request, word.toLowerCase())).map((product) => product.id).sort();
    const upper = (await searchProducts(request, word.toUpperCase())).map((product) => product.id).sort();
    const mixed = (await searchProducts(request, capitalised)).map((product) => product.id).sort();

    expect(lower.length).toBeGreaterThan(0);
    expect(upper).toEqual(lower);
    expect(mixed).toEqual(lower);
});