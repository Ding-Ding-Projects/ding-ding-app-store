---
id: one-click-installation
title: One-click installation and adapter coverage
titleYue: 一按安裝同配接器覆蓋
category: installation
status: limited
summary: Dispatches 44 reviewed release adapters without typed confirmation and reports five current public-release blockers instead of guessing commands.
---
# One-click installation and adapter coverage

## Behaviour

Selecting **Install** or **Reinstall** immediately submits only the catalog application identifier and the closed `install` decision. The main process selects one of 49 hand-written adapter records; the renderer cannot submit an executable, URL, path, argument, checksum, dependency, or package type. Forty-four records currently have a reviewed Windows release route. Nine newly reviewed Squirrel routes had their latest public setup executables verified Authenticode NotSigned on 2026-08-22, but clean-Windows installation, launch, and packaged-UI proof remain pending. Five records are explicitly unavailable and cannot be mislabeled installable.

The App Store's own Squirrel package carries an explicit `Ding Ding App Store` product identity, a checked-in branded ICO for the installer and native window, and the same local SVG mark in the renderer title bar. The main process creates that branded shell before restore and migration work, pins the native title against renderer title changes, and reports renderer load failures to the application log instead of silently leaving an Electron fallback shell. A package is not launch proof by itself: the packaged smoke path must observe a live window with the product title and a non-default icon. The missing runtime `yazl` dependency that previously crashed the installed app has now been moved into production dependencies, and a clean local launch opens the installed executable as `Ding Ding App Store`.

The catalog now contains **forty-nine records**, of which **forty-four** have reviewed executable or portable release contracts. Twenty-three reviewed products remain deliberately marked `blocked-until-proof`: a release asset, icon provenance, launch identity, or uninstall identity is not the same as clean-Windows lifecycle evidence. Their typed proof targets are ready for later manual dispatch, but no row is promoted to verified merely because the target exists.

