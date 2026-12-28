# Alphabetic

**A little further, every day.**

Alphabetic is a free-to-use, account-free offline learning workspace: guided courses, an A–Z reference library, worked examples, practice, and a personal notebook. It connects ideas across 13 subjects and lets learners enter any course directly. No enrollment, identity, subscription, paid API, analytics, or runtime AI service is involved.

![Alphabetic learning desk](preview-desktop.png)

## Open it

Open `index.html` in a modern browser. Keep the entire folder together; the courses, Nunito font, SVG icons, and Apache ECharts are bundled. No build or package installation is required. File-origin storage varies between browsers, so export backups.

For a stable local address, run `Start.cmd` on Windows with Python installed, or:

```sh
python serve.py
```

Open **http://127.0.0.1:4173/**. The optional Python standard-library server binds only to loopback. Stop with Ctrl+C. Use `python serve.py --port 4174 --no-browser` for another port; each address has separate browser storage. **Offline & data** reports when the current edition has finished caching. Keep the server running until then. The downloaded folder is also a complete offline edition.

## What learners can do

- Follow **39 courses** across 13 subjects, with Foundations, Intermediate, and Advanced pathways for each. Each course has six modules and **24 lessons**: **936 original lessons**, 234 module checkpoints, and 39 application projects.
- Read an explanation, inspect a worked case with at least three reasoning steps, use a misconception correction, try two activities, and connect the lesson to reference concepts.
- Explore **936 visuals**: original diagrams, tables, and numerical charts where quantities support a meaningful comparison. Illustrative values are labeled; chart data and diagram text remain available as alternatives.
- Use scored choice/numerical checks with feedback and hints. Open responses, checkpoints, and project rubrics are explicitly self-assessed. Reading, correct practice, and self-review are distinct signals.
- Revisit scored work through an optional local review queue. The fixed 1, 3, 7, and 21-day intervals are product heuristics, not evidence of mastery. Immediate correction does not count as delayed retrieval.
- Search lessons and concepts together; follow lesson-to-reference links, reverse course links, recommended prerequisites, and connections between fields.
- Browse the original **338 A–Z concepts** (26 per subject) through **1,014 short level-specific readings**, compare two readings, save bookmarks, and use the original recognition quizzes.
- Keep lesson notes, project drafts, bookmarks, reading progress, and practice on the device. Export/import JSON backups, or use a temporary session that leaves durable progress untouched.
- Use dark mode, responsive layouts, keyboard controls, custom SVG icons, bundled rounded typography, short transitions, and reduced-motion support.

Subjects: mathematics, physics, chemistry, biology, medicine, engineering, computer science, arts, humanities, law, business, practical life, and languages. **English is the only language pathway.** The other subjects also use English as the teaching language. See [COURSE-CATALOG.md](COURSE-CATALOG.md) for course titles and outcomes.

## A useful learning session

Choose a course and inspect its outcomes and recommended preparation. Read the model, try to explain the worked case before opening practice, and compare your reasoning with the feedback. Add a note that uses your own example. Follow a reference connection, then return to the course. Use module checkpoints and the final project to apply ideas across lessons. All lessons remain accessible regardless of progress or practice results.

## Data and privacy

The original reference notebook uses local storage key `alphabetic.v1`, plus an `alphabetic.reference.epoch` marker to prevent stale tabs from restoring replaced notes. Reference saves remain snapshots rather than per-note cross-tab merges. Course work normally uses IndexedDB database `alphabetic-learning`, store `state`, key `progress`; local storage is a fallback. A small recovery journal (`alphabetic.learning.draft`) helps retain edits across immediate reloads. No learner data is sent to a backend.

Course saves merge timestamped records to preserve different lessons edited in two tabs. This is not collaborative editing: simultaneous edits to the same note use the newer timestamp. A reset or import advances a storage epoch; a stale tab cannot silently restore replaced course records. Export that tab’s work before reloading if warned. Local-storage fallback does not provide the same cross-tab transaction guarantees as IndexedDB.

Temporary mode keeps new work in memory; reload discards that temporary work while retaining temporary mode. Returning restores saved learning. Export before leaving a temporary session if you want to keep its work. A temporary-mode flag in session storage is not an identity or account.

Backups include reference and course data and are limited to **20 MB** on import. They are schema-checked before confirmation; scored answers are re-evaluated rather than trusting imported correctness. An older reference-only backup leaves course work unchanged. A current backup replaces its included course state. Export first if both copies matter. Clearing data requires a separate confirmation.

Browser cleanup, private browsing, changing addresses, moving the file edition, and storage limits can affect retention. Notes and backups are unencrypted and accessible to people sharing the browser profile. If saving fails, the app reports it; export before closing. Optional source links require internet and use the publisher’s site. Learning does not require those links.

## Educational scope and review status

Every course is a **Source-informed draft**. Original AI-assisted teaching was checked against the linked professional, academic, public-sector, or standards sources and reviewed internally for content and software consistency. Independent subject, instructional, learner, and accessibility review remains pending. Bibliographic scope checks are not a claim that a publisher verified every lesson.

Each 24-lesson course has a defined scope. “Advanced” means the advanced pathway within this introductory interdisciplinary product; it does not imply complete university, graduate, or professional coverage. This is not an accredited qualification, clinical tool, legal adviser, engineering approval, or individualized financial advice. Scores and reading completion do not establish competence.

Medical lessons teach mechanisms and evidence rather than diagnosis, treatment, or dosing. Legal lessons distinguish jurisdiction and context. Engineering and practical examples use conceptual, fictional, or low-risk scenarios; they do not certify structures or direct hazardous repairs. Numerical models state assumptions and distinguish illustrative inputs from measurements.

Sources, consultation scope, licensing notes, and review limits are visible in each course. Research logs live in [research/](research/). External books and publications are not bundled, and their licenses do not automatically apply to Alphabetic’s original material. The app contains no generated music or third-party recordings.

## Implementation and maintenance

Plain HTML/CSS/JavaScript with locally bundled Apache ECharts 6.0.0; no runtime dependency installation. `content.js` owns A–Z content. Four `courses/*.js` packs own the canonical course records. `learning.js` owns course routing, practice, notebooks, connections, and course persistence. `app.js` retains the reference library and shared interface. The service worker uses the release identifier and asset list in `offline-manifest.js`.

When changing runtime assets, bump the release in `offline-manifest.js`, its versioned imports in `index.html` and `sw.js`, and all matching cached asset URLs. Keep the app at a stable origin to retain access to existing storage. Do not clear learner data to deploy an interface/content update. `alphabetic.v1` backups remain compatible.

```sh
npm test
python -m py_compile serve.py
```

The dependency-free checks validate A–Z data, all courses, grading/storage logic, and offline assets. Optional browser checks require development-only Playwright and Edge; see [VALIDATION.md](VALIDATION.md). See [CONTRIBUTING.md](CONTRIBUTING.md) for editing rules and [THIRD_PARTY.md](THIRD_PARTY.md) for bundled licenses.
