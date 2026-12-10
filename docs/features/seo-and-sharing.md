# Feature: SEO and social sharing

**Status:** Live · **Since:** Unreleased · **Last changed:** Unreleased

## Summary
Gives search engines a complete bilingual sitemap and gives social platforms a share card image with localised alt text.

## Behaviour
- Every page sets `og:image`, `og:image:width` (`1200`), `og:image:height` (`630`), `og:image:alt` (in the active language) and `twitter:card` (`summary_large_image`).
- `BaseLayout.astro` accepts an optional `image` prop (public path, default `'/og-image.png'`) so individual pages can override the share image later.
- `/sitemap.xml` lists every real page in both locales (`home`, `services`, `how-we-work`, `team`, `contact`, plus published team member profiles) with `xhtml:link` `hreflang` alternates (`en`, `vi`). It excludes `/` and `404`.
- `/robots.txt` points crawlers to `https://moonlaugh.com/sitemap.xml`.

## Where the code is
| File | Role |
|---|---|
| `src/layouts/BaseLayout.astro` | `og:image*` and `twitter:card` meta tags, optional `image` prop |
| `src/lib/sitemap.ts` | Pure `sitemapEntries()` and `renderSitemap()` XML builder |
| `src/pages/sitemap.xml.ts` | Static Astro endpoint serving `/sitemap.xml` |
| `public/og-image.png` | 1200×630 social share image (source: `docs/og-image-source.html`) |
| `public/robots.txt` | References `https://moonlaugh.com/sitemap.xml` |

## Content and configuration
- Share image alt text lives in `meta.ogImageAlt` in `src/i18n/en.ts` and `src/i18n/vi.ts`.
- Base URL comes from `Astro.site` (`astro.config.mjs`) with fallback `SITE.url` (`src/config/site.ts`).

## Tests
| Test | What it checks |
|---|---|
| `tests/unit/sitemap.test.ts` | Both locales, all routes, published vs draft members, trailing slashes, no duplicates, XML escaping |
| `tests/unit/i18n.test.ts` | `meta.ogImageAlt` parity and non-emptiness |
| `tests/e2e/seo.spec.ts` | `og:image`, `og:image:alt`, `twitter:card` on `/en/` and `/vi/`, and `/sitemap.xml` response |

## Known limits / next steps
- Update `site` in `astro.config.mjs`, `SITE.url` in `src/config/site.ts` and the `Sitemap:` line in `public/robots.txt` if the production domain changes.

## History
- Unreleased: created.
