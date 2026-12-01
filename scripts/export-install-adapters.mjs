// Publishes the installer adapters as data/install-adapters.v1.json so other tools (for example a lab's
// Configuration Manager catalog) can install catalog apps silently and detect them, without copying
// these rules by hand. It reads the compiled adapters, so run `npm run build:main` first.
//
//   node scripts/export-install-adapters.mjs          write the file
//   node scripts/export-install-adapters.mjs --check  exit 1 when the file is missing or out of date
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const compiled = path.join(root, 'dist', 'main', 'install-adapters.js');
const target = path.join(root, 'data', 'install-adapters.v1.json');

if (!existsSync(compiled)) {
  console.error(`Missing ${path.relative(root, compiled)}. Run "npm run build:main" first.`);
  process.exit(2);
}
const { INSTALL_ADAPTERS, validateAdapterCoverage } = await import(pathToFileURL(compiled).href);
validateAdapterCoverage();

const pattern = (re) => (re instanceof RegExp ? { source: re.source, flags: re.flags } : undefined);
const adapters = Object.values(INSTALL_ADAPTERS)
  .map((a) => {
    const row = { appId: a.appId, id: a.id, supported: a.supported, family: a.family, packageType: a.packageType };
    if (!a.supported) return { ...row, blockerCode: a.blockerCode, blocker: a.blocker };
    Object.assign(row, { assetPattern: pattern(a.assetPattern) });
    if (a.checksumAssetPattern) row.checksumAssetPattern = pattern(a.checksumAssetPattern);
    if (a.family === 'portable-zip') return { ...row, executableRelativePath: a.executableRelativePath };
    return {
      ...row,
      installArguments: [...a.installArguments],
      registryDisplayNames: [...a.registryDisplayNames],
      launchExecutableNames: [...(a.launchExecutableNames ?? [])],
      uninstallExecutableNames: [...(a.uninstallExecutableNames ?? [])],
      uninstallArguments: [...(a.uninstallArguments ?? [])],
    };
  })
  .sort((x, y) => x.appId.localeCompare(y.appId));

const text = JSON.stringify({ schemaVersion: 1, source: 'src/main/install-adapters.ts', adapters }, null, 2) + '\n';

if (process.argv.includes('--check')) {
  const current = existsSync(target) ? readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';
  if (current !== text) {
    console.error('data/install-adapters.v1.json is out of date. Run "npm run build:main" and "node scripts/export-install-adapters.mjs".');
    process.exit(1);
  }
  console.log(`data/install-adapters.v1.json is current (${adapters.length} adapters).`);
} else {
  writeFileSync(target, text);
  console.log(`Wrote data/install-adapters.v1.json (${adapters.length} adapters).`);
}
