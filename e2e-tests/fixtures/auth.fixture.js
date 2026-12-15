import { test as base } from '@playwright/test';

/**
 * Custom fixture: authenticates a user and returns a valid token.
 * Usage: const { token, user } = await page.fixtures.authAsAlice;
 */
export const test = base.extend({
  authAsAlice: async ({ request }, use) => {
    await use(async () => {
      const response = await request.post('http://localhost:3000/api/login', {
        data: { email: 'alice@example.com' },
      });
      const data = await response.json();
      return { token: data.token, user: data.user };
    });
  },
  authAsBob: async ({ request }, use) => {
    await use(async () => {
      const response = await request.post('http://localhost:3000/api/login', {
        data: { email: 'bob@example.com' },
      });
      const data = await response.json();
      return { token: data.token, user: data.user };
    });
  },
});

export { expect } from '@playwright/test';
