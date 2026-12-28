# Alphabetic expansion report

Completed locally on 28 December 2026 UTC. **Nothing was pushed.**

## Product delivered

Alphabetic is an account-free offline learning workspace combining guided courses, a connected A–Z reference library, worked reasoning, practice, and a device-local notebook. Learners can open every course and lesson directly. There are no accounts, enrollment gates, subscriptions, paid APIs, analytics, or learner backend.

| Delivered inventory | Count |
| --- | --- |
| Subjects / levels | 13 subjects, Foundations / Intermediate / Advanced |
| Courses / modules / lessons | 39 / 234 / 936 |
| Lessons per course | 24 |
| Application projects | 39 |
| Practice and checkpoint activities | 2,808 |
| Visuals | 436 diagrams, 424 tables, 43 line charts, 33 bar charts |
| Lesson/reference connections | 1,761 |
| Distinct bibliography URLs | 97 |
| Original A–Z library retained | 338 concepts, 1,014 short level-specific readings |

Subjects cover mathematics, physics, chemistry, biology, medicine, engineering, computer science, arts, humanities, law, languages, business, and practical life. English is the single language pathway.

Lessons include an objective, explanatory sections, a concrete worked case with reasoning steps, misconception correction, activities with hints and feedback, a visual with text/data alternatives, connected reference concepts, recap, and transfer task. Courses include outcomes, recommended prerequisites, module checkpoints, source records, and an application project.

The interface uses bundled Nunito, original SVG icons, stronger headings, responsive navigation, dark mode, reduced-motion support, custom-styled contained scrolling, and short transitions. Numerical charts and diagrams use locally bundled Apache ECharts. No music was generated.

## Review and fixes

Three parallel contributors helped author/review the curriculum. Additional internal review checked content, arithmetic, source scope, question consistency, storage, navigation, and feedback.

Content corrections include rotated-choice explanations that referred to the wrong option position, predictable choice placement, ambiguous quadratic-root wording, an unsupported causal explanation, altered deadline meaning, case-control selection timing, thin explanations, and self-assessment guides that treated worked-case conclusions as answers to new scenarios. Reference links and practical cross-field connections were tightened.

Software corrections include in-flight reset/import record resurrection, stale-tab writes after replacement in both course and reference data, a queued-save leak into temporary mode, stale self-review indicators, numerical parsing, fresh delayed-review checks, misleading save/import status, actual backup replacement, current-release cache readiness, diagram reflow, tablet-header overflow, and keyboard filter focus. Regression tests cover the storage races; the temporary-transition test also fails when its fix is removed.

## Validation

- `npm test`: passed. JavaScript syntax, all A–Z collections, strict 39-course/936-lesson integrity, grading/persistence core tests, reference epoch tests, and offline asset coverage.
- `tests/learning.cjs`: passed in Edge. Every course overview and lesson rendered; navigation, feedback, revised reflections, immediate reload, spaced review, charts, checkpoints/projects, changed-state import, temporary sessions, two-tab notes, reset, offline reload, and direct-file offline learning passed.
- `tests/browser.cjs`: passed. Original library, comparisons, quizzes, bookmarks, notes, backups, dark mode, mobile navigation, and deep links retained.
- `tests/polish.cjs`: passed. Bundled font/icons, tooltips, scroll context, reduced motion, keyboard containment, responsive layouts, and offline typography.
- Python launcher compilation and Git whitespace checks: passed. Desktop/mobile/lesson previews visually inspected.

The curriculum validator reports **zero issues and zero warnings**. It counts 197,916 teaching/worked-reasoning words, excluding leads, exercises, visual labels, and A–Z notes. Counts and structural checks are evidence of implemented coverage, not proof of educational effectiveness.

Detailed evidence, reproduction commands, review scope, and limitations: [VALIDATION.md](VALIDATION.md). Course titles, module sequences and outcomes: [COURSE-CATALOG.md](COURSE-CATALOG.md). Source consultation records: [research/](research/).

## Local delivery and commits

The reviewed curriculum is committed as `e19aebb`; the learning-engine, persistence and regression changes are committed as `2b8813f`. Documentation, catalog, validation evidence and previews are recorded in the following documentation commit. Earlier local foundation commits remain in history. No push or deployment was performed; remote CI has not run for these changes.

Open `index.html`, or run `python serve.py` and use [the local preview](http://127.0.0.1:4173/). Extract the complete `Alphabetic.zip` folder before opening its file edition. Keep bundled files together. Export a JSON backup before clearing browser data or changing origins.

## Remaining work before stronger claims

All planned course slots and product workflows are implemented. **Independent qualified subject/editorial review, learner trials, screen-reader/full WCAG audit, and wider browser/device testing remain pending.** Courses therefore retain the visible **Source-informed draft** label. “Advanced” describes each defined pathway, not exhaustive university or professional coverage. No practice score or project self-review grants a qualification.

Medical, legal, financial, engineering and practical examples have educational scope and applicability limits. Sources are not individualized advice or safety-critical approval. Offline material does not update itself. Browser storage remains quota-controlled and unencrypted; reference snapshots are not collaborative per-note merges, and local-storage fallback has weaker concurrency guarantees than IndexedDB. Backups remain important.
