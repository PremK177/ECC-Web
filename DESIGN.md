# ENTC Coding Club frontend plan

## Purpose

Give students a clear introduction to the club, show them who is involved, and provide a path to express interest. The draft treats the join section as a general membership interest form.

## Pages and functions

| Page | Draft layout | What a visitor can do |
| --- | --- | --- |
| Home `/` | Large display type beside the club mark in a glass lens, followed by three activity cards. | Understand the club's focus and continue to About or Join. |
| About `/about/` | The mission sits in a frosted panel, with participation cards below. | Learn what to expect and find the member directory. |
| Members `/members/` | An alphabetical gallery of the eleven supplied portraits in individual frames. | Browse the roster. Add roles or terms once the club supplies them. |
| Join `/join/` | Brief introduction beside a tinted glass panel with name, email, year of study, and an optional note. | Try native form validation and see an inline confirmation. Entries stay on the page. |

On small screens the club logo sits above the home heading, the join form stacks below its introduction, portraits use two columns, and the page links stay visible in a second header row.

## Visual direction

The supplied mountain illustration is the shared background. Oversized Bricolage Grotesque headings and a consistent grid organize the pages. The floating navigation, landing-page logo lens, and content panels use liquid glass with edge highlights, tinted layers, and background blur. Inter keeps body text and form labels readable.

| Role | Token |
| --- | --- |
| Navy | `#0d1d2d` |
| Glass fallback | `#152a3d` |
| Form controls | `#172b3e` |
| Primary text | `#d7e2eb` |
| Secondary text | `#bccbd7` |
| Primary action | `#eab781` |

Use stronger navy tints behind copy, navigation, and form controls. Glass panels use a solid navy fallback when blur is unavailable or reduced transparency is requested.

## Stack

Astro emits static HTML with file-based routes and a shared page layout. TypeScript covers the roster and form behavior. Plain CSS handles layout and responsive styles. Astro generates responsive images from the original assets, and the fonts ship with the site. The join preview needs a small browser script, and the rest of the pages are readable without JavaScript. [Astro routing](https://docs.astro.build/en/guides/routing/), [Astro images](https://docs.astro.build/en/guides/images/)

## Club site references

- IIT Guwahati gives its activity areas and team distinct sections. This draft uses the same clear separation between what the club does and who is involved. [Coding Club IIT Guwahati](https://codingclub.in/)
- Hack at UCI describes participation in beginner-friendly terms. The About draft uses concrete examples of where a student might start. [UC Irvine student organizations](https://ics.uci.edu/student-experience/clubs-organizations/)
- IIT Kanpur gives projects their own place in navigation. A project showcase can follow once ENTC Coding Club has work and links ready to publish. [Programming Club IIT Kanpur](https://pclub.in/)

## Before a public launch

- Confirm the college and department name, club description, current activities, and official contact links.
- Verify spelling, roles, and the current term for the member roster. The draft display names come from the portrait filenames.
- Confirm what the interest form is for, which fields the club needs, and how students will hear back. Plan submission handling, storage, and organizer access in the backend phase.
- Consider events and projects after the club has content and an owner to keep each section current.
