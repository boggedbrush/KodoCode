# Kodo Code Marketing Site

Static Astro marketing site for `https://kodocode.app`.

## Local Development

From the repository root:

```bash
vp run dev:marketing
```

Build and preview the production output:

```bash
vp run build:marketing
vp run start:marketing
```

Typecheck:

```bash
vp run --filter @t3tools/marketing typecheck
```

## Cloudflare Pages Deployment

This site ships on Cloudflare Pages at `https://kodocode.app`.

### Project Settings

1. Create a Cloudflare Pages project connected to `boggedbrush/KodoCode`.
2. Root directory: `.` (repository root).
3. Build command:
   ```bash
   pnpm --filter @t3tools/marketing... install && pnpm --filter @t3tools/marketing build
   ```
4. Build output directory: `apps/marketing/dist`.
5. Attach custom domain `kodocode.app`.

### Dashboard Redirects

Configure these Bulk Redirects in Cloudflare:

- `https://www.kodocode.app` -> `https://kodocode.app` (301, preserve query string, subpath matching, preserve path suffix)
- Production `https://<project>.pages.dev` -> `https://kodocode.app` (301; preview URLs already receive `X-Robots-Tag: noindex` via `public/_headers`)

### Built-in Production Files

- `public/_headers`: security headers, CSP (`connect-src` allows `https://api.github.com` for live release downloads), `noindex` on `*.pages.dev` and `/404.html`, immutable caching for `/_astro/*`.
- `public/site.webmanifest`: web app manifest.
- `public/robots.txt`, `src/pages/sitemap.xml.ts`, `src/pages/llms.txt.ts`, `src/pages/404.astro`.
