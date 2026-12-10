/**
 * Pure sitemap generation helpers: builds the list of bilingual URLs and
 * renders the XML string with hreflang alternates.
 * Docs: docs/features/seo-and-sharing.md
 */
import { SITE } from '../config/site';
import { publishedMembers } from '../data/team';
import { LOCALES, ROUTES, localePath, switchLocalePath, type Locale, type RouteKey } from './paths';

export interface SitemapAlternate {
  hreflang: Locale;
  href: string;
}

export interface SitemapEntry {
  loc: string;
  alternates: SitemapAlternate[];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildEntry(path: string, base: URL): SitemapEntry {
  return {
    loc: new URL(path, base).href,
    alternates: LOCALES.map((alt) => ({
      hreflang: alt,
      href: new URL(switchLocalePath(path, alt), base).href,
    })),
  };
}

/** Collect every public page in both locales (top-level routes + published team profiles). */
export function sitemapEntries(siteUrl: string | URL = SITE.url): SitemapEntry[] {
  const base = new URL(siteUrl);
  const routeKeys = Object.keys(ROUTES) as RouteKey[];
  const members = publishedMembers();
  const entries: SitemapEntry[] = [];

  for (const lang of LOCALES) {
    for (const route of routeKeys) {
      entries.push(buildEntry(localePath(lang, route), base));
    }
    for (const member of members) {
      entries.push(buildEntry(localePath(lang, 'team', member.slug), base));
    }
  }

  return entries;
}

/** Render sitemap entries as a UTF-8 XML urlset with xhtml:link hreflang alternates. */
export function renderSitemap(entries: SitemapEntry[]): string {
  const urls = entries
    .map((entry) => {
      const alternates = entry.alternates
        .map(
          (alt) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`,
        )
        .join('\n');
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n${alternates}\n  </url>`;
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}
