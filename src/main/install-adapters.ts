import { z } from 'zod';
import path from 'node:path';
import type { CatalogReleaseEvidence, PackageType } from '../shared/contracts.js';
import { AMULET_RELEASE_EVIDENCE, TAX_REPORTING_RELEASE_EVIDENCE } from '../shared/catalog-release-evidence.js';

export const CATALOG_APP_IDS = [
  'lowlevel-computer-use-mcp', 'material-download-manager', 'material-designer', 'material-bluemap',
  'desktop-material', 'home-assistant-ac-defender', 'material-email', 'opencodex',
  'qbittorrent-material', 'material-winscp', 'dim-sum-atlas', 'win-ssh-copy-id',
  'material-office', 'minecraft-world-downloader', 'codex-material', 'libreoffice-material',
  'thunderbird-desktop', 'bambu-studio', 'keepassxc', 'jdownloader-material', 'ha-bambulab',
  'winforge', 'wimforge', 'photo-viewer', 'material-minecraft-map-editor', 'material-gitlab', 'material-tax-reporting',
  'farming-game', 'material-cookie-clicker', 'material-encryption', 'material-ollama', 'material-sandbox',
  'material-tools', 'material-virtualbox', 'material-winforge', 'material-winutil', 'meadowmark',
  'minecraft-server-command-center', 'minecraft-server-studio', 'sprout-hollow-valley',
  'material-vibe-coding', 'aws-command-cockpit', 'material-nodeterm', 'material-ffmpeg',
  'material-unigetui', 'material-ytdlp', 'codex-config-studio', 'wildline-nation', 'linux-image-forge',
  'material-vm-labs', 'material-file-encryptor', 'download-manager', 'map-editor', 'material-asus-router', 'ham-deploy-assistant',
] as const;

export type CatalogAppId = (typeof CATALOG_APP_IDS)[number];
export const catalogAppIdSchema = z.enum(CATALOG_APP_IDS);

export const INSTALL_ADAPTER_IDS = [
  'lowlevel-computer-use-mcp-squirrel', 'material-download-manager-squirrel', 'material-designer-squirrel',
  'material-bluemap-squirrel', 'desktop-material-squirrel', 'home-assistant-ac-defender-squirrel',
  'material-email-nsis', 'opencodex-squirrel', 'qbittorrent-material-squirrel', 'material-winscp-squirrel',
  'dim-sum-atlas-portable-zip', 'win-ssh-copy-id-no-release', 'material-office-nsis',
  'minecraft-world-downloader-nsis', 'codex-material-msi', 'libreoffice-material-msi',
  'thunderbird-desktop-mozilla-nsis', 'bambu-studio-squirrel', 'keepassxc-msi',
  'jdownloader-material-jpackage', 'ha-bambulab-external-home-assistant', 'winforge-portable-zip',
  'wimforge-portable-zip', 'photo-viewer-empty-release', 'material-minecraft-map-editor-squirrel', 'material-gitlab-no-reviewed-installer', 'material-tax-reporting-squirrel',
  'farming-game-squirrel', 'material-cookie-clicker-squirrel', 'material-encryption-squirrel', 'material-ollama-inno',
  'material-sandbox-inno', 'material-tools-squirrel', 'material-virtualbox-nsis', 'material-winforge-squirrel',
  'material-winutil-squirrel', 'meadowmark-squirrel', 'minecraft-server-command-center-squirrel',
  'minecraft-server-studio-squirrel', 'sprout-hollow-valley-squirrel',
  'material-vibe-coding-squirrel', 'aws-command-cockpit-squirrel', 'material-nodeterm-squirrel',
  'material-ffmpeg-squirrel', 'material-unigetui-squirrel', 'material-ytdlp-squirrel',
  'codex-config-studio-squirrel', 'wildline-nation-squirrel', 'linux-image-forge-squirrel',
  'material-vm-labs-squirrel', 'material-file-encryptor-squirrel', 'download-manager-squirrel', 'map-editor-squirrel', 'material-asus-router-squirrel', 'ham-deploy-assistant-squirrel',
] as const;

export type InstallAdapterId = (typeof INSTALL_ADAPTER_IDS)[number];
export const installAdapterIdSchema = z.enum(INSTALL_ADAPTER_IDS);

