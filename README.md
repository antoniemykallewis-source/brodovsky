# Brodovsky Commercial Real Estate

A responsive React, TypeScript, and Vite prototype for the Sacramento brokerage. The four example properties are fictional. No listings are synchronized with a live brokerage feed.

[Full desktop design](preview/desktop.jpg) · [Phone design](preview/mobile.jpg) · [Downloadable standalone demo](preview/Brodovsky-Demo.html)

![Brodovsky homepage and listing gallery](preview/home.jpg)

## GitHub Pages

The production site is in `docs/`. In **Settings → Pages** select **Deploy from a branch**, then choose `main` and `/docs`. After editing the source, run `npm run pages` and commit the updated docs directory. Relative asset paths support hosting under a repository subdirectory.

## Local development

Use Node.js 22 or newer and run these commands from the folder that contains package.json.

```sh
npm ci
npm run dev
```

Run `npm run build` to type-check and build the website into `dist/`. Run `npm run preview` to review that build. No keys, database, or third-party image requests are needed.

## Working in Lovable

Use the **source** files from the ZIP for editing. Keep the file and folder names intact. In a Lovable React/Vite project, use the code editor or the project's connected repository to place the files at the project root. In an existing project, merge the dependencies and scripts in package.json, keep any required editor plugins, and preserve existing settings and secrets. Include the photos in public/photos. The single-file demo is for viewing.

Start with this prompt once the files are present.

> Keep the existing Brodovsky site design. Use src/main.tsx as the entry point. Preserve the custom monogram, red accent, Sacramento photography, fonts, responsive layouts, and keyboard navigation. Use src/content.ts as the source of truth for property inventory and contact information. When I provide new listings, use only my verified information and supplied photos. Keep the listing grid, comparison list, detail view, link sharing, filters, and inquiry subjects synchronized. Keep demonstration notices and noindex until I approve the real inventory. Run the production build after editing.

## Updating listings

1. Place a rights-cleared image in `public/photos` for each listing. A 1,600-pixel-wide landscape WebP with room around the building works well.
2. In `src/content.ts`, duplicate a similar entry in `listings`. Give it a unique, permanent `id`. Links use `?listing=that-id`. Change the name, city, property type, size, price, deal, image path, alternative text and description. Use `For Lease` with a monthly dollar amount or `For Sale` with the total asking price. Enter prices as numbers. Do not enter a per-square-foot rate as a monthly total.
3. Remove withdrawn records. The order of the records sets the order on screen. New records appear in both layouts automatically. Keep only approved, available properties when going live.
4. After replacement, set `demoListings` to `false`, update the credits, and check the lease and sale filters. Remove the robots noindex directive in index.html only when publishing is approved.

## Before launch

- Verify the office address, phone, email, license, brand mark, and copy with the broker. The historical source is [916CRE](https://www.916cre.com/home.html), including its [about](https://www.916cre.com/attorneys.html), [landlord](https://www.916cre.com/landlord-representation.html), [tenant](https://www.916cre.com/tenant-representation.html), and [contact](https://www.916cre.com/contact-us.html) pages.
- The contact form opens a prefilled draft in the visitor’s mail app. The visitor must send the message. Nothing is stored or sent by a server. For automatic delivery, connect an approved server-side email provider and test with the broker. Keep credentials off the client.
- Serve the built files on HTTPS. On the brokerage domain, use the site root. Configure the host to serve index.html for the former home.html, landlord-representation.html, tenant-representation.html, attorneys.html and contact-us.html paths, preserving the URL. The app opens the right section or contact dialog. Keep real static files such as credits.html accessible.
- Check the shared links on the public domain once published. A private workspace preview link only works for the workspace owner.
- All demo image sources are listed in [public/credits.html](public/credits.html). The skyline, bridge, Capitol, and office exterior are from Sacramento. The other listing photos are representative. Font and library licenses are in public/licenses.txt.

## File guide

| File | Contents |
| --- | --- |
| src/content.ts | Property records, broker details, services and gallery captions |
| src/Site.tsx | Monogram, navigation, gallery, services, about and footer |
| src/Listings.tsx | Filter controls, grid, list, and property dialog |
| src/main.tsx | Entry point, navigation state, inquiry form and dialog shell |
| src/style.css | Typography, colors, breakpoints, motion and layouts |
| public/photos | Local WebP images |
