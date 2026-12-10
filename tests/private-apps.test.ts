import { describe, expect, it } from 'vitest';
import { displayNameFor, parseSha256Digest, pickInstallerAsset, rankBuildWorkflows, routeFor, workflowAllowsDispatch } from '../src/shared/private-apps';

describe('private apps helpers', () => {
  it('picks a Squirrel Setup.exe before an MSI and ignores other executables', () => {
    expect(pickInstallerAsset([{ name: 'Tool-1.0.exe', size: 1 }, { name: 'Tool.msi', size: 2 }, { name: 'ToolSetup.exe', size: 3 }])).toEqual({ name: 'ToolSetup.exe', sizeBytes: 3, kind: 'squirrel' });
    expect(pickInstallerAsset([{ name: 'Tool.msi', size: 2 }])?.kind).toBe('msi');
    expect(pickInstallerAsset([{ name: 'Tool-1.0.exe', size: 1 }, { name: 'RELEASES', size: 1 }])).toBeNull();
  });
  it('rejects odd asset names', () => {
    expect(pickInstallerAsset([{ name: '../evil Setup.exe', size: 1 }])).toBeNull();
  });
  it('ranks release workflows first and only active ones', () => {
    expect(rankBuildWorkflows([
      { path: '.github/workflows/pages.yml', name: 'Pages', state: 'active' },
      { path: '.github/workflows/build.yml', name: 'Build', state: 'active' },
      { path: '.github/workflows/release.yml', name: 'Release', state: 'active' },
      { path: '.github/workflows/old-release.yml', name: 'Old release', state: 'disabled_manually' },
    ])).toEqual(['.github/workflows/release.yml', '.github/workflows/build.yml']);
  });
  it('detects workflow_dispatch', () => {
    expect(workflowAllowsDispatch('name: Release\non:\n  push:\n  workflow_dispatch:\n')).toBe(true);
    expect(workflowAllowsDispatch('on: [push, workflow_dispatch]\n')).toBe(true);
    expect(workflowAllowsDispatch('on:\n  push:\n    branches: [main]\n')).toBe(false);
  });
  it('offers exactly one route', () => {
    expect(routeFor({ name: 'a', sizeBytes: 1, kind: 'squirrel' }, '.github/workflows/release.yml')).toBe('install');
    expect(routeFor(null, '.github/workflows/release.yml')).toBe('build-and-install');
    expect(routeFor(null, null)).toBe('none');
  });
  it('parses digests and names', () => {
    expect(parseSha256Digest('sha256:' + 'A'.repeat(64))).toBe('a'.repeat(64));
    expect(parseSha256Digest('md5:abc')).toBeNull();
    expect(parseSha256Digest(null)).toBeNull();
    expect(displayNameFor('material-launcher')).toBe('Material Launcher');
  });
});