export type InstallerFamily = 'squirrel' | 'msi' | 'nsis' | 'inno' | 'mozilla-nsis' | 'jpackage' | 'portable-zip';

interface AdapterBase {
  readonly id: InstallAdapterId;
  readonly appId: CatalogAppId;
  readonly packageType: PackageType;
  readonly evidence: readonly string[];
  /** Public release evidence is optional because most legacy rows predate this typed slice. */
  readonly releaseEvidence?: CatalogReleaseEvidence;
}

export interface ExecutableInstallAdapter extends AdapterBase {
  readonly supported: true;
  readonly family: Exclude<InstallerFamily, 'portable-zip'>;
  readonly assetPattern: RegExp;
  readonly checksumAssetPattern?: RegExp;
  readonly installArguments: readonly string[];
  readonly registryDisplayNames: readonly string[];
  readonly launchExecutableNames?: readonly string[];
  readonly launchExecutableRelativePaths?: readonly string[];
  readonly uninstallExecutableNames?: readonly string[];
  readonly uninstallArguments?: readonly string[];
}

export interface PortableZipInstallAdapter extends AdapterBase {
  readonly supported: true;
  readonly family: 'portable-zip';
  readonly assetPattern: RegExp;
  readonly checksumAssetPattern?: RegExp;
  readonly executableRelativePath: string;
}

export interface UnsupportedInstallAdapter extends AdapterBase {
  readonly supported: false;
  readonly family: 'unsupported';
  readonly blockerCode: 'no-release' | 'empty-release' | 'external-target-required' | 'no-reviewed-installer';
  readonly blocker: string;
}

export type InstallAdapter = ExecutableInstallAdapter | PortableZipInstallAdapter | UnsupportedInstallAdapter;

const squirrel = (
  id: InstallAdapterId,
  appId: CatalogAppId,
  assetPattern: RegExp,
  registryDisplayNames: readonly string[],
  evidence: readonly string[],
  checksumAssetPattern?: RegExp,
  launchExecutableNames: readonly string[] = [],
): ExecutableInstallAdapter => ({
  id, appId, supported: true, family: 'squirrel', packageType: 'squirrel', assetPattern,
  checksumAssetPattern, installArguments: ['--silent'], registryDisplayNames, launchExecutableNames, evidence,
  uninstallExecutableNames: ['Update.exe'], uninstallArguments: ['--uninstall', '-s'],
});

const nsis = (
  id: InstallAdapterId,
  appId: CatalogAppId,
  assetPattern: RegExp,
  registryDisplayNames: readonly string[],
  uninstallExecutableNames: readonly string[],
  evidence: readonly string[],
  checksumAssetPattern?: RegExp,
  launchExecutableNames: readonly string[] = [],
): ExecutableInstallAdapter => ({
  id, appId, supported: true, family: 'nsis', packageType: 'nsis', assetPattern,
  checksumAssetPattern, installArguments: ['/S'], registryDisplayNames, launchExecutableNames, evidence,
  uninstallExecutableNames, uninstallArguments: ['/S'],
});

const inno = (
  id: InstallAdapterId,
  appId: CatalogAppId,
  assetPattern: RegExp,
  registryDisplayNames: readonly string[],
  launchExecutableNames: readonly string[],
  evidence: readonly string[],
  checksumAssetPattern?: RegExp,
): ExecutableInstallAdapter => ({
  id, appId, supported: true, family: 'inno', packageType: 'inno', assetPattern,
  checksumAssetPattern,
  installArguments: ['/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/SP-'],
  registryDisplayNames, launchExecutableNames, evidence,
  uninstallExecutableNames: ['unins000.exe'],
  uninstallArguments: ['/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART'],
});

const msi = (
  id: InstallAdapterId,
  appId: CatalogAppId,
  assetPattern: RegExp,
  registryDisplayNames: readonly string[],
  evidence: readonly string[],
  checksumAssetPattern?: RegExp,
  launchExecutableNames: readonly string[] = [],
): ExecutableInstallAdapter => ({
  id, appId, supported: true, family: 'msi', packageType: 'msi', assetPattern,
  checksumAssetPattern, installArguments: ['/qn', '/norestart'], registryDisplayNames, launchExecutableNames, evidence,
});

