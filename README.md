# Brodovsky Commercial Real Estate

[View the published website](https://antoniemykallewis-source.github.io/brodovsky/docs/)

React, TypeScript, and Vite. The production build creates standalone, indexable pages with page-specific metadata, JSON-LD, social previews and a sitemap. It uses local photography, web fonts, plans, brochures and a Census-based map.

[Interaction guide, design references and 50 review questions](DESIGN.md)

![Brodovsky home page](preview/home.jpg)

## Local development and Lovable

Use Node.js 22 or newer. Keep the project root, including the scripts, public directory, package dependencies and Vite configuration, together when working in Lovable. Use the built output to review page titles and social tags.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

The four services and the business contact details are in `src/content.ts`. The homepage and service pages share the components in `src/Site.tsx`. Each listing has a permanent slug, a page in the production build, and a direct source link.

## Property updates

The inventory in `src/inventory.json` is a manually maintained snapshot of [the broker’s public LoopNet listings](https://www.loopnet.com/commercial-real-estate-brokers/profile/michael-brodovsky/4xdwpdjb). Verify it with the brokerage whenever availability or pricing changes. Dates are the source update dates. There is no background synchronization.

- Keep the original ID of a property when making corrections. Use the existing record format and check the unit of every price. Put local photos, plans and public leasing brochures in the matching folders under `public/`. Keep restricted offering memoranda off the public site.
- Add a property marker to `src/Markets.tsx`. The source map and projection notes are in `public/markets/SOURCES.md`. Use a 1200-pixel JPEG in `public/social/` with the cover photo’s basename for a social preview.
- Confirm that publication rights cover photos, flyer assets and review excerpts. Source links are in `public/credits.html` and on the property pages. The Tower Bridge sunset is by Stephen Leonardi (Pexels). The monochrome footer uses a masked crop of Quintin Soloviev’s Sacramento skyline (CC BY 4.0). Keep the attribution when changing the footer.
- The original display typeface is built from outlines in `scripts/lettering.py`. Run `python3 scripts/lettering.py` with fontTools installed to regenerate `public/type/lift.woff` after editing the outlines. The font is committed, so routine Vite builds need only Node.
- A listing’s gallery accepts a link such as `600-broadway.html#photo-2`. The first photo is the cover. Keep the gallery order stable for shared links. Print brief uses the same property data. Check Letter and A4 previews after changing the description or adding specifications.
- Remove withdrawn listings and any materials that should no longer be public from both public and docs. Check the sitemap and all links, including downloads and inquiry actions, after publishing.

## Hosting

`npm run pages` builds the production site into `dist/`, copies it to `docs/`, and adds a repository-root sitemap and 404 page for the current GitHub Pages configuration. GitHub Pages publishes the root of main. The source index redirects to docs on GitHub only. Commit the generated files alongside the source when updating the live site.

For the broker’s domain, set `PAGES_URL` to the confirmed public site URL including the trailing slash when building, deploy the contents of dist at the domain root and configure the host to serve 404.html on missing routes. The old landlord, tenant, about and contact paths are preserved. Verify DNS and HTTPS before changing the live domain. Check the new canonical URLs and submit the resulting sitemap in Search Console.

## Contact and scheduling

Without a provider, the contact dialog prepares an email for the visitor to send and links to [the existing brokerage web form](https://www.916cre.com/contact-us.html). Requests for calls and tours require confirmation. Only saved property IDs persist in local storage.

See the [server setup](server/README.md) for the optional email worker and booking URL. Configure these with the brokerage’s approved services. Keep provider secrets on the server. Run `node --test server/worker.test.mjs` for the offline tests.