| Application | Reviewed route | Current public evidence or blocker |
| --- | --- | --- |
| Lowlevel Computer Use MCP | Squirrel | `lowlevel-computer-use-manual-0.1.0-win-x64.exe`; Squirrel target in `electron/package.json`. |
| Material Download Manager | Squirrel | `Setup.exe`; Squirrel x64 target in `design/package.json`. |
| Material Designer | Squirrel | `material-designer-0.16.1-win-x64-setup.exe`; release workflow builds and smoke-tests Squirrel. |
| Material BlueMap | Squirrel | `Worldlens-0.1.758-Setup.exe`; `electron-builder.config.cjs` fixes the Worldlens Squirrel identity. |
| Desktop Material | Squirrel | `GitHubDesktopSetup-x64.exe`; release also carries `RELEASES` and full packages. |
| Home Assistant AC Defender | Squirrel | `AC.Defender.Controller.Setup.0.1.0.exe`; desktop package declares `ACDefenderController`. |
| Material Email | NSIS | `Material-Email-0.105.1-Windows-x64.exe`; Electron Builder NSIS plus installed/uninstalled workflow proof. |
| OpenCodex | Squirrel | `opencodex.Setup.2.7.42.exe`; explicit Squirrel lifecycle configuration. |
| qBittorrent Material | Squirrel | `qBittorrent-Material-5.3.97-windows-x64-Setup.exe`; release workflow smoke-tests Squirrel. |
| WinSCP Material | Squirrel | `WinSCP.Material.0.1.590.Setup.exe`; Forge maker-squirrel configuration. |
| Dim Sum Atlas | Managed portable ZIP | `DimSumAtlas-v0.1.13-windows-x64.zip`; expected `DimSumAtlas.exe`. |
| Win SSH Copy ID | Unavailable | Public repository has no release. There is no immutable installer asset to verify. |
| Material Office | NSIS | Release `v0.1.0-build.30.attempt.1` publishes `Material-Office-0.1.0-x64-Setup.exe` and its exact checksum companion; the clean-Windows lifecycle remains blocked until proof. |
| Minecraft World Downloader | Squirrel | Release `app-v1.0.99` publishes `World.Downloader.Studio-Setup-1.0.99.exe`, `RELEASES`, and a full package; the previous fixed-name NSIS contract was stale and the clean-Windows lifecycle remains blocked until proof. |
| Codex Material | MSI | Release `v0.1.0+build.646` publishes `Codex.Studio-0.1.0-x64.msi`; clean-runner proof `31270172555` verified exact MSI ownership and removal. |
| LibreOffice Material | MSI | `LibreOfficeMaterial-Windows-x64.msi`; CPack/WiX workflow and companion checksum. |
| Material Mail | Mozilla NSIS | `thunderbird-155.0a1.en-US.win64.installer.exe`; `mach package` produces the Mozilla NSIS installer. |
| Bambu Studio | NSIS | `BambuStudioMD3-Setup.exe`; reviewed NSIS script has fixed owned install/uninstall identities. |
| KeePassXC | MSI | Release `v0.0.45.1` targets `9f71044fdc38dd4efc360794fb2248707e94d530`; the unsigned 73,071,506-byte MSI independently matched GitHub SHA-256 `bfa4d0a2eb7f2406a4dd894dd770974811e5e1d6f8e016768324c33e564e8ef5`. |
| JDownloader Material | jpackage EXE, blocked pending lifecycle proof | Release `v0.1.29-run.1` targets `f89003fa7a0200cd502d3e3a17298e7867265d9a`; its unsigned 84,872,704-byte EXE independently matched GitHub SHA-256 `cca4931836cd31696d077022f0e4b7db95821aa7d0d6b369fc2eac511f5c76d3`. The workflow proves `jpackage --type exe` with a bundled Java runtime, but no clean-Windows install/uninstall receipt is recorded, so privileged actions remain unavailable. |
| Home Assistant Bambu Lab | External target required | Release `v3.0.8` targets `29f1fcd4f9f573e2adb496da953da4c1a93e76cd`; its 4,174,687-byte HACS ZIP matched GitHub SHA-256 `c19f566b8c32b5d1f9b4cd5bd1a112474d4d79b2e371e591f9c64bebbfa2d6b8`. Fresh Windows has no canonical local Home Assistant configuration target; selecting any target requires explicit authorization. |
| WinForge | Managed portable ZIP | `WinForge-portable-x64-1.1.326.zip`; workflow validates `WinForge.exe` and archive paths. |
| WimForge | Managed portable ZIP | `WimForge-portable-x64-0.1.42.zip`; self-contained Qt archive with `WimForge.exe`. |
| Amulet Map Editor | Squirrel | `Setup.exe`; release `0.11.0-dev.25` at commit `60eb2e3e0d07bb3aa0ec8e493b40790faa3522c4` records the unsigned Electron Squirrel package. The workflow ran no tests. |
| Sprout Hollow | Squirrel | `Sprout.Hollow-Setup-1.4.3.exe`; first-party farm capture and exact Squirrel identity; blocked until clean-Windows proof. |
| Material Cookie Clicker | Squirrel | `MaterialCookieClicker-Setup.exe`; first-party ICO and exact Squirrel identity; blocked until clean-Windows proof. |
| Material Encryption | Squirrel | `MaterialEncryption-Setup-0.1.10.exe`; first-party logo and exact Squirrel identity; blocked until clean-Windows proof. |
| Material Ollama | Inno Setup | `OllamaSetup.exe`; strict Inno switches and bundled Ollama payload; blocked until clean-Windows proof. |
| Material Sandbox | Inno Setup | `Sandboxie-Plus-x64-v1.18.2.exe`; `Sandboxie-Plus.iss` fixes AppId, `SandMan.exe`, and `unins000.exe`; blocked until clean-Windows proof. |
| Material Tools | Squirrel | `MaterialTools-Setup-0.1.0-x64.exe`; first-party overview evidence and exact Squirrel identity; blocked until clean-Windows proof. |
| Material VirtualBox | NSIS | `VirtualBox-7.2.97-Setup.exe`; exact VirtualBox registry and launch identities; blocked until clean-Windows proof. |
| Material WinForge | Squirrel | `WinForge-Material-3-Preview-Setup-1.0.21.exe`; first-party `app-icon.svg`; blocked until clean-Windows proof. |
| Material System Utility | Squirrel | `MaterialSystemUtility-Setup.exe`; first-party `build/icon.ico`; blocked until clean-Windows proof. |
| Meadowmark | Squirrel | `Meadowmark-Setup-0.1.52.exe`; first-party ICO and exact Squirrel identity; blocked until clean-Windows proof. |
| Minecraft Server Command Center | Squirrel | `Setup.exe`; first-party `app-mark.ico`; blocked until clean-Windows proof. |
| Minecraft Server Studio | Squirrel | `Minecraft.Server.Studio-0.120.1-x64-Setup.exe`; first-party ICO and exact Squirrel identity; blocked until clean-Windows proof. |
| Sprout Hollow Valley | Squirrel | `Sprout-Hollow-Valley-Setup-1.2.12.exe`; first-party ICO and exact Squirrel identity; blocked until clean-Windows proof. |
| AWS Command Cockpit | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| Material NodeTerminal | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| Material FFmpeg | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| Material UniGetUI | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| yt-dlp Studio | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| Codex Config Studio | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| Wildline Nation | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| Linux Image Forge | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| Material Vibe Coding | Squirrel | Latest public release provides a reviewed Windows setup executable; its current release asset is confirmed unsigned. |
| Material VM Labs | Squirrel | `MaterialVmLabsSetup.exe` with `RELEASES`, a full `.nupkg` and GitHub SHA-256 digests (read 2026-12-10); blocked until clean-Windows proof. |
| Material File Encryptor | Squirrel | `MaterialFileEncryptor-Setup.exe` with `RELEASES`, a full `.nupkg` and GitHub SHA-256 digests (read 2026-12-10); blocked until clean-Windows proof. |
| Download Manager | Squirrel | `Setup.exe` (the separate deploy setup is not selected) with `RELEASES`, a full `.nupkg` and GitHub SHA-256 digests (read 2026-12-10); blocked until clean-Windows proof. |
| Map Editor | Squirrel | `Map.EditorSetup.exe` (the deploy setup is not selected) with `RELEASES`, a full `.nupkg` and GitHub SHA-256 digests (read 2026-12-10); blocked until clean-Windows proof. |
| Material Asus Router | Squirrel | `Material-Asus-Router-Setup.exe` with `RELEASES`, a full `.nupkg` and GitHub SHA-256 digests (read 2026-12-10); blocked until clean-Windows proof. |
| Home Assistant Material Deploy Assistant | Squirrel | `HAM-Deploy-Assistant-Setup.exe` with `RELEASES`, a full `.nupkg` and GitHub SHA-256 digests (read 2026-12-10); blocked until clean-Windows proof. |
| Photo Viewer | Unavailable | Public `v0.1.0` release contains zero assets. Its source declares a future NSIS target but no published installer exists. |
| Material GitLab | Unavailable | The public repository has no product release. Its root installer script emits a source ZIP, and its Windows workflow publishes two separately identified tools rather than a Material GitLab product installer. |
| Material Tax Reporting | Squirrel | `MaterialTaxReporting-0.1.36001-Setup.exe`; release `v0.1.36001` also publishes `RELEASES` and a full package from the exact root `build.bat` and `build-installer.bat` route. |

