import { execFile, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import {
  PRIVATE_APPS_ORGANIZATION,
  displayNameFor,
  parseSha256Digest,
  pickInstallerAsset,
  privateJobCancelSchema,
  privateJobRequestSchema,
  privateRepositoryNameSchema,
  rankBuildWorkflows,
  routeFor,
  workflowAllowsDispatch,
  type PrivateApp,
  type PrivateAppsAccount,
  type PrivateAppsSnapshot,
  type PrivateJobEvent,
  type PrivateJobPhase,
} from '../shared/private-apps.js';
import { readJson, writeJsonAtomic } from './json-store.js';

/**
 * Runs one fixed command without a shell. Arguments are always built here from validated
 * values; the renderer never supplies any part of a command line.
 */
export interface CommandRunner {
  run(command: 'gh' | 'git' | 'msiexec' | string, args: readonly string[], options?: { cwd?: string; timeoutMs?: number; onSpawn?(child: ChildProcess): void }): Promise<{ code: number; stdout: string; stderr: string }>;
}

export const nodeCommandRunner: CommandRunner = {
  run(command, args, options = {}) {
    return new Promise((resolve) => {
      const child = execFile(command, [...args], {
        cwd: options.cwd,
        timeout: options.timeoutMs ?? 120_000,
        windowsHide: true,
        maxBuffer: 16 * 1024 * 1024,
        env: { ...process.env, GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1', GIT_TERMINAL_PROMPT: '0', NO_COLOR: '1' },
      }, (error, stdout, stderr) => {
        const code = error ? (typeof (error as NodeJS.ErrnoException & { code?: unknown }).code === 'number' ? (error as unknown as { code: number }).code : (error as NodeJS.ErrnoException).code === 'ENOENT' ? 127 : 1) : 0;
        resolve({ code, stdout: String(stdout ?? ''), stderr: String(stderr ?? '') });
      });
      options.onSpawn?.(child);
    });
  },
};

const QUERY = `query($org:String!,$cursor:String){organization(login:$org){repositories(first:100,after:$cursor,privacy:PRIVATE,isArchived:false,orderBy:{field:PUSHED_AT,direction:DESC}){pageInfo{hasNextPage endCursor} nodes{name description url pushedAt defaultBranchRef{name} latestRelease{tagName publishedAt releaseAssets(first:40){nodes{name size}}}}}}}`;

const repoNodeSchema = z.object({
  name: z.string(),
  description: z.string().nullable(),
  url: z.string().url(),
  pushedAt: z.string().nullable(),
  defaultBranchRef: z.object({ name: z.string() }).nullable(),
  latestRelease: z.object({
    tagName: z.string(),
    publishedAt: z.string().nullable(),
    releaseAssets: z.object({ nodes: z.array(z.object({ name: z.string(), size: z.number().int().nonnegative() })) }),
  }).nullable(),
});

const graphResponseSchema = z.object({
  data: z.object({
    organization: z.object({
      repositories: z.object({
        pageInfo: z.object({ hasNextPage: z.boolean(), endCursor: z.string().nullable() }),
        nodes: z.array(repoNodeSchema),
      }),
    }).nullable(),
  }),
});

const workflowListSchema = z.object({ workflows: z.array(z.object({ path: z.string(), name: z.string(), state: z.string() })) });
const contentSchema = z.object({ content: z.string(), encoding: z.literal('base64') });
const releaseSchema = z.object({
  tag_name: z.string(),
  published_at: z.string().nullable(),
  assets: z.array(z.object({ name: z.string(), size: z.number(), digest: z.string().nullable().optional() })),
});
const runListSchema = z.array(z.object({ databaseId: z.number(), headSha: z.string(), status: z.string(), conclusion: z.string().nullable(), createdAt: z.string(), url: z.string() }));
const installedStoreSchema = z.object({ schemaVersion: z.literal(1), installs: z.record(z.string(), z.object({ tag: z.string(), installedAt: z.string(), installer: z.string() })) });
type InstalledStore = z.infer<typeof installedStoreSchema>;

const MAX_DOWNLOAD_BYTES = 1024 * 1024 * 1024;
const BUILD_TIMEOUT_MS = 90 * 60 * 1000;
const RELEASE_WAIT_MS = 10 * 60 * 1000;
const POLL_MS = 10_000;

export interface PrivateAppsServiceOptions {
  dataDirectory: string;
  runner?: CommandRunner;
  emit?(event: PrivateJobEvent): void;
  now?(): Date;
  sleep?(ms: number): Promise<void>;
  sha256File?(file: string): Promise<string>;
}

class CancelledError extends Error {}

async function defaultSha256(file: string): Promise<string> {
  const hash = createHash('sha256');
  await new Promise<void>((resolve, reject) => {
    createReadStream(file).on('data', (chunk) => hash.update(chunk)).on('end', () => resolve()).on('error', reject);
  });
  return hash.digest('hex');
}

interface ActiveJob {
  event: PrivateJobEvent;
  cancelled: boolean;
  children: Set<ChildProcess>;
  runId: number | null;
}

export class PrivateAppsService {
  private readonly runner: CommandRunner;
  private readonly now: () => Date;
  private readonly sleep: (ms: number) => Promise<void>;
  private readonly sha256File: (file: string) => Promise<string>;
  private snapshotCache: PrivateAppsSnapshot | null = null;
  private job: ActiveJob | null = null;

  constructor(private readonly options: PrivateAppsServiceOptions) {
    this.runner = options.runner ?? nodeCommandRunner;
    this.now = options.now ?? (() => new Date());
    this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)));
    this.sha256File = options.sha256File ?? defaultSha256;
  }

  get clonesRoot(): string { return path.join(this.options.dataDirectory, 'private-apps', 'clones'); }
  private get downloadsRoot(): string { return path.join(this.options.dataDirectory, 'private-apps', 'downloads'); }
  private get storeFile(): string { return path.join(this.options.dataDirectory, 'private-apps', 'installed.json'); }

  async account(): Promise<PrivateAppsAccount> {
    const version = await this.runner.run('gh', ['--version'], { timeoutMs: 15_000 });
    if (version.code !== 0) return { state: 'missing', login: null, cliVersion: null, message: 'The GitHub CLI (gh) was not found on this computer.' };
    const cliVersion = /gh version ([0-9][^\s]*)/.exec(version.stdout)?.[1] ?? null;
    const auth = await this.runner.run('gh', ['auth', 'status', '--hostname', 'github.com'], { timeoutMs: 20_000 });
    if (auth.code !== 0) return { state: 'signed-out', login: null, cliVersion, message: 'The GitHub CLI is not signed in to github.com.' };
    const user = await this.runner.run('gh', ['api', 'user', '--jq', '.login'], { timeoutMs: 20_000 });
    const login = user.stdout.trim();
    if (user.code !== 0 || !/^[A-Za-z0-9-]{1,39}$/.test(login)) return { state: 'error', login: null, cliVersion, message: 'The GitHub CLI is signed in but could not read the account.' };
    return { state: 'signed-in', login, cliVersion, message: `Signed in as ${login}.` };
  }

  snapshot(): PrivateAppsSnapshot | null { return this.snapshotCache; }

  async list(): Promise<PrivateAppsSnapshot> {
    const account = await this.account();
    if (account.state !== 'signed-in') {
      this.snapshotCache = { account, apps: [], hiddenCount: 0, checkedAt: this.now().toISOString() };
      return this.snapshotCache;
    }
    const nodes: z.infer<typeof repoNodeSchema>[] = [];
    let cursor: string | null = null;
    for (let page = 0; page < 5; page += 1) {
      const args = ['api', 'graphql', '-f', `query=${QUERY}`, '-F', `org=${PRIVATE_APPS_ORGANIZATION}`];
      if (cursor) args.push('-F', `cursor=${cursor}`);
      const result = await this.runner.run('gh', args, { timeoutMs: 60_000 });
      if (result.code !== 0) {
        this.snapshotCache = { account: { ...account, state: 'error', message: 'GitHub did not answer the private repository query.' }, apps: [], hiddenCount: 0, checkedAt: this.now().toISOString() };
        return this.snapshotCache;
      }
      const parsed = graphResponseSchema.safeParse(JSON.parse(result.stdout || '{}'));
      const repositories = parsed.success ? parsed.data.data.organization?.repositories : undefined;
      if (!repositories) break;
      nodes.push(...repositories.nodes);
      if (!repositories.pageInfo.hasNextPage) break;
      cursor = repositories.pageInfo.endCursor;
    }
    const store = await this.readStore();
    const apps: PrivateApp[] = [];
    let hiddenCount = 0;
    for (const node of nodes) {
      if (!privateRepositoryNameSchema.safeParse(node.name).success) continue;
      const installer = node.latestRelease ? pickInstallerAsset(node.latestRelease.releaseAssets.nodes) : null;
      const buildWorkflow = installer ? null : await this.findBuildWorkflow(node.name);
      const route = routeFor(installer, buildWorkflow);
      if (route === 'none') { hiddenCount += 1; continue; }
      const clonePath = path.join(this.clonesRoot, node.name);
      apps.push({
        repository: node.name,
        displayName: displayNameFor(node.name),
        description: node.description ?? '',
        url: node.url,
        defaultBranch: node.defaultBranchRef?.name ?? 'main',
        pushedAt: node.pushedAt,
        latestTag: node.latestRelease?.tagName ?? null,
        latestPublishedAt: node.latestRelease?.publishedAt ?? null,
        installer,
        buildWorkflow,
        route,
        blocker: null,
        installedTag: store.installs[node.name]?.tag ?? null,
        clonePath: await stat(path.join(clonePath, '.git')).then(() => clonePath, () => null),
      });
    }
    this.snapshotCache = { account, apps, hiddenCount, checkedAt: this.now().toISOString() };
    return this.snapshotCache;
  }

  private async findBuildWorkflow(repository: string): Promise<string | null> {
    const result = await this.runner.run('gh', ['api', `repos/${PRIVATE_APPS_ORGANIZATION}/${repository}/actions/workflows`], { timeoutMs: 30_000 });
    if (result.code !== 0) return null;
    const parsed = workflowListSchema.safeParse(JSON.parse(result.stdout || '{}'));
    if (!parsed.success) return null;
    return rankBuildWorkflows(parsed.data.workflows)[0] ?? null;
  }

  currentJob(): PrivateJobEvent | null { return this.job?.event ?? null; }

  async start(request: unknown): Promise<{ ok: boolean; message: string }> {
    const parsed = privateJobRequestSchema.safeParse(request);
    if (!parsed.success) return { ok: false, message: 'The private app request was not valid.' };
    if (this.job && !this.job.event.final) return { ok: false, message: 'Another private app is still being installed. Wait for it to finish.' };
    const app = this.snapshotCache?.apps.find((candidate) => candidate.repository === parsed.data.repository);
    if (!app || app.route === 'none') return { ok: false, message: 'That private app is not in the latest list. Refresh and try again.' };
    const route = app.route;
    this.job = { cancelled: false, children: new Set(), runId: null, event: { repository: app.repository, route, phase: 'queued', progress: 0, message: 'Starting…', log: [], commit: null, runUrl: null, final: false, startedAt: this.now().toISOString() } };
    void this.runJob(app).catch(() => undefined);
    return { ok: true, message: route === 'install' ? `Installing ${app.displayName}.` : `Building and installing ${app.displayName}.` };
  }

  async cancel(request: unknown): Promise<{ ok: boolean; message: string }> {
    const parsed = privateJobCancelSchema.safeParse(request);
    if (!parsed.success || !this.job || this.job.event.repository !== parsed.data.repository || this.job.event.final) return { ok: false, message: 'Nothing to cancel.' };
    if (this.job.event.phase === 'install') return { ok: false, message: 'The installer is already running and cannot be stopped safely.' };
    this.job.cancelled = true;
    for (const child of this.job.children) child.kill();
    if (this.job.runId !== null) await this.runner.run('gh', ['run', 'cancel', String(this.job.runId), '-R', `${PRIVATE_APPS_ORGANIZATION}/${parsed.data.repository}`], { timeoutMs: 30_000 });
    return { ok: true, message: 'Cancelling…' };
  }

  private update(phase: PrivateJobPhase, progress: number | null, message: string, extra: Partial<PrivateJobEvent> = {}): void {
    if (!this.job) return;
    const log = [...this.job.event.log, `${new Date(this.now()).toISOString().slice(11, 19)}  ${message}`].slice(-200);
    this.job.event = { ...this.job.event, ...extra, phase, progress, message, log, final: phase === 'succeeded' || phase === 'failed' || phase === 'cancelled' };
    this.options.emit?.(this.job.event);
  }

  private checkCancelled(): void { if (this.job?.cancelled) throw new CancelledError('Cancelled.'); }

  private async exec(command: string, args: readonly string[], timeoutMs = 120_000, cwd?: string) {
    const job = this.job;
    const result = await this.runner.run(command, args, { timeoutMs, cwd, onSpawn: (child) => { job?.children.add(child); child.once?.('exit', () => job?.children.delete(child)); } });
    this.checkCancelled();
    return result;
  }

  private async runJob(app: PrivateApp): Promise<void> {
    const slug = `${PRIVATE_APPS_ORGANIZATION}/${app.repository}`;
    try {
      // 1. Clone (always): the repository lands in the App Store's own folder at a recorded commit.
      const ref = app.route === 'install' && app.latestTag ? app.latestTag : app.defaultBranch;
      const commit = await this.cloneRepository(app, ref);
      if (app.route === 'install') {
        await this.installRelease(app, slug, null);
      } else {
        if (!commit) throw new Error('The repository could not be cloned, so there is no commit to build.');
        await this.buildThenInstall(app, slug, commit);
      }
    } catch (error) {
      if (error instanceof CancelledError || this.job?.cancelled) this.update('cancelled', null, 'Cancelled. Nothing was installed.');
      else this.update('failed', null, error instanceof Error ? error.message : 'The operation failed.');
    }
  }

  private async cloneRepository(app: PrivateApp, ref: string): Promise<string | null> {
    this.update('clone', 5, `Cloning ${app.repository} at ${ref}…`);
    await mkdir(this.clonesRoot, { recursive: true });
    const target = path.join(this.clonesRoot, app.repository);
    const exists = await stat(path.join(target, '.git')).then(() => true, () => false);
    if (exists) {
      const dirty = await this.exec('git', ['-C', target, 'status', '--porcelain'], 30_000);
      if (dirty.code === 0 && dirty.stdout.trim()) {
        this.update('clone', 10, 'The existing clone has local changes, so it was left as it is.');
      } else {
        const fetched = await this.exec('git', ['-C', target, 'fetch', '--depth', '1', 'origin', ref], 600_000);
        if (fetched.code !== 0) throw new Error(`Updating the clone failed: ${fetched.stderr.trim().split('\n').pop() ?? 'git fetch failed'}`);
        const checkout = await this.exec('git', ['-C', target, 'checkout', '--detach', 'FETCH_HEAD'], 60_000);
        if (checkout.code !== 0) throw new Error('Checking out the fetched commit failed.');
      }
    } else {
      const cloned = await this.exec('gh', ['repo', 'clone', `${PRIVATE_APPS_ORGANIZATION}/${app.repository}`, target, '--', '--depth', '1', '--branch', ref], 900_000);
      if (cloned.code !== 0) {
        await rm(target, { recursive: true, force: true });
        throw new Error(`Cloning failed: ${cloned.stderr.trim().split('\n').pop() ?? 'gh repo clone failed'}`);
      }
    }
    const head = await this.exec('git', ['-C', target, 'rev-parse', 'HEAD'], 30_000);
    const commit = /^[0-9a-f]{40}$/.test(head.stdout.trim()) ? head.stdout.trim() : null;
    this.update('clone', 15, commit ? `Cloned at ${commit.slice(0, 7)}.` : 'Cloned.', { commit });
    return commit;
  }

  private async buildThenInstall(app: PrivateApp, slug: string, commit: string): Promise<void> {
    const workflow = app.buildWorkflow;
    if (!workflow) throw new Error('No release workflow was found to build this app.');
    const file = path.posix.basename(workflow);
    const source = await this.exec('gh', ['api', `repos/${slug}/contents/${workflow}?ref=${encodeURIComponent(app.defaultBranch)}`], 30_000);
    const content = contentSchema.safeParse(JSON.parse(source.stdout || '{}'));
    const text = content.success ? Buffer.from(content.data.content, 'base64').toString('utf8') : '';
    if (!workflowAllowsDispatch(text)) throw new Error(`${file} cannot be started by hand (no workflow_dispatch trigger), so the App Store cannot build it.`);
    const dispatchedAt = this.now();
    this.update('build', 20, `Starting ${file} on GitHub Actions for ${commit.slice(0, 7)}…`);
    const dispatched = await this.exec('gh', ['workflow', 'run', file, '-R', slug, '--ref', app.defaultBranch], 60_000);
    if (dispatched.code !== 0) throw new Error(`GitHub refused to start ${file}: ${dispatched.stderr.trim().split('\n').pop() ?? ''}`);
    const deadline = dispatchedAt.getTime() + BUILD_TIMEOUT_MS;
    let run: z.infer<typeof runListSchema>[number] | undefined;
    while (this.now().getTime() < deadline) {
      await this.sleep(POLL_MS);
      this.checkCancelled();
      const listed = await this.exec('gh', ['run', 'list', '-R', slug, '--workflow', file, '--event', 'workflow_dispatch', '--limit', '10', '--json', 'databaseId,headSha,status,conclusion,createdAt,url'], 30_000);
      const runs = runListSchema.safeParse(JSON.parse(listed.stdout || '[]'));
      run = runs.success ? runs.data.find((candidate) => candidate.headSha === commit && Date.parse(candidate.createdAt) >= dispatchedAt.getTime() - 60_000) : undefined;
      if (!run) { this.update('build', 22, 'Waiting for GitHub to queue the run…'); continue; }
      if (this.job) this.job.runId = run.databaseId;
      if (run.status !== 'completed') { this.update('build', 40, `Run ${run.databaseId} is ${run.status.replace('_', ' ')}…`, { runUrl: run.url }); continue; }
      if (run.conclusion !== 'success') throw new Error(`Run ${run.databaseId} finished with ${run.conclusion ?? 'no result'}. Nothing was installed.`);
      this.update('release', 60, `Run ${run.databaseId} succeeded. Waiting for its release…`, { runUrl: run.url });
      break;
    }
    if (!run || run.status !== 'completed') throw new Error('The build did not finish in time. Nothing was installed.');
    await this.installRelease(app, slug, dispatchedAt);
  }

  private async installRelease(app: PrivateApp, slug: string, notBefore: Date | null): Promise<void> {
    let release: z.infer<typeof releaseSchema> | null = null;
    const waitUntil = this.now().getTime() + (notBefore ? RELEASE_WAIT_MS : 0);
    do {
      this.checkCancelled();
      const result = await this.exec('gh', ['api', `repos/${slug}/releases/latest`], 30_000);
      const parsed = releaseSchema.safeParse(JSON.parse(result.stdout || '{}'));
      if (parsed.success && (!notBefore || (parsed.data.published_at && Date.parse(parsed.data.published_at) >= notBefore.getTime() - 60_000))) { release = parsed.data; break; }
      if (notBefore) await this.sleep(POLL_MS);
    } while (this.now().getTime() < waitUntil);
    if (!release) throw new Error(notBefore ? 'The build succeeded but no new release appeared.' : 'The latest release could not be read.');
    const picked = pickInstallerAsset(release.assets);
    const asset = picked ? release.assets.find((candidate) => candidate.name === picked.name) : undefined;
    if (!picked || !asset) throw new Error(`Release ${release.tag_name} has no Setup.exe or .msi installer.`);
    if (asset.size > MAX_DOWNLOAD_BYTES) throw new Error('The installer is larger than the 1 GB limit.');
    const digest = parseSha256Digest(asset.digest);
    if (!digest) throw new Error(`GitHub reports no SHA-256 digest for ${asset.name}, so it was not downloaded or run.`);

    const folder = path.join(this.downloadsRoot, `${app.repository}-${release.tag_name.replace(/[^A-Za-z0-9._-]/g, '_')}`);
    await rm(folder, { recursive: true, force: true });
    await mkdir(folder, { recursive: true });
    this.update('download', 70, `Downloading ${asset.name} from ${release.tag_name}…`);
    const download = await this.exec('gh', ['release', 'download', release.tag_name, '-R', slug, '--pattern', asset.name.replace(/[[\]*?]/g, '?'), '--dir', folder, '--clobber'], 1_800_000);
    if (download.code !== 0) throw new Error(`The download failed: ${download.stderr.trim().split('\n').pop() ?? ''}`);
    const files = await readdir(folder);
    if (files.length !== 1 || files[0] !== asset.name) throw new Error('The download did not produce exactly the expected installer.');
    const installerPath = path.join(folder, asset.name);

    this.update('verify', 80, 'Checking SHA-256 against GitHub’s digest…');
    const actual = await this.sha256File(installerPath);
    if (actual !== digest) {
      await rm(folder, { recursive: true, force: true });
      throw new Error('The SHA-256 did not match GitHub’s digest. The file was deleted and nothing was run.');
    }
    this.update('verify', 85, `SHA-256 matches (${digest.slice(0, 12)}…).`);
    this.checkCancelled();

    this.update('install', 90, `Running ${asset.name}…`);
    const result = picked.kind === 'squirrel'
      ? await this.runner.run(installerPath, ['--silent'], { timeoutMs: 1_800_000 })
      : await this.runner.run('msiexec', ['/i', installerPath, '/qn', '/norestart'], { timeoutMs: 1_800_000 });
    if (result.code !== 0 && !(picked.kind === 'msi' && result.code === 3010)) throw new Error(`The installer exited with code ${result.code}. The app may not be installed.`);
    const store = await this.readStore();
    store.installs[app.repository] = { tag: release.tag_name, installedAt: this.now().toISOString(), installer: asset.name };
    await writeJsonAtomic(this.storeFile, store);
    if (this.snapshotCache) this.snapshotCache = { ...this.snapshotCache, apps: this.snapshotCache.apps.map((candidate) => candidate.repository === app.repository ? { ...candidate, installedTag: release!.tag_name } : candidate) };
    await rm(folder, { recursive: true, force: true });
    this.update('succeeded', 100, `${app.displayName} ${release.tag_name} installed${result.code === 3010 ? '; Windows asks for a restart to finish' : ''}.`);
  }

  private async readStore(): Promise<InstalledStore> {
    const value = await readJson<unknown>(this.storeFile, null);
    const parsed = installedStoreSchema.safeParse(value);
    return parsed.success ? parsed.data : { schemaVersion: 1, installs: {} };
  }
}