const portable = (
  id: InstallAdapterId,
  appId: CatalogAppId,
  assetPattern: RegExp,
  executableRelativePath: string,
  evidence: readonly string[],
): PortableZipInstallAdapter => ({
  id, appId, supported: true, family: 'portable-zip', packageType: 'archive', assetPattern,
  executableRelativePath, evidence,
});

export const INSTALL_ADAPTERS: Readonly<Record<CatalogAppId, InstallAdapter>> = {
  'lowlevel-computer-use-mcp': squirrel('lowlevel-computer-use-mcp-squirrel', 'lowlevel-computer-use-mcp', /^lowlevel-computer-use-manual-[0-9A-Za-z.+-]+-win-x64\.exe$/, ['Low-Level Computer-Use Manual', 'Lowlevel Computer Use MCP'], ['electron/package.json: electron-builder --win squirrel', '.github/workflows/ci-release.yml: Squirrel release assets']),
  'material-download-manager': squirrel('material-download-manager-squirrel', 'material-download-manager', /^Setup\.exe$/, ['Material Download Manager'], ['design/package.json: electron-builder squirrel target']),
  'material-designer': squirrel('material-designer-squirrel', 'material-designer', /^material-designer-[0-9A-Za-z.+-]+-win-x64-setup\.exe$/, ['Material Designer', 'Open Design'], ['.github/workflows/release.yml: Squirrel.Windows build and installed smoke', 'design/tools/pack/src/win/identity.ts: installed Material Designer.exe identity'], /^material-designer-[0-9A-Za-z.+-]+-win-x64-setup\.exe\.sha256$/, ['Material Designer.exe']),
  'material-bluemap': squirrel('material-bluemap-squirrel', 'material-bluemap', /^Worldlens-[0-9A-Za-z.+-]+-Setup\.exe$/, ['Worldlens', 'Material BlueMap'], ['design/packages/app/electron-builder.config.cjs: Squirrel target and Worldlens.exe identity'], undefined, ['Worldlens.exe']),
  'desktop-material': squirrel('desktop-material-squirrel', 'desktop-material', /^GitHubDesktopSetup-x64\.exe$/, ['GitHub Desktop', 'Desktop Material'], ['app/package.json and build-installers workflow: Squirrel Windows release', 'script/dist-info.ts: GitHubDesktop.exe identifier'], undefined, ['GitHubDesktop.exe']),
  'home-assistant-ac-defender': squirrel('home-assistant-ac-defender-squirrel', 'home-assistant-ac-defender', /^AC\.Defender\.Controller\.Setup\.[0-9A-Za-z.+-]+\.exe$/, ['AC Defender Controller', 'Home Assistant AC Defender'], ['desktop-electron/package.json: Squirrel target and ACDefenderController identity']),
  'material-email': nsis('material-email-nsis', 'material-email', /^Material-Email-[0-9A-Za-z.+-]+-Windows-x64\.exe$/, ['Material Email'], ['Uninstall Material Email.exe'], ['package.json: electron-builder NSIS x64 target', 'scripts/verify-windows-installer.mjs: installed Material Email.exe launch proof'], undefined, ['Material Email.exe']),
  opencodex: squirrel('opencodex-squirrel', 'opencodex', /^opencodex\.Setup\.[0-9A-Za-z.+-]+\.exe$/, ['opencodex', 'OpenCodex'], ['electron-builder.yml: explicit Squirrel.Windows target and lifecycle hooks']),
  'qbittorrent-material': squirrel('qbittorrent-material-squirrel', 'qbittorrent-material', /^qBittorrent-Material-[0-9A-Za-z.+-]+-windows-x64-Setup\.exe$/, ['qBittorrent Material'], ['scripts/test-squirrel-package.ps1: versioned qbittorrent.exe launch path'], undefined, ['qbittorrent.exe']),
  'material-winscp': squirrel('material-winscp-squirrel', 'material-winscp', /^WinSCP\.Material\.[0-9A-Za-z.+-]+\.Setup\.exe$/, ['WinSCP Material'], ['forge.config.js: WinSCPMaterial.exe identity', 'docs/packaging-and-updates/installer.md: versioned launch path'], undefined, ['WinSCPMaterial.exe']),
  'dim-sum-atlas': portable('dim-sum-atlas-portable-zip', 'dim-sum-atlas', /^DimSumAtlas-v?[0-9A-Za-z.+-]+-windows-x64\.zip$/, 'DimSumAtlas.exe', ['package.json and release.yml: self-contained Windows x64 archive']),
  'win-ssh-copy-id': { id: 'win-ssh-copy-id-no-release', appId: 'win-ssh-copy-id', supported: false, family: 'unsupported', packageType: 'unsupported', blockerCode: 'no-release', blocker: 'The public repository has no published release, so there is no immutable installer asset to verify or run.', evidence: ['GitHub releases/latest returned 404 on 2026-08-07'] },
  'material-office': nsis('material-office-nsis', 'material-office', /^Material-Office-[0-9A-Za-z.+-]+-x64-Setup\.exe$/, ['Material Office'], ['Uninstall Material Office.exe'], ['.github/workflows/build-release.yml: installed Material Office.exe launch proof'], undefined, ['Material Office.exe']),
  'minecraft-world-downloader': nsis('minecraft-world-downloader-nsis', 'minecraft-world-downloader', /^WorldDownloaderManager-Setup\.exe$/, ['Minecraft World Downloader', 'World Downloader Manager'], ['Uninstall.exe'], ['installer/installer.nsi: fixed NSIS identity, install root, and uninstaller']),
  'codex-material': msi('codex-material-msi', 'codex-material', /^Codex\.Studio-[0-9A-Za-z.+-]+-x64\.msi$/, ['Codex Studio', 'Codex Material'], ['package.json: electron-builder MSI x64 target']),
  'libreoffice-material': { ...msi('libreoffice-material-msi', 'libreoffice-material', /^LibreOfficeMaterial-Windows-x64\.msi$/, ['LibreOffice Material'], ['windows-msi-manifest.json: program/soffice.exe payload'], /^LibreOfficeMaterial-Windows-x64\.msi\.sha256$/), launchExecutableRelativePaths: ['program/soffice.exe'] },
  'thunderbird-desktop': { id: 'thunderbird-desktop-mozilla-nsis', appId: 'thunderbird-desktop', supported: true, family: 'mozilla-nsis', packageType: 'nsis', assetPattern: /^thunderbird-[0-9A-Za-z.+-]+\.en-US\.win64\.installer\.exe$/, installArguments: ['-ms'], registryDisplayNames: ['Mozilla Thunderbird', 'Thunderbird', 'Material Mail'], launchExecutableNames: ['thunderbird.exe'], uninstallExecutableNames: ['helper.exe'], uninstallArguments: ['/S'], evidence: ['mail/installer/windows/nsis/defines.nsi.in: thunderbird.exe identity'] },
  'bambu-studio': squirrel('bambu-studio-squirrel', 'bambu-studio', /^Setup\.exe$/, ['Bambu Studio MD3', 'Bambu Studio'], ['build-installer.bat: unsigned Squirrel.Windows packaging route', 'scripts/ci/Test-SquirrelWindowsPackage.ps1: Setup.exe, RELEASES, full nupkg, checksum, and unsigned-package validation'], /^Setup\.exe\.sha256$/, ['bambu-studio.exe']),
  keepassxc: msi('keepassxc-msi', 'keepassxc', /^KeePassXC-[0-9A-Za-z.+-]+-snapshot-x64\.msi$/, ['KeePassXC'], ['CMakeLists.txt: direct-root KeePassXC.exe MSI payload'], undefined, ['KeePassXC.exe']),
  'jdownloader-material': { id: 'jdownloader-material-jpackage', appId: 'jdownloader-material', supported: true, family: 'jpackage', packageType: 'jpackage', assetPattern: /^JDownloader-Material-windows-x64\.exe$/, installArguments: ['/quiet', '/norestart'], registryDisplayNames: ['JDownloader Material'], evidence: ['.github/workflows/release.yml: jpackage --type exe with bundled Java runtime'] },
  'ha-bambulab': { id: 'ha-bambulab-external-home-assistant', appId: 'ha-bambulab', supported: false, family: 'unsupported', packageType: 'unsupported', blockerCode: 'external-target-required', blocker: 'The release is a HACS custom-component ZIP. A fresh Windows installation has no canonical local Home Assistant configuration target, and choosing a remote Home Assistant instance requires account/host authorization that this catalog adapter cannot infer.', evidence: ['release v3.0.8: bambu_lab.zip', 'README.md: HACS repository installation route'] },
  winforge: portable('winforge-portable-zip', 'winforge', /^WinForge-portable-x64-[0-9A-Za-z.+-]+\.zip$/, 'WinForge.exe', ['.github/workflows/release.yml: validated self-contained portable archive with WinForge.exe']),
  wimforge: portable('wimforge-portable-zip', 'wimforge', /^WimForge-portable-x64-[0-9A-Za-z.+-]+\.zip$/, 'WimForge.exe', ['.github/workflows/release.yml: self-contained portable Qt archive']),
  'photo-viewer': { id: 'photo-viewer-empty-release', appId: 'photo-viewer', supported: false, family: 'unsupported', packageType: 'unsupported', blockerCode: 'empty-release', blocker: 'The latest public release exists but contains no assets, so there is no installer byte stream to verify or run.', evidence: ['release v0.1.0 had zero assets on 2026-08-07', 'package.json proves a future NSIS target but not a published installer'] },
  'material-gitlab': { id: 'material-gitlab-no-reviewed-installer', appId: 'material-gitlab', supported: false, family: 'unsupported', packageType: 'unsupported', blockerCode: 'no-reviewed-installer', blocker: 'The public repository publishes no release for the Material GitLab catalog product. Its root build-installer.bat produces a source ZIP, while the Windows release workflow packages two separately identified tools, so there is no immutable product installer to verify or run.', evidence: ['GitHub release inventory returned no releases on 2026-08-20', 'build-installer.bat: reviewed unsigned source ZIP only', '.github/workflows/windows-release.yml: separately identified material-gitlab-deployer and material-gitlab-instant installers'] },
  'material-tax-reporting': {
    ...squirrel('material-tax-reporting-squirrel', 'material-tax-reporting', /^MaterialTaxReporting-[0-9A-Za-z.+-]+-Setup\.exe$/, ['Material Tax Reporting'], ['build.bat and build-installer.bat: supported silent root entry points', 'apps/desktop/electron-builder.yml: fixed Material Tax Reporting Squirrel identity and MaterialTaxReporting executable', 'scripts/release/invoke-build.ps1: exact source-commit, unsigned, hash-verified packaging'], undefined, ['MaterialTaxReporting.exe']),
    releaseEvidence: TAX_REPORTING_RELEASE_EVIDENCE,
  },
  'material-minecraft-map-editor': {
    ...squirrel('material-minecraft-map-editor-squirrel', 'material-minecraft-map-editor', /^Setup\.exe$/, ['Material Minecraft Map Editor', 'Amulet Map Editor', 'Amulet'], ['release 0.11.0-dev.26 full package: Material Minecraft Map Editor.exe', 'legacy installer/build-squirrel.ps1: Amulet.exe validation'], undefined, ['Material Minecraft Map Editor.exe', 'Amulet.exe']),
    releaseEvidence: AMULET_RELEASE_EVIDENCE,
  },
  'farming-game': squirrel('farming-game-squirrel', 'farming-game', /^Sprout\.Hollow-Setup-[0-9A-Za-z.+-]+\.exe$/, ['Sprout Hollow', 'Sprout Hollow Valley'], ['package.json: Squirrel.Windows release target and Sprout.Hollow identity'], undefined, ['sprout-hollow.exe']),
  'material-cookie-clicker': squirrel('material-cookie-clicker-squirrel', 'material-cookie-clicker', /^MaterialCookieClicker-Setup\.exe$/, ['Material Cookie Clicker'], ['package.json: electron-builder Squirrel target and MaterialCookieClicker identity'], undefined, ['MaterialCookieClicker.exe']),
  'material-encryption': squirrel('material-encryption-squirrel', 'material-encryption', /^MaterialEncryption-Setup-[0-9A-Za-z.+-]+\.exe$/, ['Material Encryption'], ['package.json: Squirrel.Windows release target', 'build/material-encryption.ico: first-party icon and package identity'], undefined, ['MaterialEncryption.exe']),
  'material-ollama': inno('material-ollama-inno', 'material-ollama', /^OllamaSetup\.exe$/, ['Ollama'], ['ollama app.exe'], ['release v0.0.0-build.17: OllamaSetup.exe', 'app/CMakeLists.txt: bundled Ollama Windows payload'], undefined),
  'material-sandbox': inno('material-sandbox-inno', 'material-sandbox', /^Sandboxie-Plus-x64-v[0-9A-Za-z.+-]+\.exe$/, ['Sandboxie-Plus'], ['SandMan.exe'], ['Installer/Sandboxie-Plus.iss: AppId Sandboxie-Plus, SandMan.exe launch and unins000.exe uninstall'], undefined),
  'material-tools': squirrel('material-tools-squirrel', 'material-tools', /^MaterialTools-Setup-[0-9A-Za-z.+-]+\.exe$/, ['Material Tools'], ['package.json: Squirrel.Windows release target'], undefined, ['MaterialTools.exe']),
  'material-virtualbox': nsis('material-virtualbox-nsis', 'material-virtualbox', /^VirtualBox-[0-9A-Za-z.+-]+-Setup\.exe$/, ['Oracle VM VirtualBox', 'VirtualBox'], ['uninstall.exe'], ['release v7.2.97-ci.109: reviewed unsigned VirtualBox-7.2.97-Setup.exe', 'doc/installer/WindowsHostInstallerNSIS.md: exact /S install and uninstall contract', 'build.bat and build-installer.bat: supported root build routes'], undefined, ['VirtualBox.exe']),
  'material-winforge': squirrel('material-winforge-squirrel', 'material-winforge', /^WinForge-Material-3-Preview-Setup-[0-9A-Za-z.+-]+\.exe$/, ['WinForge Material 3 Preview', 'WinForge'], ['release v1.0.95: material-winforge-1.0.95-full.nupkg contains lib/net45/WinForge Material 3 Preview.exe', 'build.bat and build-installer.bat: supported root build routes'], undefined, ['WinForge Material 3 Preview.exe']),
  'material-winutil': squirrel('material-winutil-squirrel', 'material-winutil', /^MaterialSystemUtility-Setup\.exe$/, ['Material System Utility', 'Material WinUtil'], ['release v0.1.16501: MaterialSystemUtility-0.1.16501-full.nupkg contains lib/net45/Material System Utility.exe', 'build.bat and build-installer.bat: supported root build routes'], undefined, ['Material System Utility.exe']),
  meadowmark: squirrel('meadowmark-squirrel', 'meadowmark', /^Meadowmark-Setup-[0-9A-Za-z.+-]+\.exe$/, ['Meadowmark'], ['electron-builder.yml: Squirrel.Windows target and Meadowmark identity'], undefined, ['Meadowmark.exe']),
  'minecraft-server-command-center': squirrel('minecraft-server-command-center-squirrel', 'minecraft-server-command-center', /^Setup\.exe$/, ['Minecraft Server Command Center'], ['electron-builder.yml: Squirrel.Windows release and exact Setup.exe asset'], undefined, ['Minecraft Server Command Center.exe']),
  'minecraft-server-studio': squirrel('minecraft-server-studio-squirrel', 'minecraft-server-studio', /^Minecraft\.Server\.Studio-[0-9A-Za-z.+-]+-Setup\.exe$/, ['Minecraft Server Studio'], ['package.json: Squirrel.Windows target and Minecraft.Server.Studio identity'], undefined, ['Minecraft Server Studio.exe']),
  'sprout-hollow-valley': squirrel('sprout-hollow-valley-squirrel', 'sprout-hollow-valley', /^Sprout-Hollow-Valley-Setup-[0-9A-Za-z.+-]+\.exe$/, ['Sprout Hollow Valley'], ['package.json: Squirrel.Windows release target and Sprout Hollow Valley identity'], undefined, ['Sprout Hollow Valley.exe']),
  'material-vibe-coding': squirrel('material-vibe-coding-squirrel', 'material-vibe-coding', /^material-vibe-coding-[0-9A-Za-z.+-]+\.Setup\.exe$/, ['Material Vibe Coding'], ["latest material-vibe-coding.Setup.exe verified Authenticode NotSigned on 2026-08-22; package.json: Squirrel.Windows target"], undefined, []),
  'aws-command-cockpit': squirrel('aws-command-cockpit-squirrel', 'aws-command-cockpit', /^AWSCommandCockpit-Setup\.exe$/, ['AWS Command Cockpit'], ['latest AWSCommandCockpit-Setup.exe verified Authenticode NotSigned on 2026-08-22; package.json: Squirrel.Windows target'], undefined, []),
  'material-nodeterm': squirrel('material-nodeterm-squirrel', 'material-nodeterm', /^nodeterm-Setup-[0-9A-Za-z.+-]+\.exe$/, ['nodeterm', 'Node Terminal'], ['latest nodeterm-Setup.exe verified Authenticode NotSigned on 2026-08-22; package.json: Squirrel.Windows target'], undefined, []),
  'material-ffmpeg': squirrel('material-ffmpeg-squirrel', 'material-ffmpeg', /^material-ffmpeg-setup-[0-9A-Za-z.+-]+\.exe$/, ['material-ffmpeg', 'Material FFmpeg'], ['latest material-ffmpeg-setup.exe verified Authenticode NotSigned on 2026-08-22; package.json: Squirrel.Windows target'], undefined, []),
  'material-unigetui': squirrel('material-unigetui-squirrel', 'material-unigetui', /^MaterialUniGetUISetup\.exe$/, ['Material UniGetUI', 'MaterialUniGetUI'], ['latest MaterialUniGetUISetup.exe verified Authenticode NotSigned on 2026-08-22; app/package.json: Squirrel packaging script'], undefined, []),
  'material-ytdlp': squirrel('material-ytdlp-squirrel', 'material-ytdlp', /^yt-dlp\.Studio-Setup-[0-9A-Za-z.+-]+\.exe$/, ['yt-dlp Studio'], ['latest yt-dlp.Studio-Setup.exe verified Authenticode NotSigned on 2026-08-22; electron-builder.yml declares yt-dlp Studio identity'], undefined, ['yt-dlp Studio.exe']),
  'codex-config-studio': squirrel('codex-config-studio-squirrel', 'codex-config-studio', /^Setup\.exe$/, ['Codex Config Studio'], ['latest Setup.exe verified Authenticode NotSigned on 2026-08-22; desktop/electron-builder.config.cjs: Codex Config Studio identity'], undefined, []),
  'wildline-nation': squirrel('wildline-nation-squirrel', 'wildline-nation', /^Wildline-Nation-Setup-[0-9A-Za-z.+-]+\.exe$/, ['Wildline Nation'], ['latest Wildline-Nation-Setup.exe verified Authenticode NotSigned on 2026-08-22; package.json: Squirrel.Windows target'], undefined, []),
  'linux-image-forge': squirrel('linux-image-forge-squirrel', 'linux-image-forge', /^LinuxImageForge-[0-9A-Za-z.+-]+-Setup\.exe$/, ['Linux Image Forge'], ['latest LinuxImageForge Setup.exe verified Authenticode NotSigned on 2026-08-22; assets/icon.ico first-party identity'], undefined, []),
  'material-vm-labs': squirrel('material-vm-labs-squirrel', 'material-vm-labs', /^MaterialVmLabsSetup\.exe$/, ['Material VM Labs'], ['release v0.1.0-build00095 publishes MaterialVmLabsSetup.exe, RELEASES and a full .nupkg with GitHub SHA-256 digests (read 2026-12-10)'], undefined, []),
  'material-file-encryptor': squirrel('material-file-encryptor-squirrel', 'material-file-encryptor', /^MaterialFileEncryptor-Setup\.exe$/, ['Material File Encryptor'], ['release v1.1189.1 publishes MaterialFileEncryptor-Setup.exe, RELEASES and a full .nupkg with GitHub SHA-256 digests (read 2026-12-10)'], undefined, []),
  'download-manager': squirrel('download-manager-squirrel', 'download-manager', /^Setup\.exe$/, ['Download Manager'], ['release v1.0.56.1 publishes Setup.exe, RELEASES and DownloadManager full .nupkg with GitHub SHA-256 digests (read 2026-12-10); the separate DeployAssistantSetup.exe is not selected'], undefined, []),
  'map-editor': squirrel('map-editor-squirrel', 'map-editor', /^Map\.EditorSetup\.exe$/, ['Map Editor'], ['release v0.1.269 publishes Map.EditorSetup.exe, RELEASES-MapEditor and a full .nupkg with GitHub SHA-256 digests (read 2026-12-10); the deploy setup is not selected'], undefined, []),
  'material-asus-router': squirrel('material-asus-router-squirrel', 'material-asus-router', /^Material-Asus-Router-Setup\.exe$/, ['Material Asus Router'], ['release v0.1.0-147 publishes Material-Asus-Router-Setup.exe, RELEASES and a full .nupkg with GitHub SHA-256 digests (read 2026-12-10)'], undefined, []),
  'ham-deploy-assistant': squirrel('ham-deploy-assistant-squirrel', 'ham-deploy-assistant', /^HAM-Deploy-Assistant-Setup\.exe$/, ['HAM Deploy Assistant'], ['release v2026.11.3.591 publishes HAM-Deploy-Assistant-Setup.exe and a full .nupkg with GitHub SHA-256 digests (read 2026-12-10)'], undefined, []),
};