### Shard 13 release and package evidence

The four records below were re-read from their current public, non-draft,
non-prerelease releases on 2026-08-20. Each setup executable was downloaded to
a scratch directory, matched the public release digest, and reported
`NotSigned`. Each full package was opened as a NuGet ZIP to read its exact
package identity and embedded executable. No setup executable was run on the
host.

| Application | Release / target commit | Setup asset — bytes — SHA-256 | Full package — bytes — SHA-256 | Embedded executable |
| --- | --- | --- | --- | --- |
| Meadowmark | `v0.1.52` / `a296fe73ca28b87942f01463893fcfbe4c98b593` | `Meadowmark-Setup-0.1.52.exe` — 136,139,776 — `863c58cab35670cdaf64608133bd2107026a7b89eafe071b956d82a10cc14a62` | `meadowmark-0.1.52-full.nupkg` — 135,411,598 — `e0a2ea53fed4749d7fc9d3e554dd35c7496dbddb59a396597370883109e98814` | `Meadowmark.exe` |
| Minecraft Server Command Center | `v0.1.57` / `89789fc93636c8eeb998defdd3aacd096373a1cc` | `Setup.exe` — 140,403,712 — `14d9f7c35d2454601b5c095c876370ce5de69537ae4081a6dfec7c086a90380f` | `minecraft-server-command-center-0.1.57-full.nupkg` — 139,338,797 — `d42aa5b5d5f82fdac5bd867e799bcd7cc5955a164748ca26cbea31820c88095a` | `Minecraft Server Command Center.exe` |
| Minecraft Server Studio | `v0.1.0-build.120.1` / `e29406d3094eb2d5d077351ba33110a16ccf967e` | `Minecraft.Server.Studio-0.120.1-x64-Setup.exe` — 132,258,304 — `d99c47c3058ac3b5b141056efbcb3a2631b90e3fd51316cebfaa4a8f5e2c6355` | `minecraft-server-studio-0.120.1-full.nupkg` — 131,516,575 — `8b4ab89e882f6b9d16925b3076c08f1513db08feaafaff54ee370948550f4203` | `Minecraft Server Studio.exe` |
| Sprout Hollow Valley | `v1.2.12` / `941c922a45c4658a34b321bdcdadd468e15633ef` | `Sprout-Hollow-Valley-Setup-1.2.12.exe` — 147,107,840 — `838bc3f2b18e8325c2079d3f616702d2b7edca39ebbe2319072c88887d7f3c30` | `sprout-hollow-valley-1.2.12-full.nupkg` — 146,324,297 — `d09af8014c6b51153843e112588e4cc7f6e53808b03c893528adc74157c53a76` | `SproutHollowValley.exe` |

