/** Feature: docs/features/seo-and-sharing.md */
import { expect, test } from '@playwright/test';

test.describe('SEO and social sharing', () => {
  for (const lang of ['en', 'vi'] as const) {
    test(`home page in ${lang} has og:image, og:image:alt and twitter:card`, async ({ page }) => {
      await page.goto(`/${lang}/`);

      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      // Must be absolute: social networks ignore relative og:image URLs.
      expect(ogImage).toMatch(/^https?:\/\/[^/]+\/og-image\.png$/);

      const twitterCard = await page.locator('meta[name="twitter:card"]').getAttribute('content');
      expect(twitterCard).toBe('summary_large_image');

      const ogImageAlt = await page.locator('meta[property="og:image:alt"]').getAttribute('content');
      expect(ogImageAlt?.trim().length).toBeGreaterThan(0);
    });
  }

  test('sitemap.xml lists both English and Vietnamese pages', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('xml');

    const body = await res.text();
    expect(body).toContain('/en/contact/');
    expect(body).toContain('/vi/contact/');
  });
});
