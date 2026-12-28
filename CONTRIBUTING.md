# Working on Alphabetic

Keep `index.html` usable directly and through the loopback server. Normal use requires no installation, external service, account, or paid API. ECharts and the font are vendored assets, not network dependencies.

## Owning files

| File | Responsibility |
| --- | --- |
| `content.js` | 13 subject records, 338 A–Z concepts, three reading levels, introductory connections. |
| `courses/physical.js` | Mathematics, physics, chemistry, engineering courses. |
| `courses/life-computing.js` | Biology, medicine, computing, practical life courses. |
| `courses/human-context.js` | Arts, humanities, law, business courses. |
| `courses/english.js` | Three English communication courses. |
| `learning.js` / `learning.css` | Guided learning routes, practice, review, charts, notebooks, projects, course storage. |
| `app.js` | Shared shell, reference routes, comparisons, reference storage and backup integration. |
| `icons.js`, `styles.css`, `polish.css` | Original SVG family, base layout, typography and interaction refinements. |
| `offline-manifest.js`, `sw.js` | Shared release/asset list and same-origin offline delivery. |
| `research/` | Curriculum contract, consulted-source scope, review observations and unavailable checks. |
| `tests/` | Dependency-free integrity/unit tests and optional browser suites. |
| `serve.py` | Optional Python standard-library loopback preview. |

## Curriculum changes

Course JavaScript packs are canonical, readable structured content and use no runtime generator. Keep stable course, module, lesson, and question IDs: learner data refers to them. Removing or renaming IDs requires a migration rather than silently invalidating notebooks and backups. See [research/CURRICULUM-CONTRACT.md](research/CURRICULUM-CONTRACT.md).

Each course has six modules with four distinct lessons, outcomes, recommended prerequisites, at least three scoped sources, integrated checkpoints, and an application project. Each lesson needs an objective, two explanatory sections, a worked case with three or more steps, a misconception/correction, two meaningful activities, a useful visual and text alternative, explained reference connections, recap, transfer task, and source IDs.

The automated 180-word minimum counts teaching and worked reasoning without counting a duplicated lead. It is a completeness floor, not an editorial quality score. Avoid padding, interchangeable templates, duplicated paragraphs, and invented empirical data. Check units, calculations, scope, counterexamples, and the relationship between visual and explanation. Numeric models must state assumptions. Flow arrows must explain their meaning; intentional feedback is valid, but prerequisites must remain acyclic.

Choice explanations must identify meaning or exact wording, never positions that become wrong after rotation. All distractors need plausible distinctions. Reflection model answers are comparisons and rubric guides, not automatic grades. A worked-case verdict does not answer an invented learner scenario. Review stamps must reset when a submitted response changes.

Record what a source actually supports. A course-description page can establish scope but cannot stand in for independent review of all detailed claims. Do not copy protected prose, exercises, figures, or music. Preserve asset-specific licensing records. Keep source-informed review labels until a documented independent review justifies changing them.

Health, law, finance, engineering, and household safety require particular attention to applicability, uncertainty, current guidance, and professional boundaries. Avoid individualized advice, dosing, hazardous DIY instructions, or certification claims. English remains the only language pathway unless product scope explicitly changes.

The original A–Z records use four pipe-delimited fields. Avoid unescaped pipes and preserve the subject/letter IDs. The three reading levels are short variants of the same reference concept, not additional course lessons.

## Interaction and persistence

Use the custom SVG family for interface icons; preserve literal educational and notebook text. Keep accessible names, keyboard focus, focus containment, reduced motion, responsive layouts, and scroll context. New diagrams need text alternatives; numerical charts need data tables and provenance. Avoid document-level horizontal overflow; tables may use contained custom-styled scrolling.

Treat all notes/imported strings as untrusted text. Escape rendered strings, validate ownership and schemas, and re-evaluate imported answer correctness. Keep learner data local. Do not commit real notes, backups, browser profiles, or credentials.

Course writes use an IndexedDB transaction, timestamp merges, a generation guard against in-flight reset/import acknowledgments, and epochs to reject stale-tab resurrection. Preserve these invariants when changing storage. A failed save must not be reported as durable success. Temporary mode must not write new learning into durable reference or course records.

## Verification and releases

1. Run `npm test` and `python -m py_compile serve.py`.
2. Run relevant browser suites for behavioral changes, including immediate reload, actual changed-state backup replacement, two-tab storage, temporary mode, offline reload, keyboard/reduced motion, dark mode, and 320–1440-pixel layouts.
3. Review factual cases and code logic separately from structural validation. Keep review limits explicit.
4. Bump all release references and the shared offline asset list for runtime changes. Verify installation of every current asset before announcing offline readiness.
5. Update README, course catalog, validation record, third-party attribution, and release report to reflect actual evidence. Do not claim a remote CI result for changes not pushed.
