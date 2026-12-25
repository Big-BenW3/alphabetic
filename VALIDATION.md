# Validation record

Validated on 25 December 2026 in Microsoft Edge using browser automation, Node.js, and Python. This report describes this local edition; it is not an external content or accessibility certification.

## Content integrity — passed

- Exactly 13 subjects and 26 A–Z concepts in each subject.
- 338 unique concept identifiers; no missing letters or title/letter mismatches.
- Core explanation, application, and deeper analysis populated for every concept.
- 1,014 subject/letter/level reading variants rendered successfully, without missing sections or undefined content.
- 12 connection pairs point to existing concepts.
- Approximately 15,552 words in the three authored teaching fields, excluding navigation, prompts, and connection essays.

## Browser workflows — passed

| Area | Evidence checked |
| --- | --- |
| Collections | All 39 subject/level collections render 26 concepts; letter filtering and reset work. |
| Reader | Opens correct content; levels change emphasis; previous/next and deep links work. |
| Bookmarks and progress | Per-level state survives reload; saved views show expected readings. |
| Notebooks | Edits survive reload and level switching; text resembling HTML is displayed literally. |
| Search | Cross-subject full-text results, no-results state, slash shortcut, opening results, and Escape dismissal. |
| Connections | All 12 bridges render; selecting a bridge populates the comparison workspace. |
| Comparison | Two-item maximum, removal, manual addition, and reflection persistence. |
| Practice | Full five-question advanced round, correct and incorrect feedback, review links, score and completed history. |
| Backups | Actual JSON download, rejection of malformed/schema-invalid data, review and confirmed reimport. |
| Data clearing | Separate confirmation and working cancel path. |
| Theme | Dark mode switches and survives reload. |
| Offline app mode | Service worker becomes ready; browser network disabled; reload and navigation to another subject still work. |
| Offline file edition | File opened with browser network disabled; reading and notes work; notes survive reload. |
| Responsive layout | Library, Connections, Compare, Practice, and Saved checked for document overflow at 320, 390, 768, 1024, and 1440 pixels. |
| Mobile | Navigation drawer, subject selection, reader width, and screenshots reviewed. |
| Keyboard | Reader restores focus and scroll position; native dialogs contain focus; visible focus styles and reduced-motion rules included. |
| Runtime | No page-level JavaScript errors observed in the completed browser suites. |

JavaScript syntax checks passed. The Python launcher compiled successfully. Desktop, dark-mode, mobile, and reader screenshots were visually reviewed; final light-mode screenshots are included as `preview-desktop.png` and `preview-mobile.png`.

## Fixes made during validation

- Escape now closes search even when the focused search input contains text.
- Mobile header no longer overflows at 320 pixels.
- Reader closure restores the underlying reading's keyboard focus and scroll position.
- Small text and muted/icon contrast were improved after visual review.
- A diffraction note now specifies nonzero integer indices for minima.

## Reproduce checks

Run `node tests/content.cjs` from any working directory for dependency-free content integrity checks.

The included browser suite requires optional Playwright test tooling and an installed Edge browser, neither of which is an app dependency. Start the app on port 4173, make Playwright available to Node, then run `node tests/browser.cjs` from this folder. Set `ALPHABETIC_PLAYWRIGHT` to a Playwright module directory if it is not installed locally. This is a test-suite requirement only; opening and using Alphabetic requires no package installation or internet connection.

The browser test runs in an isolated temporary browser context and does not modify your normal browser's learning data. Its temporary screenshots and backup are placed in the operating system's temporary directory.

## Interface refinement — passed

The completed refinement was checked with `tests/polish.cjs` in Edge:

- Bundled Nunito is actually loaded, including in the direct-file edition and after an offline reload. Headers use the stronger variable weight range.
- All 13 subject icons and all five primary navigation icons render from the original SVG family. Custom tooltips replace native icon-button titles.
- Learning-level and letter changes preserve browsing context. The comparison dock opens the selected ideas in the comparison workspace.
- Reduced-motion preference disables reader and backdrop animation; changing the preference also cancels active movement.
- The mobile drawer has a backdrop, focus containment, Escape dismissal, and an inert closed state.
- Library, Connections, Compare, Practice, and Saved have no horizontal document overflow at 320, 390, 768, 1024, and 1440 pixels. The data dialog also fits at 320 pixels.
- Offline navigation handles hash routes and query-string preview URLs. Typography and icons remain available without the network.
- No page-level JavaScript errors were observed during the completed refinement suite.

The main workflow regression suite was rerun for the refined edition. JavaScript syntax and dependency-free content integrity checks are also included in the GitHub workflow. That workflow's remote result is separate from the local browser evidence above.

Run the optional refinement suite with `node tests/polish.cjs` after making Playwright available, using the same setup as the main browser suite. Normal app use remains dependency free.

## Limits of validation

- Automated workflows were tested in Edge, not every browser or operating system. Other modern browsers are expected to support the standards used, but were not verified here.
- Screen-reader use, full WCAG conformance, app installation prompts, and long-duration storage behavior were not independently audited.
- Notes use unencrypted local browser storage, not cross-device sync. Storage permission and capacity remain browser controlled.
- Practice checks recognition and provides feedback; scores are not evidence of professional competence or deep subject mastery.
- The concise AI-assisted educational notes have not undergone independent expert editorial review. This is a broad learning companion, not an exhaustive textbook library. Medical and legal applicability requires current professional and jurisdiction-specific context.
