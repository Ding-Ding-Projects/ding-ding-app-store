# Tram green redesign (November 2026)

This folder is the complete design canvas for the November 2026 visual redesign of Ding Ding App Store and its documentation site, kept in the repository so the design can be read back without the hosted canvas.

## What is here

| File | What it shows |
| --- | --- |
| `canvas.json` | Canvas index: artboard frames, order and title. |
| `Main.dc.html` | Catalog page, light theme, 1280×800. |
| `Detail.dc.html` | An application page with an install in progress, light theme. |
| `Dark.dc.html` | Catalog page, dark theme. |
| `Site.dc.html` | Documentation site hero and feature cards (fluid page). |
| `Tokens.dc.html` | Colour and type tokens for both themes. |
| `frames/` | Review renders taken after implementation (see `REHEARSAL.md`). |

The `.dc.html` artboards reference `./support.js`, which the hosted canvas provides; opened directly in a browser they render as plain HTML.

## Direction

The previous skin used a generic purple seed with teal gradients on most surfaces. The redesign takes its palette from the Hong Kong "ding ding" tram the project is named after: a deep tram green primary on warm cream surfaces, with a brass accent for update and attention states. Surfaces are flat Material 3 tonal layers; gradients, glow rings and the decorative heading circle are removed so that the application cards and their actions carry the hierarchy.

| Token | Light | Dark |
| --- | --- | --- |
| Primary (default accent seed) | `#1E6B4C` | lightened from the seed (about `#8DD6AE`) |
| Primary container | seed mixed into cream | `#1F5039` range |
| Tertiary (brass) | `#9A6B12` | `#F2C66D` |
| Surface | `#FBF9F2` | `#0F1411` |
| Surface container | `#F2EFE6` | `#1B231E` |
| Ink | `#1B1D1A` | `#E3E8E1` |

## How it was implemented

- `src/renderer/styles/tokens.css`: new light and dark token values; overlays derive from `--primary`; new `--tertiary` family; dark themes gain legible `--success` and `--error`.
- `src/renderer/styles/tram.css`: the final skin, loaded last in the `features` layer, so the `responsive` layer and per-element appearance overrides (`--elx-*`) still take precedence.
- `src/shared/contracts.ts`: the compiled default accent is now `#1E6B4C`. A persisted accent equal to the retired default `#6750A4` is treated as the new default on load (`migrateRetiredDefaultAccent`); any other saved accent is kept.
- `site/assets/app.css`, `site/assets/app.js`, `site/index.html`: the documentation site follows the same tokens, uses light or dark from the system preference, replaces emoji feature icons with one stroke icon set, and fixes a phone-width overflow. The site's retired default accent `#4f378b` is treated the same way.
- `assets/ding-ding-app-store.svg`, `public/ding-ding-app-store.svg`, `assets/ding-ding-app-store.ico`: the app mark keeps its shape and moves from blue to tram green and cream.

## Process notes

- The Stageshow skill guided the restraint, framing, icon and review steps. A fresh install was not possible in the build environment, so the maintainer's pinned copy at upstream commit `802057409787133703c56001080169e347305572` was used. Its animation and marketing-composition rules (cursor choreography, loops, satellites) do not apply to real application screens and were recorded as not applicable.
- No design system was attached; the only available one belongs to an unrelated project.

## Not claimed

These artboards and frames are design records. They are not proof of packaged-application behaviour. The application frames come from a static harness that loads the built renderer stylesheet with representative markup, because the renderer needs the Electron preload bridge to mount. Packaged-artifact screenshots from the sanctioned desktop route are still required before the redesign is described as visually verified in a release.
