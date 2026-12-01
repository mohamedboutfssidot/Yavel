# How this repository was derived, and known debt

The project started as a single HTML file (a prototype of about 4 MB with all code, styles and photos inline).
It was converted automatically, then verified by running the same behaviour tests against the result.

## What was done
- Placeholders that switched the file between countries became market modules (`src/markets/ma.js`, `us.js`).
- About 570 string registrations became JSON dictionaries (`src/i18n/*.json`); the few strings that differ per market are overrides.
- Dead code was removed (unreferenced declarations, duplicated definitions) and the rest was split into 40 ES modules.
  Imports and exports were computed from the code itself; top-level `let` variables became properties of `R`.
- Inline base64 photos became files in `src/assets/photos/`.
- The stylesheet was split into 14 files **in cascade order** (the split is by position, not by feature; names describe the dominant content).
- A strict Content-Security-Policy is possible because the code has no inline handlers and no `eval`.

## Known debt
- Module boundaries follow the old code, not a designed architecture: some feature modules are large and import each other freely.
- Many functions are named with short legacy identifiers (`fl*`, `ntPush`, `fsOf`…); rename gradually when touching them.
- `src/markets/*.js` still contain code (data helpers and the initial state object), not only data.
- `core/state.js` contains a one-time normalisation of demo data (fuel category removed, US notifications translated) that belongs in the data.
- UI is built with HTML strings: escape every user-controlled value with `esc()` (already done for listing fields) and prefer components for new screens.
- `window.YIMG`, `window.YSV` and `window.YSA` are still globals read by the card helpers.
- The test hook (`src/debug.js`) exposes internals; it is excluded from production builds by `VITE_EXPOSE`.

## Conventions for new code
- New code goes in the closest feature module; shared helpers go to `core/`, constants to `data/`.
- Lower layers never import higher ones (see ARCHITECTURE.md).
- Every user-visible string goes in all three dictionaries; `npm test` fails otherwise.
- Add a test with each behaviour change (`tests/*.test.mjs`).
