---
id: private-apps
title: Private apps and one-click build and install
titleYue: 私人 app 同一鍵 build 同安裝
category: installation
status: limited
summary: Lists private Ding Ding Projects repositories reachable through the signed-in GitHub CLI and offers exactly one action per app — install the latest release, or clone, build on GitHub Actions and install.
---
# Private apps and one-click build and install

## Behaviour

The **Private apps** tab sits next to **Discover**. It asks the GitHub CLI (`gh`) on this computer which private Ding Ding Projects repositories the signed-in account can reach. Nothing about private repositories is stored in this public repository, the catalog, the documentation site, or release notes; the list exists only at runtime, only on a computer where `gh` is signed in, and only for repositories that account can already open.

Each listed app gets exactly one main action:

- **Install / Update / Reinstall** when the latest release carries a Squirrel.Windows `Setup.exe` or a Windows Installer `.msi`. The App Store clones the repository at that release tag, downloads the installer with `gh release download`, checks its SHA-256 against the digest GitHub reports for the asset, and runs it hidden (`Setup.exe --silent`, or `msiexec /i … /qn /norestart`).
- **Build and install** when there is no installer release yet but the repository has an active release-style workflow that can be started by hand (`workflow_dispatch`). The App Store clones the repository at the newest commit of its default branch and records that commit, starts the workflow on GitHub Actions, follows the run for that exact commit, waits for the new release, then verifies and installs it exactly as above.

The repository is always cloned automatically into the App Store's own data folder, so the source is on the computer after either route. **Open clone folder** and **Open on GitHub** sit beside every row. Rows can be selected and installed one after another with **Install N in one click**, and the visible list can be exported as JSON.

Progress is shown as named steps (clone, build, release, download, verify, install) with an overall bar, a live console of what happened, a link to the GitHub Actions run, and a **Cancel** button until the installer starts.

Repositories with neither an installer release nor a dispatchable release workflow are counted but not listed.

## Configuration

There is nothing to configure in the App Store. Install the GitHub CLI and run `gh auth login` once. The tab shows a guided state when `gh` is missing, signed out, or GitHub cannot be reached, and **Check again** re-reads the state.

## Failure modes

- `gh` missing or signed out: the tab explains what to run; the public catalog is unaffected.
- No SHA-256 digest on the asset, or a mismatch: nothing is run, and a mismatched file is deleted.
- Release has no `Setup.exe` or `.msi`: the App Store does not guess arguments for any other executable.
- Workflow has no `workflow_dispatch` trigger, GitHub refuses the dispatch, the run fails, does not finish within 90 minutes, or publishes no release within 10 minutes: the job stops with the reason and a link to the run; nothing is installed.
- An existing clone with local changes is left untouched and the job continues from the last fetched state.
- Cancelling cancels the GitHub Actions run too. Once the installer has started it cannot be cancelled safely.

## Security considerations

The renderer sends only a repository name that must be in the latest list plus a fixed decision. Every command is built in the main process with fixed arguments and no shell: `gh --version`, `gh auth status`, `gh api …`, `gh repo clone`, `git fetch/checkout/rev-parse`, `gh workflow run`, `gh run list/cancel`, `gh release download`, then the verified installer. The App Store never reads, stores, or displays the GitHub token; `gh` keeps it. Prompts are disabled so a missing sign-in fails instead of hanging.

Building runs on GitHub Actions under the repository's own workflow, never on this computer. Local source builds stay inside the reviewed sandbox route described in [Source-build security](source-build-security.md).

## Verification

Unit tests cover installer selection (Squirrel before MSI, unusual names refused), workflow ranking, `workflow_dispatch` detection, route choice, digest parsing, and the workspace migration that adds the new tab after **Discover**. The main and renderer bundles type-check and build. No private app has yet been installed or built through a packaged App Store on Windows, so runtime success is not claimed.

## Suggested articles

- [Verified installer operations](verified-installer-operations.md)
- [One-click installation and adapter coverage](one-click-installation.md)
- [Source-build security](source-build-security.md)
