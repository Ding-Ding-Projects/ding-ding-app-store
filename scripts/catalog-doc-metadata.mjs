// Catalog documentation is deliberately derived only from reviewed repository metadata.
// It is not a provider README importer and must never contain installer commands, paths,
// release URLs, or external assets.

export const CATALOG_ARTICLE_PREFIX = 'catalog-app-';

/**
 * Hand-written completeness inventory for every reviewed adapter. Keep the explanation
 * intentionally high-level: `src/main/install-adapters.ts` remains the executable authority.
 */
export const CATALOG_ADAPTER_DOCUMENTATION = Object.freeze({
  'lowlevel-computer-use-mcp': { adapterId: 'lowlevel-computer-use-mcp-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'material-download-manager': { adapterId: 'material-download-manager-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'material-designer': { adapterId: 'material-designer-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'material-bluemap': { adapterId: 'material-bluemap-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'desktop-material': { adapterId: 'desktop-material-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'home-assistant-ac-defender': { adapterId: 'home-assistant-ac-defender-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'material-email': { adapterId: 'material-email-nsis', status: 'reviewed', family: 'NSIS' },
  opencodex: { adapterId: 'opencodex-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'qbittorrent-material': { adapterId: 'qbittorrent-material-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'material-winscp': { adapterId: 'material-winscp-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'dim-sum-atlas': { adapterId: 'dim-sum-atlas-portable-zip', status: 'reviewed', family: 'managed portable ZIP' },
  'win-ssh-copy-id': { adapterId: 'win-ssh-copy-id-no-release', status: 'blocked', blocker: 'The public repository has no published release, so there is no immutable installer asset to verify or run.' },
  'material-office': { adapterId: 'material-office-nsis', status: 'reviewed', family: 'NSIS', proofStatus: 'blocked-until-proof' },
  'minecraft-world-downloader': { adapterId: 'minecraft-world-downloader-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'codex-material': { adapterId: 'codex-material-msi', status: 'reviewed', family: 'MSI' },
  'libreoffice-material': { adapterId: 'libreoffice-material-msi', status: 'reviewed', family: 'MSI' },
  'thunderbird-desktop': { adapterId: 'thunderbird-desktop-mozilla-nsis', status: 'reviewed', family: 'Mozilla NSIS' },
  'bambu-studio': { adapterId: 'bambu-studio-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  keepassxc: { adapterId: 'keepassxc-msi', status: 'reviewed', family: 'MSI' },
  'jdownloader-material': { adapterId: 'jdownloader-material-jpackage', status: 'reviewed', family: 'jpackage EXE', proofStatus: 'blocked-until-proof' },
  'ha-bambulab': { adapterId: 'ha-bambulab-external-home-assistant', status: 'blocked', blocker: 'The release is a HACS custom-component ZIP. A fresh Windows installation has no canonical local Home Assistant configuration target, and choosing a remote Home Assistant instance requires account/host authorization that this catalog adapter cannot infer.' },
  winforge: { adapterId: 'winforge-portable-zip', status: 'reviewed', family: 'managed portable ZIP' },
  wimforge: { adapterId: 'wimforge-portable-zip', status: 'reviewed', family: 'managed portable ZIP' },
  'photo-viewer': { adapterId: 'photo-viewer-empty-release', status: 'blocked', blocker: 'The latest public release exists but contains no assets, so there is no installer byte stream to verify or run.' },
  'material-minecraft-map-editor': { adapterId: 'material-minecraft-map-editor-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'material-gitlab': { adapterId: 'material-gitlab-no-reviewed-installer', status: 'blocked', blocker: 'The public repository publishes no release for the Material GitLab catalog product. Its root build-installer.bat produces a source ZIP, while the Windows release workflow packages two separately identified tools, so there is no immutable product installer to verify or run.' },
  'material-tax-reporting': { adapterId: 'material-tax-reporting-squirrel', status: 'reviewed', family: 'Squirrel.Windows' },
  'farming-game': { adapterId: 'farming-game-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-cookie-clicker': { adapterId: 'material-cookie-clicker-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-encryption': { adapterId: 'material-encryption-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-ollama': { adapterId: 'material-ollama-inno', status: 'reviewed', family: 'Inno Setup', proofStatus: 'blocked-until-proof' },
  'material-sandbox': { adapterId: 'material-sandbox-inno', status: 'reviewed', family: 'Inno Setup', proofStatus: 'blocked-until-proof' },
  'material-tools': { adapterId: 'material-tools-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-virtualbox': { adapterId: 'material-virtualbox-nsis', status: 'reviewed', family: 'NSIS', proofStatus: 'blocked-until-proof' },
  'material-winforge': { adapterId: 'material-winforge-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-winutil': { adapterId: 'material-winutil-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  meadowmark: { adapterId: 'meadowmark-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'minecraft-server-command-center': { adapterId: 'minecraft-server-command-center-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'minecraft-server-studio': { adapterId: 'minecraft-server-studio-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'sprout-hollow-valley': { adapterId: 'sprout-hollow-valley-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-vibe-coding': { adapterId: 'material-vibe-coding-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'aws-command-cockpit': { adapterId: 'aws-command-cockpit-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-nodeterm': { adapterId: 'material-nodeterm-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-ffmpeg': { adapterId: 'material-ffmpeg-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-unigetui': { adapterId: 'material-unigetui-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-ytdlp': { adapterId: 'material-ytdlp-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'codex-config-studio': { adapterId: 'codex-config-studio-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'wildline-nation': { adapterId: 'wildline-nation-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'linux-image-forge': { adapterId: 'linux-image-forge-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-vm-labs': { adapterId: 'material-vm-labs-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-file-encryptor': { adapterId: 'material-file-encryptor-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'download-manager': { adapterId: 'download-manager-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'map-editor': { adapterId: 'map-editor-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'material-asus-router': { adapterId: 'material-asus-router-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
  'ham-deploy-assistant': { adapterId: 'ham-deploy-assistant-squirrel', status: 'reviewed', family: 'Squirrel.Windows', proofStatus: 'blocked-until-proof' },
});

export function catalogArticleId(appId) {
  if (!Object.hasOwn(CATALOG_ADAPTER_DOCUMENTATION, appId)) throw new Error(`Unknown catalog application ID: ${appId}`);
  return `${CATALOG_ARTICLE_PREFIX}${appId}`;
}

export function catalogAdapterDocumentation(record) {
  const metadata = CATALOG_ADAPTER_DOCUMENTATION[record.id];
  if (!metadata) throw new Error(`Unknown catalog application ID: ${record.id}`);
  if (!['not-required', 'blocked-until-proof', 'verified'].includes(record.proofStatus)) throw new Error(`${record.id}: proof status must be explicit`);
  if (record.proofStatus === 'blocked-until-proof' && typeof record.proofTargetId !== 'string') throw new Error(`${record.id}: blocked proof status requires a proof target`);
  if (record.proofStatus !== 'blocked-until-proof' && record.proofTargetId !== null) throw new Error(`${record.id}: only blocked proof status may name a proof target`);
  if (metadata.adapterId !== record.adapterId) throw new Error(`${record.id}: catalog adapter ID does not match generated documentation metadata`);
  if (metadata.status === 'reviewed' && record.availability !== 'installable') throw new Error(`${record.id}: reviewed adapter must be installable`);
  if (metadata.status === 'blocked' && record.availability !== 'unsupported') throw new Error(`${record.id}: blocked adapter must be unsupported`);
  if (metadata.proofStatus && record.proofStatus !== metadata.proofStatus) throw new Error(`${record.id}: proof status must be ${metadata.proofStatus}`);
  return metadata;
}