The release and source-build records are independent: subsequent source-build
repairs are pinned in `data/source-recipes.v1.json`, while installer selection
continues to use the immutable current release assets above. The disposable
install/launch/uninstall proof is still required before any of these four rows
can be promoted from `blocked-until-proof`.

### Amulet Map Editor release evidence

The reviewed Amulet record is pinned to public release `0.11.0-dev.25` at source commit `60eb2e3e0d07bb3aa0ec8e493b40790faa3522c4`. Its source-manifest evidence is `pyproject.toml`, `package.json`, `electron/electron-builder.yml`, and `.github/workflows/build-electron-windows.yml`; the catalog's source-manifest marker remains metadata only and never becomes a renderer-supplied build recipe.

| Release asset | Bytes | SHA-256 | Role |
| --- | ---: | --- | --- |
| `Setup.exe` | 128,645,120 | `45a7e3ca3cca7b584b7aa4a0df77a6b68896090aced2a38773fc73ab7541c780` | Squirrel installer |
| `RELEASES` | 106 | `084f33bd7bcb7b988e3a0d48395d2671d252214e16d93afa51df1d2d24451933` | Squirrel update index |
| `material-minecraft-map-editor-0.11.100025-full.nupkg` | 127,785,869 | `a383ba08fb4f3786ed6231949176ecc02d93ef8dca6e44be61a75a151d976e4a` | Full Squirrel package |