export function adapterFor(appId: string): InstallAdapter {
  const parsed = catalogAppIdSchema.parse(appId);
  return INSTALL_ADAPTERS[parsed];
}

/** Launch support is explicit adapter data: portable paths or reviewed executable basenames only. */
export function adapterSupportsLaunch(appId: string): boolean {
  const adapter = adapterFor(appId);
  return adapter.supported && (adapter.family === 'portable-zip'
    || (adapter.launchExecutableNames?.length ?? 0) > 0
    || (adapter.launchExecutableRelativePaths?.length ?? 0) > 0);
}

export function selectInstallerAsset<T extends { name: string }>(adapter: InstallAdapter, assets: readonly T[]): T {
  if (!adapter.supported) throw new Error(adapter.blocker);
  const matches = assets.filter((asset) => adapter.assetPattern.test(asset.name));
  if (matches.length !== 1) throw new Error(`Expected exactly one asset for ${adapter.id}; found ${matches.length}.`);
  return matches[0];
}

export function validateAdapterCoverage(): void {
  const keys = Object.keys(INSTALL_ADAPTERS).sort();
  const expected = [...CATALOG_APP_IDS].sort();
  if (keys.length !== expected.length || keys.some((key, index) => key !== expected[index])) {
    throw new Error('The hand-written catalog application adapter map is incomplete.');
  }
  for (const appId of CATALOG_APP_IDS) {
    const adapter = INSTALL_ADAPTERS[appId];
    if (adapter.appId !== appId) throw new Error(`Adapter ${adapter.id} is assigned to the wrong application.`);
    if (adapter.supported && adapter.packageType === 'unsupported') throw new Error(`Supported adapter ${adapter.id} has an unsupported package type.`);
    if (!adapter.supported && adapter.packageType !== 'unsupported') throw new Error(`Blocked adapter ${adapter.id} is silently labelled installable.`);
    if (adapter.supported && adapter.family !== 'portable-zip') {
      const launchNames = adapter.launchExecutableNames ?? [];
      if (new Set(launchNames.map((name) => name.toLocaleLowerCase())).size !== launchNames.length
        || launchNames.some((name) => path.basename(name) !== name || !/^[^\\/:*?"<>|\r\n]{1,128}\.exe$/i.test(name))) {
        throw new Error(`Adapter ${adapter.id} has an invalid or duplicate launch executable identity.`);
      }
      const launchPaths = adapter.launchExecutableRelativePaths ?? [];
      const normalizedPaths = launchPaths.map((relative) => relative.replaceAll('\\', '/'));
      if (new Set(normalizedPaths.map((relative) => relative.toLocaleLowerCase())).size !== normalizedPaths.length
        || normalizedPaths.some((relative) => path.posix.isAbsolute(relative)
          || path.posix.normalize(relative) !== relative
          || relative.startsWith('../')
          || !/^(?:[^/:*?"<>|\r\n]+\/)*[^/:*?"<>|\r\n]{1,128}\.exe$/i.test(relative))) {
        throw new Error(`Adapter ${adapter.id} has an invalid or duplicate launch executable relative path.`);
      }
    }
  }
}

validateAdapterCoverage();
