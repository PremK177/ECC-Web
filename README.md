# ENTC Coding Club

A responsive Astro website for the club. It includes a landing page, an About page, a member directory, an Events page, and a membership application form.

## Development

Use Node.js 22.23.4 or later and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:4321](http://localhost:4321). Run `npm run check` to type-check the site and `npm run build` to generate the Vercel deployment in `.vercel/output/`. Use the development server for local API testing.

## Editing the draft

- `src/pages/` contains the page layouts and their copy.
- `src/layouts/SiteLayout.astro` supplies the shared header, navigation, and footer.
- `src/styles/global.css` holds the typography, colors, and shared layout styles.
- `src/content/members.ts` pairs the supplied portraits with display names.
- `assets/` contains the original club artwork and portraits.

See [DESIGN.md](DESIGN.md) for the design, launch content, and scope of the later backend phase. See [BACKEND.md](BACKEND.md) for local setup, organizer workflows, and production configuration.
