import { expect, type APIRequestContext } from '@playwright/test';
import { getWithRetry } from './api';

export type CatalogueProduct = { name: string; price: number; category: string };

// Reads every page of the product list in a fixed order, with each product's category.
export async function getCatalogue(request: APIRequestContext): Promise<{ products: CatalogueProduct[]; perPage: number }> {
    const products: CatalogueProduct[] = [];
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
                price: Number(item.price),
                category: item.category?.name ?? ''
            });
        }
    }

    return { products, perPage };
}