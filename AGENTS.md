# AGENTS.md

This repository contains the website for ENTC Coding Club. See [README.md](README.md) for development commands and [DESIGN.md](DESIGN.md) for the site map, visual direction, and planned functionality.

## Working in this repository

- Keep changes focused on the requested page or feature. Reuse the shared layout, styles, and components before adding new ones.
- Use the supplied club assets where they fit. Preserve the original files in `assets/` and keep member information in a shared data source.
- Use verified club names, roles, dates, contacts, and links. Track missing content in `DESIGN.md`.
- Keep the current draft frontend-only. Form integration, accounts, and storage belong to the backend phase.

## Frontend conventions

- Keep layouts responsive and readable. Favor semantic HTML, visible keyboard focus, descriptive labels, and native form controls.
- Mark the current page in navigation. Use descriptive image text when an image conveys information and empty alternative text when nearby text already supplies the same information.
- Keep interactive behavior small and local to the feature that needs it.
- Run `npm run check` and `npm run build` before handing off frontend changes. Check the affected page at narrow and wide widths. For form changes, also check validation and the submission state.
