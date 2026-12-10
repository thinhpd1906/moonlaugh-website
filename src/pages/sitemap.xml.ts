import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { renderSitemap, sitemapEntries } from '../lib/sitemap';

export const GET: APIRoute = (context) => {
  const siteUrl = context.site ?? SITE.url;
  const xml = renderSitemap(sitemapEntries(siteUrl));
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