The source workflow reports `2026-08-13T16:51:21Z` to `2026-08-13T16:53:38Z` (`00:02:17`). It built and published without running tests. The installable classification is based only on the immutable Squirrel asset contract; this record does not claim green tests, a clean-machine installation, or packaged UI evidence. Lifecycle execution was not attempted during the 2026-08-20 audit because an existing Amulet installation was detected and the proof route refuses to adopt or uninstall pre-existing software.

### Material Tax Reporting release evidence

The reviewed Material Tax Reporting record is pinned to public release `v0.1.36001` at source commit `7f509f9713dec6e98abc43ac3ea3b1c13260e495`. Its release route is defined by the root `build.bat` and `build-installer.bat` entry points, `apps/desktop/electron-builder.yml`, `scripts/release/invoke-build.ps1`, and `.github/workflows/release.yml`.

| Release asset | Bytes | SHA-256 | Role |
| --- | ---: | --- | --- |
| `MaterialTaxReporting-0.1.36001-Setup.exe` | 205,370,880 | `5d6a5a701a00696da8870d6127888bcc5231d8754a50f21fb1d03f2e51b56f5f` | Squirrel installer |
| `RELEASES` | 95 | `9b5384ccba33e472373a185676fac89e7cde1146da22eb1db1f0d1382ce915e0` | Squirrel update index |
| `MaterialTaxReporting-0.1.36001-full.nupkg` | 204,607,728 | `6c7eacd7180877fc3436c6545e4d950890711f85710168d8114ab70b5f51f5e5` | Full Squirrel package |

The release publication interval is `2026-08-15T22:37:41Z` to `2026-08-15T22:43:26Z` (`00:05:45`). The workflow intentionally ran no tests, lint, type checks, security scans, accessibility checks, or screenshots. Those omissions remain explicit and are not reclassified as passing evidence.

An isolated local lifecycle proof completed on App Store commit `f3ec9c5b814ff1a61b9a724f3e64a80cf37b8339`. It began with no detected Material Tax Reporting record, selected only `MaterialTaxReporting-0.1.36001-Setup.exe`, downloaded all `205,370,880` bytes, verified SHA-256 `5d6a5a701a00696da8870d6127888bcc5231d8754a50f21fb1d03f2e51b56f5f`, rediscovered one App Store-owned Squirrel record for adapter `material-tax-reporting-squirrel`, invoked its reviewed uninstall descriptor, and finished with zero detected and zero persisted records. The bounded JSON receipt has SHA-256 `d32e40f7ffe71a3ec273e0bd6ddaf8731eb7ef3779475efcb19eb865af6004ed`. This proves the exact install and uninstall lifecycle only; it does not prove application launch, packaged UI interaction, or any checks omitted by the upstream workflow.

### Material release evidence

The three reviewed material records below now carry immutable typed release metadata directly on their adapters. The tags, target commits, workflow timing, asset names, byte counts, and SHA-256 values were read back from their public non-draft releases and independently checked against downloaded assets. Their release workflows build, package, and publish only, so all three test verdicts remain **unknown**. This evidence does not promote any row past `blocked-until-proof`.

