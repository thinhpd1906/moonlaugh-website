/** Feature: docs/features/seo-and-sharing.md */
import { describe, expect, it } from 'vitest';
import { TEAM, publishedMembers } from '../../src/data/team';
import { LOCALES, ROUTES, localePath } from '../../src/lib/paths';
import { renderSitemap, sitemapEntries } from '../../src/lib/sitemap';

const SITE_URL = 'https://moonlaugh.com';

describe('sitemapEntries', () => {
  const entries = sitemapEntries(SITE_URL);
  const locs = entries.map((e) => e.loc);

  it('includes both locales and every top-level route', () => {
    for (const lang of LOCALES) {
      for (const route of Object.keys(ROUTES) as (keyof typeof ROUTES)[]) {
        expect(locs).toContain(`${SITE_URL}${localePath(lang, route)}`);
      }
    }
  });

  it('includes published team members and excludes drafts', () => {
    const published = publishedMembers();
    const drafts = TEAM.filter((m) => m.draft);

    for (const lang of LOCALES) {
      for (const member of published) {
        expect(locs).toContain(`${SITE_URL}${localePath(lang, 'team', member.slug)}`);
      }
      for (const member of drafts) {
        expect(locs).not.toContain(`${SITE_URL}${localePath(lang, 'team', member.slug)}`);
      }
    }
  });

  it('outputs absolute URLs with trailing slashes and no duplicates', () => {
    for (const loc of locs) {
      expect(loc).toMatch(/^https:\/\/moonlaugh\.com\/.*\/$/);
    }
    expect(new Set(locs).size).toBe(locs.length);
  });

  it('includes en and vi hreflang alternates for every entry', () => {
    for (const entry of entries) {
      expect(entry.alternates.map((a) => a.hreflang)).toEqual(['en', 'vi']);
      for (const alt of entry.alternates) {
        expect(alt.href).toMatch(/^https:\/\/moonlaugh\.com\/.*\/$/);
      }
    }
  });
});

describe('renderSitemap', () => {
  it('produces valid-looking sitemap XML with xhtml namespace', () => {
    const xml = renderSitemap(sitemapEntries(SITE_URL));
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(xml).toContain('<urlset');
    expect(xml).toContain('</urlset>');
    expect(xml).toContain('<loc>https://moonlaugh.com/en/contact/</loc>');
    expect(xml).toContain('<xhtml:link rel="alternate" hreflang="vi" href="https://moonlaugh.com/vi/contact/" />');
  });

  it('escapes XML special characters', () => {
    const xml = renderSitemap([
      {
        loc: 'https://moonlaugh.com/en/?a=1&b=2',
        alternates: [{ hreflang: 'en', href: 'https://moonlaugh.com/en/?a=1&b=2' }],
      },
    ]);
    expect(xml).toContain('https://moonlaugh.com/en/?a=1&amp;b=2');
  });
});
