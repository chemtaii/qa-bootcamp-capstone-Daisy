import { type Page, type Locator } from '@playwright/test';

export const SORT = {
    nameAscending: 'Name (A - Z)',
    nameDescending: 'Name (Z - A)',
    priceLowHigh: 'Price (Low - High)',
    priceHighLow: 'Price (High - Low)'
};

export class HomePage {
    readonly minHandle: Locator;
    readonly maxHandle: Locator;
    readonly productNames: Locator;
    readonly sortSelect: Locator;
    readonly searchInput: Locator;
    readonly searchButton: Locator;

    constructor(readonly page: Page) {
        this.minHandle = page.getByRole('slider', { name: 'ngx-slider', exact: true });
        this.maxHandle = page.getByRole('slider', { name: 'ngx-slider-max' });
        this.productNames = page.locator('[data-test="product-name"]');
        this.sortSelect = page.locator('[data-test="sort"]'); // TODO: confirm with codegen
        this.searchInput = page.locator('[data-test="search-query"]');
        this.searchButton = page.locator('[data-test="search-submit"]');
    }

    async goto() {
        await this.page.goto('/');
    }

    async getSliderLimits(): Promise<{ lowest: number; highest: number }> {
        const lowest = Number(await this.minHandle.getAttribute('aria-valuemin'));
        const highest = Number(await this.maxHandle.getAttribute('aria-valuemax'));

        return { lowest, highest };
    }

    private async moveHandle(handle: Locator, target: number) {
        await handle.focus();

        for (let i = 0; i < 300; i++) {
            const current = Number(await handle.getAttribute('aria-valuenow'));

            if (current === target) {
                return;
            }

            await handle.press(current < target ? 'ArrowRight' : 'ArrowLeft');
        }

        throw new Error(`Could not set the slider to ${target}`);
    }

    async setPriceRange(min: number, max: number) {
        await this.moveHandle(this.maxHandle, max);
        await this.moveHandle(this.minHandle, min);
    }

    async sortBy(label: string) {
        await this.sortSelect.selectOption({ label });
    }

    async searchFor(term: string) {
        await this.searchInput.fill(term);
        await this.searchButton.click();
    }

    // Finds the checkbox by its label text, so no category id is hard-coded.
    async selectCategory(name: string) {
        await this.page.getByLabel(name, { exact: true }).check();
    }

    async getProducts(): Promise<{ name: string; price: number }[]> {
        await this.productNames.first().waitFor();

        const products: { name: string; price: number }[] = [];

        for (const productName of await this.productNames.all()) {
            const name = (await productName.textContent())?.trim() ?? '';

            // The product name is inside h5 > div.card-body > a.card.
            const productCard = productName.locator('xpath=../..');
            const cardText = await productCard.innerText();

            // Extract the displayed price from the product card text.
            const priceMatch = cardText.match(/\$\s*([\d,]+(?:\.\d{1,2})?)/);

            if (!priceMatch) {
                throw new Error(`Could not find the price for product: ${name}`);
            }

            const price = Number(priceMatch[1].replace(/,/g, ''));

            products.push({ name, price });
        }

        return products;
    }
}