| Application | Release and target commit | Workflow timing | Reviewed assets |
| --- | --- | --- | --- |
| Material Ollama | `v0.0.0-build.18` at `3b33fc66c42c82b3d9fe0bfb012f85e68fc6ea6f` | `2026-08-19T10:25:33.000Z` to `2026-08-19T10:49:24.453Z` (`00:23:51`) | `OllamaSetup.exe`, 41,883,579 bytes, `fe807823c152c0ca5f67145ada389a583bd1538e4dbe01bb8e70b668f11a09fc` |
| Material Sandbox | `v0.0.0-build.35` at `00e262034853c4fd06a3157deca163880fa8b584` | `2026-08-19T10:29:44Z` to `2026-08-19T11:20:40Z` (`00:50:56`) | `Sandboxie-Plus-x64-v1.18.2.exe`, 25,022,623 bytes, `dcace3572fe3476d60b9425071401e8dfb49c7afd7355d3778b9da04ed601496` |
| Material Tools | `build-0.1.0.19` at `9c407a81e9e4e30dc922cf955e83232dd5aeb754` | `2026-08-12T01:48:47Z` to `2026-08-12T01:51:29Z` (`00:02:42`) | `MaterialTools-Setup-0.1.0-x64.exe`, 143,731,712 bytes, `6395210d754ee67025f77031a2f116da4a493522a48f79ab6efd17435515478b`; `RELEASES`, 85 bytes, `ba908df5fbd56508ec8c667b2e0ee90874887bfebe6470d7bf0f10819cfe50af`; `material-tools-0.1.0-full.nupkg`, 143,036,421 bytes, `30b03085bb2544f23c299663542efe2a98e37ec5195e1757ce0c3acd05a51f03` |

Material Ollama's source recipe remains blocked because the source runner does not yet ingest its pinned Windows toolchain archives and verified submodule inputs as bounded typed steps. Material Sandbox's source recipe remains blocked because its native compiler, SDK/WDK, Qt, jom, and installer toolchain are not part of the source runner contract. Material Tools remains the only ready source recipe of these three.

Uninstall remains behind the native two-key plus full-slider confirmation because it removes user-visible state. Installation and source-repair stay separate: ordinary release installation never imports or invokes the disposable/OpenCode runtime.

## Configuration

Each adapter fixes one application ID, package family, anchored asset-name pattern, install argument vector, exact registry display-name allowlist or owned portable executable, uninstall family, and source evidence. Squirrel uses `--silent`; MSI runs the selected asset through system `msiexec.exe /i ... /qn /norestart`; reviewed NSIS uses `/S`; Mozilla NSIS uses `-ms`; the jpackage route uses its unattended `/quiet /norestart` contract; portable ZIPs extract only beneath the App Store's private managed root.

Dependencies are self-contained in the reviewed release packages. MSI uses the Windows inbox service; Squirrel, NSIS, Mozilla NSIS, and jpackage carry their application runtime; the three portable packages carry their own Electron, .NET, or Qt runtime. The user does not choose or install a compiler, SDK, package manager, Java runtime, Node runtime, or archive tool.

## Failure modes

Installation fails closed for malformed or mismatched requests, duplicate starts, unsupported adapters, missing or prerelease-only releases, zero or multiple matching assets, absent integrity evidence, unverified companion checksums, disallowed HTTPS origins, more than three redirects, declared or received sizes beyond the limit, hash mismatch, download/extraction cancellation, timeout, non-zero installer exit, unsafe ZIP names, symbolic links, special files, excessive entry/expanded size, missing portable executable, or missing exact post-install registry ownership. Cancellation is refused after an external installer starts because killing its launcher cannot prove a Windows Installer or elevated child service stopped. ZIP cancellation destroys and drains the active read/write pipeline before staging cleanup. A timed-out installer is unlocked only after `taskkill /T` succeeds and the launcher closes; otherwise staging and the per-app operation lock are retained until restart. An installer exit code of zero is not success when the reviewed installed-app entry cannot be rediscovered.

The five unsupported records return their exact blocker. They do not fall through to source execution or receive guessed installer flags.

## Security considerations

Downloads accept only HTTPS GitHub release hosts, reject credentials in URLs, cap redirects and bytes, and require either the asset's GitHub `sha256:` metadata or a small companion checksum file whose own bytes have a GitHub digest. Files are created without overwrite. Processes use `shell: false`, hidden windows, fixed arguments, a reduced allowlisted environment, a 15-minute limit, and an abort controller. Portable extraction rejects absolute paths, drive paths, `..`, backslashes, NULs, symlinks, special files, duplicate overwrites, archive bombs, and a missing expected executable.

