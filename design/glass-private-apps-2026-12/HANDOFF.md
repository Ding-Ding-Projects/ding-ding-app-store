# Glass redesign and private apps — design handoff (2026-12-10)

Hosted design canvas exported here in ordinary project language. Seven interactive boards on four pages.

| Page | Board | What it shows | Tweaks | Motion |
| --- | --- | --- | --- | --- |
| Discover + search | `Main.dc.html` | Frosted-glass shell: title bar with version/updated-at provenance, `Ctrl+Shift+F` pill with regex chip, language switch, notification badge, Take a tour; left tab rail with every tab open and coloured groups; funny-level slider and dialog-emoji switch; "New in the store" shelf; regex builder beside search; glass app cards; corner notification | accent, motion, dark, blur, language, funny | background light drift, card rise and hover lift, shimmer on "Update coming soon" |
| Discover + search | `Palette.dc.html` | Command palette over the dimmed app, regex on by default with token chips, grouped results (pages, private apps, settings), in-place setting toggle | accent, motion, dark, blur, language, funny | rise, drift |
| Private apps | `Private.dc.html` | Private repositories reachable through the signed-in GitHub CLI; one main button per row (Install, Update, Open, Build and install); bulk bar; context menu with shortcuts | + count | row rise and lift, pulse, shine on Build and install |
| Private apps | `PrivateStates.dc.html` | GitHub CLI missing, signed out, loading, empty, error | + stage | pulse, shimmer skeletons |
| One-click install | `Detail.dc.html` | Clone → GitHub Actions build → download → SHA-256 verify → install, per-step bars, overall bar, live console | + stage | pulse on active step, shine on progress |
| Safety + guidance | `Confirm.dc.html` | Two-key super confirmation with no typing, hold bar, emergency exit; notification centre | as Main | pulse, key turn |
| Safety + guidance | `Tour.dc.html` | Take a tour coach card anchored to a real row | as Main | ring pulse, rise |

Every motion is stilled by the `motion` Tweak. Each board has a sticky note in `canvas.json`. Sample names and versions are illustrative only. None of these boards is a screenshot of a built app; nothing here is verification evidence.
