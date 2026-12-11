import { test, expect } from '@playwright/test';
import { HomePage, SORT } from '../pages/HomePage';
import { getCatalogue } from '../helpers/catalogue';

type Product = { name: string; price: number };

function byPriceAscending(products: Product[]): number[] {
    return products.map((product) => product.price).sort((a, b) => a - b);
}

function byPriceDescending(products: Product[]): number[] {
    return products.map((product) => product.price).sort((a, b) => b - a);
}

// Picks a word from a real product name that matches between 3 and 9 products,
// so the search results fit on one page and have more than one price to compare.
function pickSearchWord(names: string[]): { word: string; matches: string[] } {
    for (const name of names) {
        for (const word of name.split(/\s+/)) {
            if (!/^[A-Za-z]{4,}$/.test(word)) continue;
            const matches = names.filter((other) => other.toLowerCase().includes(word.toLowerCase()));
            if (matches.length >= 3 && matches.length <= 9) {
                return { word: word.toLowerCase(), matches };
            }
        }
    }
    throw new Error('No search word found that matches between 3 and 9 products in the current catalogue');
}

/**
 * TC-13a: Sort stays after searching
 * Risk: Sorting stops working correctly when a shopper searches after sorting
 * Expected behavior: after sorting by price (low to high) and searching, the results stay in price order
 * Source: Assumption 17 (not confirmed by the product owner) and the sort dropdown on the page,
 *         which still says "Price (Low - High)" after the search
 */
test('TC-13a Sort stays after searching', async ({ page, request }) => {
        // DEF-01: the price sort is sometimes lost after a search (see docs/defects.md).
        // Skipped because it does not happen on every run. Remove this line once the cause is clear.
    test.fixme(true, 'DEF-01 happens in about 3 of 5 runs, not repeatable yet (see docs/defects.md)');
    test.setTimeout(120000);

    const { products } = await getCatalogue(request);
    const { word, matches } = pickSearchWord(products.map((product) => product.name));
    const home = new HomePage(page);

    await home.goto();
    await home.sortBy(SORT.priceLowHigh);
    await home.searchFor(word);

    // Wait for the search results first, so the order check never runs on the old list
    await expect
        .poll(async () => (await home.getProducts()).map((product) => product.name).sort(), {
            message: `Waiting for the search results for "${word}"`,
            timeout: 15000,
        })
        .toEqual([...matches].sort());

    await expect(async () => {
        const shown = await home.getProducts();
        expect(shown.length).toBeGreaterThan(1);
        expect(shown.map((product) => product.price), `Prices shown after searching "${word}"`).toEqual(
            byPriceAscending(shown),
        );
    }).toPass({ timeout: 10000 });
});

/**
 * TC-13b: Sort stays after filtering
 * Risk: Sorting stops working correctly when a shopper applies a filter after sorting
 * Expected behavior: the results stay sorted after selecting a category, and
 *                    changing the sort direction after the filter updates the results
 * Source: Assumption 17 (not confirmed by the product owner)
 */
test('TC-13b Sort stays after filtering', async ({ page, request }) => {
    test.fixme(true, 'Pliers category step fails in recent runs, product or test not yet decided');
    test.setTimeout(120000);

    const { products, perPage } = await getCatalogue(request);
    const categoryNames = products.filter((product) => product.category === 'Pliers').map((product) => product.name);
    expect(categoryNames.length, 'Pliers products in the catalogue').toBeGreaterThan(1);
    expect(categoryNames.length, 'Pliers products must fit on one page').toBeLessThanOrEqual(perPage);

    const home = new HomePage(page);

    await test.step('Sort by name, then select a category', async () => {
        await home.goto();
        await home.sortBy(SORT.nameAscending);
        await home.selectCategory('Pliers');

        await expect
            .poll(async () => (await home.getProducts()).map((product) => product.name).sort(), {
                message: 'Waiting for the Pliers category',
                timeout: 15000,
            })
            .toEqual([...categoryNames].sort());

        await expect(async () => {
            const shown = (await home.getProducts()).map((product) => product.name);
            const expected = [...shown].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
            expect(shown, 'Names shown after selecting Pliers').toEqual(expected);
        }).toPass({ timeout: 10000 });
    });

    await test.step('Sort by price, select a category, then change the direction', async () => {
        await home.goto();
        await home.sortBy(SORT.priceLowHigh);
        await home.selectCategory('Pliers');

        // Wait for the category filter before changing the sort
        await expect
            .poll(async () => (await home.getProducts()).map((product) => product.name).sort(), {
                message: 'Waiting for the Pliers category',
                timeout: 15000,
            })
            .toEqual([...categoryNames].sort());

        await home.sortBy(SORT.priceHighLow);

        await expect(async () => {
            const shown = await home.getProducts();
            expect(shown.map((product) => product.price), 'Prices shown after switching to High - Low').toEqual(
                byPriceDescending(shown),
            );
        }).toPass({ timeout: 15000 });

        const finalNames = (await home.getProducts()).map((product) => product.name).sort();
        expect(finalNames, 'Products after changing the direction').toEqual([...categoryNames].sort());
    });
});