Installed ownership is captured from exactly one new or changed registry entry between complete, fail-closed pre-install and post-install snapshots of all reviewed hives. Query failure, timeout, non-zero exit, or bounded-output overflow invalidates an ownership snapshot. The stored exact key and full-entry fingerprint must match again before uninstall; display name plus a generic root is never ownership. An unchanged entry is accepted only for an idempotent reinstall whose persisted version already equals the requested release. The Installed list contains only App Store-managed records with valid ownership, so an unrelated upstream application with a shared display name is neither claimed nor offered for removal. A transient list-query failure hides the unresolved record but preserves its private ownership metadata for recovery. Catalog/update state is recomputed only from the verified list, clearing any stale installed version from an older cache. MSI product codes must parse exactly; Squirrel `Update.exe` and reviewed uninstallers must have allowlisted basenames under allowlisted roots; portable removal is restricted to the exact adapter-owned directory.

## Verification

The hand-written coverage test enumerates all 49 application IDs, asserts 49 unique adapter IDs, proves every installable row maps to a supported adapter with the same package type, rejects unsupported rows labeled installable, and exercises one current asset filename for each of the 44 supported applications. Behavioural tests create real ZIPs to cover empty files, symlinks, Windows case collisions, reserved device aliases, pre-start cancellation, and active-writer cancellation/drain; exercise partial writes; and inject portable commit, cleanup, rollback, and rollback-failure outcomes. Focused registry tests cover incomplete ownership snapshots, fingerprint mutation, exact names, MSI product codes, and safe roots/basenames. Source-contract checks cover bounded redirects/timeouts, hidden shell-free process trees, typed cancellation, exact changed-entry ownership, and separation from the repair runtime.

The retired install-adapter proof workflow no longer runs in GitHub Actions. Its typed adapter contract remains source-controlled, while real install, exact rediscovery, uninstall, and absence evidence belongs to the local disposable-Windows proof lanes described in [Thirteen-product lifecycle proof](../verification/lifecycle-proof.md). Adding a catalog record still does not silently authorize cloud execution, and GitHub Actions remains build/package/publication-only.

The Squirrel lane has stricter clean-guest rules. It requires the selected public installer to carry a direct GitHub `sha256:` digest, refuses to install when the target is already detected, and therefore never adopts or uninstalls a pre-existing application. A standard uninstall hive that does not exist yet is treated as empty only for the exact documented `reg.exe` key-not-found result; access errors, timeouts, overflow, non-zero results with any other message, and localized or unfamiliar output still fail closed. Success requires a newly App Store-owned registry record with the exact adapter ID, `store` source, reviewed uninstall descriptor, successful uninstall, no rediscovered target after cleanup, and no retained ownership record. The local proof receipt contains bounded progress and sanitized evidence, but never registry paths, credentials, installer bytes, download URLs, or source output. A lifecycle result is runtime evidence only when the exact commit's local disposable-guest receipt is verified.

