import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { UserSettings } from '../../shared/contracts';
import type { PrivateApp, PrivateAppsSnapshot, PrivateJobEvent, PrivateJobPhase } from '../../shared/private-apps';
import { el } from '../el';
import { Icon } from '../icons';
import { label } from '../i18n';
import { highlight, makeMatcher, useSurfaceSearch } from '../search';
import { SearchBox } from '../components/SearchBox';
import { downloadText } from '../files';
import { serializeStructuredExport } from '../../shared/export-registry';
import type { Notify } from '../notify';

const STEPS: ReadonlyArray<{ phase: PrivateJobPhase; en: string; yue: string }> = [
  { phase: 'clone', en: 'Clone the repository', yue: 'Clone repository' },
  { phase: 'build', en: 'Build on GitHub Actions', yue: '喺 GitHub Actions build' },
  { phase: 'release', en: 'Wait for the release', yue: '等 release' },
  { phase: 'download', en: 'Download the installer', yue: '下載安裝程式' },
  { phase: 'verify', en: 'Verify SHA-256', yue: '驗證 SHA-256' },
  { phase: 'install', en: 'Install', yue: '安裝' },
];

function mark(name: string): string {
  return name.split(/\s+/).map((part) => part[0] ?? '').join('').slice(0, 2).toUpperCase() || 'PA';
}

function tone(id: string): string {
  let hash = 0;
  for (const character of id) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return ['violet', 'teal', 'coral', 'amber', 'blue'][hash % 5];
}

function buttonFor(settings: UserSettings, app: PrivateApp): { text: string; icon: string } {
  if (app.route === 'build-and-install') return { text: label(settings, 'Build and install', 'Build 同安裝'), icon: 'construction' };
  if (app.installedTag && app.installedTag === app.latestTag) return { text: label(settings, 'Reinstall', '重新安裝'), icon: 'restart_alt' };
  if (app.installedTag) return { text: label(settings, 'Update', '更新'), icon: 'system_update_alt' };
  return { text: label(settings, 'Install', '安裝'), icon: 'download' };
}

function statusFor(settings: UserSettings, app: PrivateApp): { text: string; kind: string } {
  if (app.route === 'build-and-install') return { text: label(settings, 'Needs a build', '要 build'), kind: 'build' };
  if (app.installedTag && app.installedTag !== app.latestTag) return { text: label(settings, 'Update ready', '有更新'), kind: 'update' };
  if (app.installedTag) return { text: label(settings, 'Installed', '已安裝'), kind: 'installed' };
  return { text: label(settings, 'Not installed', '未安裝'), kind: 'idle' };
}

