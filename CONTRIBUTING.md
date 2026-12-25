# Working on Alphabetic

The app is deliberately dependency free. Keep the downloaded folder usable directly through `index.html`, as well as through the optional localhost server.

## File map

| File | Responsibility |
| --- | --- |
| `content.js` | Subject metadata, 338 concept notes, three level names, connections, reference links. |
| `app.js` | Navigation, reading, practice, local data, backup validation, motion, and interaction behavior. |
| `icons.js` | Original SVG paths and decoration of interface controls. Teaching and notebook text must remain literal. |
| `styles.css` | Base layout and component styles. |
| `polish.css` | Bundled typography, refined components, responsive adjustments, custom scrolling, and motion styling. |
| `sw.js` | Same-origin offline cache. |
| `serve.py` | Optional loopback-only Python preview server. |
| `tests/` | Content integrity and optional browser workflow checks. |

## Editing teaching material

Each subject has one A–Z row per letter. Preserve four pipe-delimited fields: title, core explanation, worked application, and deeper analysis. Keep letter identities stable because notebooks and bookmarks refer to those IDs. Avoid pipe characters inside field text unless the parser is updated too.

Check examples, units, assumptions, and counterexamples. Distinguish correlation from causation, a model from reality, and educational explanations from professional advice. Medicine and law require particular care about uncertainty, applicability, jurisdiction, and current evidence. Add precise sources for substantive revisions and do not imply expert review that did not occur.

## Interaction quality

Use the shared SVG family rather than Unicode characters as interface icons. Give icon-only controls accessible names. Preserve keyboard focus and browsing position when replacing content. Motion should support orientation and feedback, use transform/opacity, remain short, and respect reduced-motion preferences even when the preference changes during an animation.

Notes and imported data are untrusted text. Render them with escaping or text nodes, validate backup schemas, and keep user data local. Never place study notes, backup files, credentials, or generated browser profiles in the repository.

## Before committing

1. Run `node --check app.js`, `node --check icons.js`, and `node tests/content.cjs`.
2. For behavior changes, run the relevant optional browser suite against a local preview.
3. Check keyboard use, dark mode, reduced motion, and 320-pixel layouts.
4. Confirm new assets are bundled and included in the service worker cache list. Keep asset versions and the cache readiness check in sync.
5. Update the README and validation record to match the evidence actually collected.
