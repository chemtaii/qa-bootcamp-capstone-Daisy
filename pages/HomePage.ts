import { type Page, type Locator } from '@playwright/test';

export class HomePage {
    // Locators for the minimum and maximum price slider handles and product names.
    readonly minHandle: Locator;
    readonly maxHandle: Locator;
    readonly productNames: Locator;

    constructor(readonly page: Page) {
        // Initialise the locators using the slider roles and product-name test attribute.
        this.minHandle = page.getByRole('slider', { name: 'ngx-slider', exact: true });
        this.maxHandle = page.getByRole('slider', { name: 'ngx-slider-max' });
        this.productNames = page.locator('[data-test="product-name"]');
    }

    // Navigate to the homepage using the configured base URL.
    async goto() {
        await this.page.goto('/');
    }

    // Get the allowed minimum and maximum values of the price slider.
    async getSliderLimits(): Promise<{ lowest: number; highest: number }> {
        const lowest = Number(await this.minHandle.getAttribute('aria-valuemin'));
        const highest = Number(await this.maxHandle.getAttribute('aria-valuemax'));

        return { lowest, highest };
    }

    // Move a slider handle to the requested value using keyboard arrow keys.
    private async moveHandle(handle: Locator, target: number) {
        // Focus the slider so it can receive keyboard input.
        await handle.focus();

        // Keep checking the current value until the target is reached.
        for (let i = 0; i < 300; i++) {
            const current = Number(await handle.getAttribute('aria-valuenow'));

            // Stop once the slider reaches the requested value.
            if (current === target) {
                return;
            }

            // Move right if the current value is too low, or left if it is too high.
            await handle.press(current < target ? 'ArrowRight' : 'ArrowLeft');
        }

        // Throw an error if the target value could not be reached.
        throw new Error(`Could not set the slider to ${target}`);
    }

    // Set both the minimum and maximum price boundaries.
    async setPriceRange(min: number, max: number) {
        // Set the maximum first, then the minimum.
        await this.moveHandle(this.maxHandle, max);
        await this.moveHandle(this.minHandle, min);
    }

    // Get the names and prices of all products currently displayed on the page.
    async getProducts(): Promise<{ name: string; price: number }[]> {
        // Wait for at least one product name to appear.
        await this.productNames.first().waitFor();

        const products: { name: string; price: number }[] = [];

        // Loop through each displayed product.
        for (const productName of await this.productNames.all()) {
            // Get the product name and remove extra whitespace.
            const name = (await productName.textContent())?.trim() ?? '';

            // The product name is inside h5 > div.card-body > a.card.
            // Move up two parent levels to locate the product card.
            const productCard = productName.locator('xpath=../..');
            const cardText = await productCard.innerText();

            // Extract the price from the product card text using a regular expression.
            const priceMatch = cardText.match(/\$\s*([\d,]+(?:\.\d{1,2})?)/);

            // Throw an error if no price can be extracted for the product.
            if (!priceMatch) {
                throw new Error(`Could not find the price for product: ${name}`);
            }

            // Convert the extracted price from text into a number.
            const price = Number(priceMatch[1].replace(/,/g, ''));

            // Add the product name and price to the products array.
            products.push({ name, price });
        }

        // Return all the products with their names and prices.
        return products;
    }
}