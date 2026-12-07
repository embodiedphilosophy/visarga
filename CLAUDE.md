# Visarga — rules for working in this repo

Read `HANDOFF.md` and `BRIEF.md` for the product and design. This file only holds rules that every
change must keep.

## Build budget (December 2026)

Texts are read **a page at a time, not a verse at a time**. A page is a *part*: a chapter, a section,
or a run of short sections, at most 40 units and about 80,000 characters of text, cut from the text's table of contents by
`src/lib/parts.ts`. The units of a part run down one page, each with its own anchor (`#1.23`),
reference and citation.

- **Only reading pages are built ahead of time**: front matter, parts, back matter
  (`readingPageKeys`). About 240 pages for the whole corpus.
- **A verse URL** (`/t/<text>/1.23`) is never built. It is answered on demand with a redirect to its
  part at the verse's anchor, so old links and citations keep working.
- **The API's per-segment routes** (`/api/v1/texts/<slug>/segments/…` and `…/markdown/…`) are never
  built; they are rendered on first request and cached.
- **Reading pages never read cookies or the session.** Anything that depends on who is reading (the
  members' study) is fetched in the browser from `/api/study` (`StudyGate`). Calling
  `currentViewer()` or `cookies()` in a reading page makes every page dynamic and slow to build.

Why: one page per verse, three times over (reader, JSON, markdown), reached 13,607 pages and a
16-minute build that grew with every text added.

`src/lib/build-budget.test.ts` fails if any route builds per-verse pages again or the reader builds
more than 600 pages. If it fails, do not raise the limit: build fewer pages and render the rest on
demand.

When you add a text: give it a table of contents with sensible groups (chapters, sections); the parts
follow from it. Do not add per-verse `generateStaticParams` anywhere.
