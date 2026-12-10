import { type APIRequestContext, type APIResponse } from '@playwright/test';

// Retries only when the network fails or times out.
// A response with an error status is returned as it is, so real API errors still fail the test.
export async function getWithRetry(request: APIRequestContext, url: string, attempts = 3): Promise<APIResponse> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= attempts; attempt++) {
        try {
            return await request.get(url, {
                headers: { Accept: 'application/json' },
                timeout: 30000
            });
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError;
}