[Windows proof `31268659194`](https://github.com/Ding-Ding-Projects/ding-ding-app-store/actions/runs/31268659194) is the first successful non-portable lifecycle result. On exact commit `702501675210dd767953cfa7208e8f21e40c4f0a`, the clean runner selected qBittorrent Material `v5.3.97`, downloaded the 91,589,632-byte installer, verified SHA-256 `f0e29a3a28f340680e158aa6236ad3164e24df9cb6c994e34deab2f0138cfcfd`, rediscovered one `store` record owned by `qbittorrent-material-squirrel` with a Squirrel uninstall descriptor, uninstalled it successfully, and found zero detected plus zero persisted records afterward. The bounded manifest recorded 106 progress events, `sourceRuntimeInvoked:false`, and `verdict:true`. This proves the install lifecycle only; it does not prove a packaged UI interaction or application launch.

The typed proof allowlist contains MSI targets for KeePassXC and Codex Material and a jpackage target for JDownloader Material. They reuse the same direct-SHA, clean-start, exact registry-ownership, bounded-manifest, and cleanup requirements; MSI and jpackage ownership must also yield an MSI product-code uninstall descriptor. [Windows proof `31269200281`](https://github.com/Ding-Ding-Projects/ding-ding-app-store/actions/runs/31269200281) succeeded for KeePassXC on exact App Store commit `ce44857f49fc4c34e96189138db9a7652cda88ef`: the clean runner selected release `v0.0.44.1`, downloaded the 73,071,506-byte `KeePassXC-2.8.0-snapshot-x64.msi`, verified SHA-256 `f7280651a278b57949e9a447f21bf642554a196251eeed06c09ea9f48b461a8d`, rediscovered one `store` record owned by `keepassxc-msi` with an MSI uninstall descriptor, uninstalled it, and found zero detected plus zero persisted records afterward. The bounded manifest recorded 105 progress events with none dropped, `sourceRuntimeInvoked:false`, and `verdict:true`; artifact `install-adapter-proof-keepassxc-31269200281` has digest `sha256:fdb9ff75056442ac20a10ce254c5fbf1faa4b95d7a4392b966f3abb44c753f51`. The latest KeePassXC release asset is separately pinned above; that immutable-byte check does not pretend to be a new lifecycle run. JDownloader Material stays `blocked-until-proof` until its own disposable receipt verifies install, exact registry ownership, MSI product-code uninstall, and post-uninstall absence.

The Codex Material lane selects only `codex-material-msi`. [Windows proof `31270172555`](https://github.com/Ding-Ding-Projects/ding-ding-app-store/actions/runs/31270172555) succeeded on exact commit `9cad7164e89cde7ce33f4d56f4242b68d070f418`: the clean runner selected release `v0.1.0+build.646`, downloaded the 237,932,544-byte `Codex.Studio-0.1.0-x64.msi`, verified SHA-256 `3aae77b70d7efecbd58a1f477e4c5b0b854c4b26490e8f10859e36f644ddf235`, rediscovered one `store` record owned by `codex-material-msi` with an MSI uninstall descriptor, uninstalled it, and found zero detected plus zero persisted records afterward. The sibling EXE did not match the MSI adapter's anchored asset pattern. The bounded manifest recorded 106 progress events with none dropped, `timedOut:false`, `sourceRuntimeInvoked:false`, and `verdict:true`; artifact `install-adapter-proof-codex-material-31270172555` has digest `sha256:418a14afb26500244dd246fbe7a794c80a0804103bfaf24f330a8b3b60b182db`. This proves the install lifecycle only; it does not prove application launch or UI interaction.

The typed allowlist additionally contains one NSIS target, Material Email. It selects only `material-email-nsis` and requires the same direct-SHA, clean-start, exact registry-ownership, bounded-manifest, and empty-cleanup conditions. Because NSIS ownership resolves through the adapter's allowlisted uninstall executable rather than a Windows Installer product code, success additionally requires `family:nsis` with a `reviewed-executable` uninstall descriptor. The latest reviewed release is `v0.105.1`, carrying exactly one 126,565,936-byte `Material-Email-0.105.1-Windows-x64.exe` asset with GitHub SHA-256 `b23c152433044026d6e309ae9db5cf09a93a39958b043243ca50d22b0ce3e31d`. Its presence in the allowlist is not clean-Windows lifecycle proof until an exact-commit dispatch succeeds; no application-launch or UI claim follows from the lane.

The adapter audit uses current public release metadata and source/release configuration as of 2026-08-07. The new workflow provides the fresh-Windows evidence path, but each application still needs its own successful cloud proof run; no adapter is claimed complete merely because the workflow exists. The five external blockers remain genuine incomplete outcomes, not test failures disguised as support.

## Suggested articles

- [Verified installer operations](verified-installer-operations.md)
- [Source-build security](source-build-security.md)
- [Protected uninstall](uninstall.md)