export function PrivateAppsPage({ settings, notify, openRegex, onRegexHandled }: { settings: UserSettings; notify: Notify; openRegex: boolean; onRegexHandled(): void }) {
  const [snapshot, setSnapshot] = useState<PrivateAppsSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState<PrivateJobEvent | null>(null);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [queue, setQueue] = useState<string[]>([]);
  const search = useSurfaceSearch('private');
  const matcher = useMemo(() => makeMatcher(search.state), [search.state]);
  const consoleRef = useRef<HTMLPreElement | null>(null);

  const load = useCallback(async (refresh: boolean) => {
    setLoading(true);
    try {
      setSnapshot(await window.dingDingStore.privateApps.list(refresh));
    } catch (error) {
      notify({ ok: false, message: error instanceof Error ? error.message : 'Private apps could not be loaded.' });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(false); void window.dingDingStore.privateApps.job().then(setJob); }, [load]);
  useEffect(() => window.dingDingStore.privateApps.subscribe((event) => {
    setJob(event);
    if (event.final) {
      notify({ ok: event.phase === 'succeeded', message: event.message });
      void load(false);
    }
  }), [load, notify]);
  useEffect(() => { consoleRef.current?.scrollTo({ top: consoleRef.current.scrollHeight }); }, [job?.log.length]);

  const busy = job !== null && !job.final;
  const start = useCallback(async (repository: string) => {
    const result = await window.dingDingStore.privateApps.start(repository);
    notify({ ok: result.ok, message: result.message });
  }, [notify]);

  // Bulk "one click" runs the selected rows one after another.
  useEffect(() => {
    if (busy || queue.length === 0) return;
    const [next, ...rest] = queue;
    setQueue(rest);
    void start(next);
  }, [busy, queue, start]);

  const apps = snapshot?.apps ?? [];
  const shown = apps.filter((app) => matcher(`${app.displayName}\n${app.repository}\n${app.description}`));
  const account = snapshot?.account;
  const jobApp = job ? apps.find((app) => app.repository === job.repository) : undefined;
  const activeIndex = job ? STEPS.findIndex((step) => step.phase === job.phase) : -1;

  const exportList = () => {
    const records = shown.filter((app) => selected.size === 0 || selected.has(app.repository));
    downloadText('ding-ding-app-store-private.json', serializeStructuredExport({ kind: 'ding-ding-app-store.private-apps', schemaVersion: 1, exportedAt: new Date().toISOString(), apps: records }), 'application/json');
    notify({ ok: true, message: `Exported ${records.length} private app records.` });
  };

  if (!loading && account && account.state !== 'signed-in') {
    const copy = account.state === 'missing'
      ? { title: label(settings, 'GitHub CLI not found', '搵唔到 GitHub CLI'), body: label(settings, 'Private apps come from your own GitHub account through the GitHub CLI. Install it, sign in once, and they appear here. The public catalog keeps working without it.', '私人 app 經 GitHub CLI 由你自己嘅 GitHub 帳戶嚟。裝好、登入一次就會見到。公開目錄唔受影響。'), command: 'winget install GitHub.cli' }
      : account.state === 'signed-out'
        ? { title: label(settings, 'Sign in to see your private apps', '登入先睇到私人 app'), body: label(settings, 'The GitHub CLI is installed but not signed in. Sign in once in a terminal. The App Store never sees your token; it only asks the CLI what you can reach.', 'GitHub CLI 已安裝但未登入。喺 terminal 登入一次。App Store 唔會見到你嘅 token。'), command: 'gh auth login' }
        : { title: label(settings, 'Could not reach GitHub', '連唔到 GitHub'), body: account.message, command: 'gh auth status' };
    return (
      <section className="glass-panel private-empty" {...el('private-empty')}>
        <span className="glass-orb" aria-hidden="true"><Icon>lock</Icon></span>
        <h2>{copy.title}</h2>
        <p>{copy.body}</p>
        <div className="glass-command"><code>{copy.command}</code><button className="text-button" onClick={() => { void navigator.clipboard.writeText(copy.command); notify({ ok: true, message: 'Copied.' }); }}><Icon>content_copy</Icon>{label(settings, 'Copy', '複製')}</button></div>
        <button className="filled-button" onClick={() => void load(true)}><Icon>refresh</Icon>{label(settings, 'Check again', '再檢查')}</button>
      </section>
    );
  }

  return (
    <div className="private-apps" {...el('private-apps')}>
      <section className="glass-panel private-hero" {...el('private-hero')}>
        <span className="glass-orb" aria-hidden="true"><Icon>lock_open</Icon></span>
        <div className="private-hero-copy">
          <h2>{label(settings, 'Your private apps', '你嘅私人 app')}</h2>
          <p>{account?.login ? label(settings, `GitHub CLI signed in as ${account.login}. These come from private Ding-Ding-Projects repositories you can reach and are never part of the public catalog.`, `GitHub CLI 以 ${account.login} 登入。呢啲係你可以存取嘅私人 repository，唔屬於公開目錄。`) : label(settings, 'Checking the GitHub CLI…', '檢查緊 GitHub CLI…')}</p>
        </div>
        <div className="private-hero-count"><strong>{apps.length}</strong><span>{label(settings, 'one-click ready', '一鍵就緒')}</span></div>
        <button className="tonal-button" disabled={loading} onClick={() => void load(true)}><Icon>refresh</Icon>{loading ? label(settings, 'Refreshing…', '更新緊…') : label(settings, 'Refresh', '重新整理')}</button>
      </section>

      <SearchBox surface="private" settings={settings} placeholder={label(settings, 'Search private apps and repositories', '搵私人 app 同 repository')} openBuilder={openRegex} onBuilderHandled={onRegexHandled} />

      <div className="glass-panel bulk-toolbar private-bulk">
        <strong aria-live="polite">{label(settings, `${selected.size} selected · ${shown.length} shown`, `揀咗 ${selected.size} · 顯示 ${shown.length}`)}</strong>
        <button className="text-button" disabled={!shown.length} onClick={() => setSelected(new Set(shown.map((app) => app.repository)))}>{label(settings, 'Select all shown', '揀晒')}</button>
        <button className="text-button" disabled={!selected.size} onClick={() => setSelected(new Set())}>{label(settings, 'Clear', '清除')}</button>
        <button className="filled-button" disabled={!selected.size || busy || queue.length > 0} onClick={() => { setQueue([...selected]); setSelected(new Set()); }}><Icon>bolt</Icon>{label(settings, `Install ${selected.size} in one click`, `一鍵安裝 ${selected.size} 個`)}</button>
        <button className="text-button" disabled={!shown.length} onClick={exportList}><Icon>download</Icon>{label(settings, 'Export JSON', '匯出 JSON')}</button>
        {snapshot?.hiddenCount ? <span className="muted">{label(settings, `${snapshot.hiddenCount} private repositories have no installer or release workflow`, `${snapshot.hiddenCount} 個私人 repository 冇安裝程式或 release workflow`)}</span> : null}
      </div>

      {loading && !snapshot && <div className="private-list" aria-label={label(settings, 'Loading private apps', '載入緊私人 app')}>{Array.from({ length: 4 }, (_, index) => <div className="glass-skeleton" key={index} />)}</div>}

      {snapshot && !shown.length && !loading && (
        <section className="glass-panel private-empty"><span className="glass-orb" aria-hidden="true"><Icon>inventory_2</Icon></span><h2>{label(settings, 'No private apps yet', '未有私人 app')}</h2><p>{label(settings, 'None of the private repositories you can reach have a Windows installer release or a release workflow to build one.', '你可以存取嘅私人 repository 都冇 Windows 安裝程式或 release workflow。')}</p></section>
      )}

      <section className="private-list">
        {shown.map((app, index) => {
          const button = buttonFor(settings, app);
          const status = statusFor(settings, app);
          const running = job?.repository === app.repository && !job.final;
          return (
            <article key={app.repository} className={`glass-row ${running ? 'running' : ''}`} style={{ animationDelay: `${index * 50}ms` }} data-private-app={app.repository} {...el('private-row')}>
              <label className="selection-check"><input type="checkbox" checked={selected.has(app.repository)} onChange={(event) => setSelected((current) => { const next = new Set(current); if (event.currentTarget.checked) next.add(app.repository); else next.delete(app.repository); return next; })} /><span className="visually-hidden">{label(settings, `Select ${app.displayName}`, `揀選 ${app.displayName}`)}</span></label>
              <span className="app-avatar" data-app-tone={tone(app.repository)} aria-hidden="true"><span className="app-avatar-glyph">{mark(app.displayName)}</span></span>
              <div className="glass-row-copy">
                <div className="glass-row-title"><h3>{highlight(search.state, app.displayName)}</h3><span className="private-chip">{label(settings, 'PRIVATE', '私人')}</span></div>
                <span className="muted">{app.repository}{app.description ? ` · ${app.description}` : ''}</span>
              </div>
              <div className="glass-row-meta"><strong>{app.latestTag ?? label(settings, 'No release yet', '未有 release')}</strong><span>{app.installer ? `${app.installer.name} · ${Math.max(1, Math.round(app.installer.sizeBytes / 1_048_576))} MB` : app.buildWorkflow ?? ''}</span></div>
              <span className={`status-pill private-${status.kind}`}>{status.text}</span>
              <button className="filled-button one-click" disabled={busy || queue.length > 0} aria-busy={running} onClick={() => void start(app.repository)}><Icon>{button.icon}</Icon>{running ? label(settings, 'Working…', '做緊…') : button.text}</button>
              <button className="icon-button" aria-label={label(settings, `Open ${app.displayName} on GitHub`, `喺 GitHub 開 ${app.displayName}`)} title="Open on GitHub" onClick={() => void window.dingDingStore.privateApps.open(app.repository, 'repository')}><Icon>open_in_new</Icon></button>
              <button className="icon-button" aria-label={label(settings, `Open ${app.displayName} clone folder`, `開 ${app.displayName} clone 資料夾`)} title={app.clonePath ? 'Open clone folder' : 'Cloned automatically on install'} disabled={!app.clonePath} onClick={() => void window.dingDingStore.privateApps.open(app.repository, 'clone').then((result) => { if (!result.ok) notify(result); })}><Icon>folder_open</Icon></button>
            </article>
          );
        })}
      </section>

      {job && (
        <section className="private-job" aria-live="polite" {...el('private-job')}>
          <div className="glass-panel private-steps">
            <div className="private-steps-head">
              <h3>{jobApp?.displayName ?? job.repository}</h3>
              <span className="muted">{job.commit ? `commit ${job.commit.slice(0, 7)} · ` : ''}{label(settings, `started ${new Date(job.startedAt).toLocaleTimeString()}`, `${new Date(job.startedAt).toLocaleTimeString()} 開始`)}</span>
              {!job.final && job.phase !== 'install' && <button className="text-button danger" onClick={() => void window.dingDingStore.privateApps.cancel(job.repository).then(notify)}><Icon>cancel</Icon>{label(settings, 'Cancel', '取消')}</button>}
            </div>
            <ol>
              {STEPS.filter((step) => job.route === 'build-and-install' || (step.phase !== 'build' && step.phase !== 'release')).map((step) => {
                const index = STEPS.indexOf(step);
                const done = job.phase === 'succeeded' || (activeIndex >= 0 && index < activeIndex);
                const now = index === activeIndex && !job.final;
                const failedHere = job.phase === 'failed' && index === activeIndex;
                return <li key={step.phase} className={`${done ? 'done' : ''} ${now ? 'now' : ''} ${failedHere ? 'failed' : ''}`}><span className="step-dot">{done ? <Icon>check</Icon> : index + 1}</span><span>{label(settings, step.en, step.yue)}</span><span className="step-state">{failedHere ? label(settings, 'Failed', '失敗') : done ? label(settings, 'Done', '完成') : now ? label(settings, 'Working', '做緊') : label(settings, 'Waiting', '等緊')}</span></li>;
              })}
            </ol>
            {job.progress !== null ? <progress max={100} value={job.progress} aria-label={label(settings, 'Overall progress', '整體進度')} /> : <progress aria-label={label(settings, 'Overall progress', '整體進度')} />}
            <p className={job.phase === 'failed' ? 'operation-status warning' : 'muted'}>{job.message}</p>
            {job.runUrl && <a className="text-button" href={job.runUrl} target="_blank" rel="noreferrer"><Icon>open_in_new</Icon>{label(settings, 'Open the run on GitHub', '喺 GitHub 睇 run')}</a>}
          </div>
          <div className="glass-panel private-console">
            <div className="private-console-head"><span className="traffic" aria-hidden="true"><i /><i /><i /></span><strong>{label(settings, 'Live console', '即時 console')}</strong><button className="text-button" onClick={() => { void navigator.clipboard.writeText(job.log.join('\n')); notify({ ok: true, message: 'Copied the log.' }); }}><Icon>content_copy</Icon>{label(settings, 'Copy log', '複製 log')}</button></div>
            <pre ref={consoleRef}>{job.log.join('\n') || '…'}</pre>
          </div>
        </section>
      )}
    </div>
  );
}
