# Alphabetic

**A little further, every day.**

Alphabetic is a self-contained, interactive A–Z knowledge library for curious minds. Explore 13 fields through clear explanations, practical examples, deeper questions, and connections between disciplines. Build a personal notebook, compare ideas, and practice recalling what you learn—all offline.

![Alphabetic desktop workspace](preview-desktop.png)

No installation, build step, account, paid API, CDN, remotely loaded font, analytics, or runtime content generation. The rounded Nunito typeface and custom SVG icon family are bundled with the app.

## Open the library

**Simplest:** open `index.html` in a modern browser. All content and learning features are bundled and work with no internet connection. Local-file browser storage behavior varies; export backups regularly.

**Local app mode:** run `Start.cmd` on Windows with Python installed, or run:

```sh
python serve.py
```

Open **http://127.0.0.1:4173/**. The server binds only to your computer. Keep its terminal open while using the preview, or allow the browser to finish caching the app for offline reopening at the same address. Use `python serve.py --port 4174` to select a different port. Each address has its own browser storage. Stop the server with Ctrl+C.

The optional service worker caches the app shell and all learning material. See **Offline & data** for cache and storage status. The complete downloaded folder remains the most portable offline edition. Keep its files together.

## What is included

- 13 subjects: mathematics, physics, chemistry, biology, medicine, engineering, computer science, arts, humanities, law, languages, business, and practical life.
- 26 concepts per subject, with no missing letters: **338 distinct concepts**.
- Foundations, Intermediate, and Advanced readings for every concept: **1,014 level-specific readings**. Levels revisit the same concepts with different emphases; they are not 1,014 different topics.
- Approximately 15,500 words of original explanations, applications, and deeper analysis, plus subject-specific reflection prompts.
- Global full-text search, letter filtering, direct reading links, previous/next reading navigation, and continue reading.
- 12 curated connections explaining both useful similarities and limits of analogies.
- A two-reading comparison tray and automatically saved comparison reflections.
- Five-question practice rounds at each level, randomized choices, corrective explanations, review links, results, and local practice history.
- Per-level bookmarks, reading progress, and personal notebooks.
- Dark mode, responsive navigation, native modal dialogs, keyboard focus indicators, reduced-motion support, and the `/` search shortcut.
- Rounded variable typography, stronger heading hierarchy, custom SVG icons and tooltips, quiet custom scrollbars, sliding learning tabs, and short page/reader transitions.
- Letter and level changes preserve browsing position. A floating comparison tray takes selected ideas directly into the comparison workspace. The mobile drawer includes a backdrop, focus containment, and Escape dismissal.
- Validated JSON backup export/import with a review step before replacement, and a separate confirmation before clearing local data.

## A productive reading session

Choose a subject and a level. Select any letter, or browse the entire collection. Open a concept, explain it in your notebook, and mark that reading as read. Use the heart to bookmark that level and ◫ to add it to the comparison tray. **Connections** gives you ready-made cross-field pairs. **Practice** checks recognition of core models, applications, or limitations according to the chosen level.

Notes save on each edit. Bookmarks and read status are separate for each level. The comparison tray holds two readings; remove an existing one to choose another. Incomplete quiz rounds remain available while navigating within the current page session, but are not persisted after reload. The latest 100 completed rounds are stored.

## Data and privacy

The app stores learning data under `alphabetic.v1` in this browser's local storage. It sends no learning data to any service. The localhost preview has ordinary local request logs. Optional reference links open external sites only when clicked.

Private browsing, clearing site data, switching browsers, changing the server address, or moving the file edition can affect access to stored data. Use **Offline & data → Export backup** to keep or transfer a copy. Imports are schema-checked, limited to 3 MB, and require confirmation before replacing current data. Browser storage is not encrypted; avoid putting sensitive information in study notes.

If storage is blocked or full, the app keeps the current session in memory and announces the problem. Export before closing. Export files themselves contain your notes and should be kept appropriately.

## Editorial scope

This is a concise interdisciplinary study companion, not a complete textbook collection, professional course, clinical tool, legal adviser, or accredited assessment. Advanced readings introduce assumptions and caveats rather than providing graduate-level coverage of every subject. Quizzes are recognition checks and do not establish mastery or professional competence.

Content was written with AI assistance and has not undergone external expert review. There is no live retrieval or automatic updating. Medical notes avoid diagnosis, treatment instructions, and dosing. Legal notes are comparative and commonly use common-law examples; governing rules vary by jurisdiction and date. Practical safety-sensitive material points to qualified help or current local guidance.

Background checks used for medical evidence framing and legal jurisdiction:

- [MedlinePlus: Understanding Medical Research](https://medlineplus.gov/understandingmedicalresearch.html)
- [Cornell LII: Jurisdiction](https://www.law.cornell.edu/wex/jurisdiction)
- [Cornell Wex: Educational scope](https://www.law.cornell.edu/wex/index)

These are optional online references. They are not bundled publications and do not represent a source-by-source review of every note.

## Implementation

Plain HTML, CSS, and JavaScript, with a small optional Python standard-library server. `content.js` contains the original teaching notes and connections; `app.js` implements navigation, reading, storage, comparisons, quizzes, and backups. `icons.js` defines the original SVG icon family, while `polish.css` contains the updated visual system and interaction styling. `fonts/` contains Nunito and its SIL Open Font License. `sw.js` provides same-origin cache-first offline delivery. `manifest.webmanifest` and `icon.svg` provide app metadata; browser installation availability varies. No dependency installation is required.

When updating bundled files on a hosted installation, update the cache name in `sw.js`, its matching readiness check in `app.js`, and versioned asset URLs in both `index.html` and the service worker's file list. Export learning data before clearing site data. Keeping a stable origin preserves access to browser storage. The interface update keeps the existing `alphabetic.v1` learning-data schema, so existing notes and bookmarks remain compatible.

See `VALIDATION.md` for the validation performed on this edition.

## Development

Run `node tests/content.cjs` or `npm test` for dependency-free content checks. The optional browser suites require Playwright and Edge; see `VALIDATION.md`. No npm dependencies are required to run the app. See `CONTRIBUTING.md` for the file map and content-editing guidance, and `THIRD_PARTY.md` for font attribution.
