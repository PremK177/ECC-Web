# ENTC Coding Club

A responsive frontend draft for the club website. It includes a landing page, an About page, a member directory, and a join form preview.

## Development

Use Node.js 22.23.4 or later and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:4321](http://localhost:4321). Run `npm run check` to type-check the site and `npm run build` to generate the static pages in `dist/`. Run `npm run preview` to serve the built pages locally.

## Editing the draft

- `src/pages/` contains the four page layouts and their copy.
- `src/layouts/SiteLayout.astro` supplies the shared header, navigation, and footer.
- `src/styles/global.css` holds the typography, colors, and shared layout styles.
- `src/content/members.ts` pairs the supplied portraits with display names.
- `assets/` contains the original club artwork and portraits.

See [DESIGN.md](DESIGN.md) for the design, launch content, and scope of the later backend phase. The join form runs as a local preview and keeps entries on the page.
