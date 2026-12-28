# Validation record — guided-learning edition

Local validation finalized on 28 December 2026 UTC with Node.js 24, Python 3.15, and Microsoft Edge using development-only Playwright. This describes internal checks, not independent subject accreditation, clinical validation, or accessibility certification. No remote CI result is claimed for this unpushed edition.

## Verified inventory

| Item | Result |
| --- | --- |
| Subjects / courses / lessons | 13 subjects, three levels each, 39 courses, 234 modules, 936 lessons. English is the single language pathway. |
| Application projects | 39, with model approaches and self-assessment rubrics. |
| Activities | 1,872 lesson activities plus 936 integrated checkpoint responses: 2,808 total. |
| Scored questions | 709 choice and 227 numerical questions. Open responses remain self-assessed. |
| Visuals | 436 conceptual diagrams, 424 tables, 43 line charts, 33 bar charts. |
| Teaching words | 197,916 whitespace-counted explanation/worked-reasoning words; minimum 180 per lesson. Leads, activities, visual labels, and A–Z notes excluded. This floor is not an editorial quality score. |
| Connections | 1,761 lesson/reference links; target IDs exist and reasons are populated. Recommended prerequisites are acyclic. |
| Sources | 97 distinct bibliographic URLs, with consultation scope and rights notes. Source count does not imply independent expert review. |
| Original reference library | 338 concepts, every A–Z letter per subject, 1,014 short level-specific readings, 12 introductory bridges. |
| Offline release | alphabetic-v7: 18 local cache entries; every linked runtime asset is bundled and listed. |

The strict course validator reports **zero issues and zero warnings**. It checks coverage, IDs, source mappings, depth fields, duplicate explanation paragraphs, question schemas, distinct options, finite numbers/tolerances, diagram endpoints, chart dimensions/values, capstones, review labels, concept links, and prerequisite cycles. Structural checks do not prove the factual correctness or instructional effectiveness of prose.

## Software evidence

| Suite | Coverage |
| --- | --- |
| `tests/syntax.cjs` | All 19 application, curriculum, and test scripts parse. |
| `tests/content.cjs` | Complete original A–Z collections, reading fields, stable IDs and introductory bridges. |
| `tests/courses.cjs` | All 39 courses and 936 lessons satisfy the strict data contract. |
| `tests/reference-core.cjs` | Reference reset/import epoch markers, stale-tab rejection, late-snapshot read protection and temporary boundaries. |
| `tests/learning-core.cjs` | Decimal/scientific parsing, invalid numbers, tolerance grading, reflection separation, backup ownership/grade validation, timestamp merges, deletion, distinct-tab records, stale epochs, reset acknowledgment race, queued-save temporary-transition race, temporary reset/import, observable persistence failure. |
| `tests/learning.cjs` | Every course overview and every lesson render; catalog/search; wrong/right feedback; changed-reflection review state; immediate reload; fresh delayed review; reference backlinks/modal saves; visuals and alternatives; checkpoints/projects; changed-state backup replacement; temporary reload/restore; two-tab notes; responsive routes; offline charts; confirmed reset; direct-file offline notes/charts; runtime/network checks. |
| `tests/browser.cjs` | Reference reader/levels/deep links, filters, notes/bookmarks/read state, search/empty state, comparison/reflections, recognition quizzes, backup validation/import, saved views, dark mode, offline and mobile navigation. |
| `tests/polish.cjs` | Bundled font loading, bold headings, custom SVGs/tooltips, preserved collection scroll, comparison tray, reduced motion, mobile focus containment/Escape, data dialog fit, offline assets, direct-file typography. |

Responsive checks cover widths 320, 390, 768, 1024 and 1440 pixels across seven principal learning screens and five retained reference screens. Tested documents have no horizontal overflow; tables can use contained scrolling. Diagrams reflow at column breakpoints. Desktop/mobile/lesson-chart previews were inspected visually. Python launcher compilation passes. The updated GitHub workflow runs dependency-free checks when a future push occurs.

## Review findings corrected

Parallel authors checked their own packs; additional internal reviewers checked selected content and shared software. This is AI-assisted internal review, not independent qualified professional validation.

- Human-context: corrected 576 self-assessment guides across 288 lessons so worked-case conclusions cannot replace evidence for new learner scenarios.
- English: verified 72 choice keys/source mappings; corrected 24 position-dependent explanations after option rotation, an invented cause, and a deadline wording change that altered meaning.
- Mathematics/physics/chemistry: second reviewer checked 216 worked cases and practice prompts, 177 numerical keys, 39 choice keys and 21 plotted series. Clarified ambiguous quadratic-root wording. Physical-course correct-choice positions now vary without altering intended answers.
- Biology/medicine: critical-term scan across 144 lessons plus selected mechanism, study-design and evidence deep reads. Added a case-control selection-time qualifier. This was not a complete sentence-by-sentence clinical fact audit.
- Life/computing/practical: checked 288 rotated choice keys, 72 checkpoint groups, selected arithmetic/path examples, source scope and practical reference anchors. Expanded thin explanations and short feedback.
- Engineering: completed and reviewed defined conceptual pathways, measurement assumptions, safety boundaries, diagrams and question structures.

Code review fixed in-flight reset/import record resurrection, stale-tab protection for course and reference data, misleading save/import status, durable notes leaking into temporary mode after a queued save, stale self-review indicators, fresh review-cycle checks, numeric parsing, actual backup replacement, current-cache verification, diagram reflow, tablet-header overflow and keyboard filter focus. Research logs give more precise consultation and review limits.

## Reproduce

```sh
npm test
python -m py_compile serve.py
python serve.py --no-browser
```

In another terminal with optional Playwright available to Node and Edge installed:

```sh
node tests/browser.cjs
node tests/polish.cjs
node tests/learning.cjs
```

Set `ALPHABETIC_PLAYWRIGHT` to its module directory if needed. The learning suite also accepts `ALPHABETIC_URL` and `ALPHABETIC_BROWSER`. These are development dependencies only. Suites use isolated browser contexts and temporary backups. Release checking uses the strict default; `--partial` is only for authoring incomplete packs.

## Remaining limitations

- Independent subject/editorial review, learner trials, screen-reader/full WCAG audit and wider browser/device testing are pending.
- Advanced pathways have defined scope; they are not exhaustive university curricula. Reading and practice do not certify mastery or professional competence.
- Medical, legal, financial, engineering and practical material uses educational models with applicability limits, not individualized advice or safety-critical approval.
- Offline content does not update itself. Research logs distinguish public-overview scope checks from deeper consultation and unavailable pages. Optional publisher links may change.
- Browser persistence, quotas, private mode and file-origin behavior vary. Same-note conflicts use timestamps; local-storage fallback has weaker concurrent-write guarantees than IndexedDB. Recovery journaling is best-effort, not collaborative editing.
- Local notes/backups are unencrypted; no cross-device sync exists. Review intervals are fixed optional heuristics. Open-ended work requires self-assessment.
