import { z } from 'zod';

/**
 * Private apps are never part of the public catalog. They are discovered at runtime from the
 * GitHub CLI on the user's own computer, for the account it is signed in to, and only for
 * repositories that account can already reach. Nothing about them is stored in this repository.
 */

export const PRIVATE_APPS_ORGANIZATION = 'Ding-Ding-Projects';

export const privateRepositoryNameSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/);

export type PrivateAppsAccountState = 'missing' | 'signed-out' | 'signed-in' | 'error';

export interface PrivateAppsAccount {
  state: PrivateAppsAccountState;
  /** The GitHub login the CLI is signed in as, when known. */
  login: string | null;
  cliVersion: string | null;
  message: string;
}

/** The single one-click route offered for a row. */
export type PrivateAppRoute = 'install' | 'build-and-install' | 'none';

export interface PrivateAppInstaller {
  name: string;
  sizeBytes: number;
  kind: 'squirrel' | 'msi';
}

export interface PrivateApp {
  repository: string;
  displayName: string;
  description: string;
  url: string;
  defaultBranch: string;
  pushedAt: string | null;
  latestTag: string | null;
  latestPublishedAt: string | null;
  installer: PrivateAppInstaller | null;
  /** Workflow file that can be dispatched to produce a release, when one was found. */
  buildWorkflow: string | null;
  route: PrivateAppRoute;
  /** Why no route is offered, when route is 'none'. */
  blocker: string | null;
  installedTag: string | null;
  clonePath: string | null;
}

export interface PrivateAppsSnapshot {
  account: PrivateAppsAccount;
  apps: PrivateApp[];
  /** Private repositories the account can reach that have neither an installer nor a build workflow. */
  hiddenCount: number;
  checkedAt: string | null;
}

export const PRIVATE_JOB_PHASES = ['queued', 'clone', 'build', 'release', 'download', 'verify', 'install', 'succeeded', 'failed', 'cancelled'] as const;
export type PrivateJobPhase = (typeof PRIVATE_JOB_PHASES)[number];

export interface PrivateJobEvent {
  repository: string;
  route: Exclude<PrivateAppRoute, 'none'>;
  phase: PrivateJobPhase;
  /** 0–100, or null while indeterminate. */
  progress: number | null;
  message: string;
  log: string[];
  commit: string | null;
  runUrl: string | null;
  final: boolean;
  startedAt: string;
}

export const privateJobRequestSchema = z.strictObject({
  repository: privateRepositoryNameSchema,
  decision: z.literal('one-click'),
});
export type PrivateJobRequest = z.infer<typeof privateJobRequestSchema>;

export const privateJobCancelSchema = z.strictObject({
  repository: privateRepositoryNameSchema,
  decision: z.literal('cancel'),
});
export type PrivateJobCancelRequest = z.infer<typeof privateJobCancelSchema>;

const INSTALLER_PATTERNS: ReadonlyArray<[RegExp, PrivateAppInstaller['kind']]> = [
  [/setup\.exe$/i, 'squirrel'],
  [/\.msi$/i, 'msi'],
];

/**
 * Picks the installer the App Store knows how to run without guessing arguments:
 * a Squirrel.Windows `Setup.exe` (`--silent`) or a Windows Installer package (`msiexec /qn`).
 * Any other executable is never run.
 */
export function pickInstallerAsset(assets: ReadonlyArray<{ name: string; size: number }>): PrivateAppInstaller | null {
  for (const [pattern, kind] of INSTALLER_PATTERNS) {
    const match = assets.find((asset) => /^[A-Za-z0-9][A-Za-z0-9 ._()-]{0,199}$/.test(asset.name) && pattern.test(asset.name) && !/arm64|blockmap/i.test(asset.name));
    if (match) return { name: match.name, sizeBytes: match.size, kind };
  }
  return null;
}

const BUILD_WORKFLOW_HINT = /(release|publish|package|installer|build|dist)/i;

/** Orders workflow files so release-like ones are tried first. Only files under .github/workflows qualify. */
export function rankBuildWorkflows(workflows: ReadonlyArray<{ path: string; name: string; state: string }>): string[] {
  return workflows
    .filter((workflow) => workflow.state === 'active' && /^\.github\/workflows\/[A-Za-z0-9_.-]+\.ya?ml$/.test(workflow.path) && BUILD_WORKFLOW_HINT.test(`${workflow.path} ${workflow.name}`))
    .sort((a, b) => score(b) - score(a))
    .map((workflow) => workflow.path);
}

function score(workflow: { path: string; name: string }): number {
  const text = `${workflow.path} ${workflow.name}`.toLowerCase();
  return (text.includes('release') ? 8 : 0) + (text.includes('installer') ? 4 : 0) + (text.includes('package') ? 2 : 0) + (text.includes('build') ? 1 : 0);
}

/** True when a workflow file can be started by hand (workflow_dispatch). */
export function workflowAllowsDispatch(source: string): boolean {
  return /(^|\n)\s*on\s*:[\s\S]*?\bworkflow_dispatch\b/.test(source) || /(^|\n)\s*"?on"?\s*:\s*\[[^\]]*workflow_dispatch/.test(source);
}

export function routeFor(installer: PrivateAppInstaller | null, buildWorkflow: string | null): PrivateAppRoute {
  if (installer) return 'install';
  if (buildWorkflow) return 'build-and-install';
  return 'none';
}

export function displayNameFor(repository: string): string {
  return repository
    .split(/[-_.]+/)
    .filter(Boolean)
    .map((part) => (/^[a-z]/.test(part) ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

/** Parses a GitHub asset digest (`sha256:<hex>`). Anything else is treated as missing. */
export function parseSha256Digest(digest: unknown): string | null {
  if (typeof digest !== 'string') return null;
  const match = /^sha256:([a-f0-9]{64})$/i.exec(digest.trim());
  return match ? match[1].toLowerCase() : null;
}
