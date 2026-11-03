# Review record

## Frames rendered

All frames are in `frames/`, rendered headlessly with Chrome at 1280 px and 390 px wide, light and dark.

- `site-*`: the documentation site from `site/`, served locally with a locally generated release manifest. Its runtime script stopped on a pre-existing local changelog validation error, so these frames show the stylesheet without script-driven tabs.
- `app-harness-*`: the built renderer stylesheet applied to representative shell, heading and catalog-card markup. The full renderer cannot mount outside Electron.

## What the fresh-eye review found and what was fixed

| Finding | Fix |
| --- | --- |
| The title-bar search lost its surface: `.titlebar button` rules outranked `.palette-trigger`. | Scoped the skin rule to `.titlebar .palette-trigger` and gave it a width that fits its label. |
| Dark theme application tiles used dark text on mid-tone colours. | Tiles use fixed tone colours with white letters in both themes. |
| "Reviewed installer" and error text were too dark on dark surfaces. | Dark themes define `--success` and `--error` inks. |
| The site hero used a curved left accent stripe. | Removed; the hero is a plain tonal panel. |
| At 390 px the site content was wider than the viewport and clipped. | The single-column grid uses `minmax(0, 1fr)` and its children allow shrinking. |
| The site ignored the system dark preference before its script ran. | Dark tokens apply whenever the theme is not explicitly light. |
| Emoji were used as feature icons on the site. | Replaced with one stroke icon set. |

## Still open

- Packaged-artifact screenshots of the real application (the static harness is not proof).
- The local site script stops on changelog entry validation (`v0.1.1014`); this predates the redesign.
