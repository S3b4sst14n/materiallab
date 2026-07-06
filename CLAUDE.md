# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

`materiallab.html` is a **single self-contained HTML file** — "MaterialLab", a Spanish-language educational simulation of a virtual materials-engineering laboratory. All markup, CSS, and JavaScript live in this one file. There is no build system, package manager, test suite, or backend.

## Running / previewing

Open `materiallab.html` directly in a browser, or serve the folder with any static server (e.g. `python -m http.server`) for a stable origin. **Internet access is required at runtime** — fonts (Google Fonts: Space Grotesk, Inter, JetBrains Mono) and all icons (Font Awesome 6.5.1) load from CDNs; offline, icons and typography break but the simulations still function.

There is nothing to build, lint, or test. Changes are verified by reloading in the browser.

## Architecture

**View-based SPA.** The whole app is a set of `<section class="view">` blocks; only the one with `.active` is shown. Navigation is `showView(id)` (plus `enterLab`/`openLab`/`backToLab`), which clears `.active` from all views and sets it on the target. Views: `view-intro` → `view-lab` (main room) → the four experiment stations `view-thermal`, `view-press`, `view-hardness`, `view-corrosion`.

**`MATERIALS` is the single shared data model** (top of the `<script>`). Each of the 14 entries has normalized 0–100 properties: `meltRes`, `ductility`, `brittleness`, `hardness`, `corrosionRes`, plus `id`, `name`, `cat`, `color`. Every experiment reads from this same array, so **adding one object automatically populates all four labs' material trays** (each tray is filled by `fillTray(containerId)` on `DOMContentLoaded`). Each experiment's physics is derived from these numbers — e.g. the oven melts based on `meltRes`, the press fractures based on `brittleness`/`ductility`, the scratch test on `hardness`, corrosion on `corrosionRes` + selected environment.

**Four independent experiment modules**, each a self-contained group of functions with its own rendering strategy:
- **Thermal** (`view-thermal`): DOM/CSS-animated oven. Rotary knob wired via `setupKnob`; temperature logic in `updateThermalTemp`; material placed with `placeInOven`.
- **Press** (`view-press`): renders the specimen as **SVG** into `#pressMaterialLayer`; compression animated with `requestAnimationFrame` (`startPress` → `approachFrame`/`compressFrame`/`holdThenReturn`); fracture in `fractureMaterial`.
- **Hardness** (`view-hardness`): renders to a **`<canvas>`** (`#hardCanvas`); uses the **Web Audio API** for friction sound (`getAudioCtx`, `playFriction`); supports a two-material compare mode.
- **Corrosion** (`view-corrosion`): DOM-animated chamber; environment chosen via `selectEnv` (`agua`/`salada`/`acido`/`industrial`); time-lapse in `startCorrosion`.

**Interaction is drag-and-drop.** Materials render as little animated "character" faces via `makeCharacter(mat, size)` (`.matchar` elements, `draggable`). Drop zones share `dz_over`/`dz_leave` for hover styling, and each lab has its own drop handler: `placeInOven`, `pressDrop`, `hardDropNew`, `compareDropNew`, `corrDrop`. The dragged material's `id` is passed via `dataTransfer`.

**Theming** is pure CSS custom properties: dark defaults in `:root`, light overrides under `body.light`. The `#themeBtn` handler toggles `body.light`; add color tokens in both blocks.

**`explain(title, text)`** is the educational feedback mechanism — it shows a transient floating "Observación" tooltip (`#floatExplain`) that auto-hides after ~7s. Experiments call it to teach what just happened.

**Utility helpers:** `$(id)` is `getElementById`; `svgEl`, `roundRect2`, `lighten`/`lightenHex2` are drawing helpers.

## Conventions & gotchas

- The **hardness lab functions carry `New`/`2` suffixes** (`startScratchNew`, `hardDropNew`, `compareDropNew`, `drawFace2`, `getScratchDepth2`, `lightenHex2`, …). These are the **live** implementations — a legacy version was replaced. When editing the scratch test, target the suffixed functions; do not resurrect unsuffixed variants.
- UI text, comments, and `explain()` copy are all in **Spanish** — match that when adding content.
- Handlers are wired with inline `onclick`/`ondrop`/`ondragover` attributes in the markup, not `addEventListener`. Keep new global functions on `window` scope so the inline attributes can reach them.
- All CSS lives in the single `<style>` block; component styles are grouped by clearly labeled comment banners (`/* ===== ... ===== */`).
