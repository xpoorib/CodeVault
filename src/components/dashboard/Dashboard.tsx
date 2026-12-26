import {
  Activity,
  ArrowUpRight,
  Clock3,
  Database,
  FolderPlus,
  PanelsTopLeft,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { ActivityAction, BootstrapData } from '../../../shared/types';
import { formatActivityDate, formatDate } from '../../lib/utils';
import { Button } from '../ui/Button';

interface DashboardProps {
  data: BootstrapData;
  onCreateWorkspace: () => void;
  onManageWorkspaces: () => void;
}

const activityDetails: Record<ActivityAction, { label: string; icon: typeof Activity }> = {
  'workspace.created': { label: 'created', icon: FolderPlus },
  'workspace.updated': { label: 'updated', icon: Pencil },
  'workspace.deleted': { label: 'deleted', icon: Trash2 },
};

function Stat({ label, value, note, icon: Icon }: { label: string; value: string | number; note: string; icon: typeof Activity }) {
  return (
    <div className="panel relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="eyebrow">{label}</div>
        <Icon size={16} className="text-vault-400" />
      </div>
      <div className="mt-5 truncate text-2xl font-semibold tracking-[-0.04em] text-vault-100">{value}</div>
      <div className="mt-1.5 text-[11px] text-vault-400">{note}</div>
    </div>
  );
}

export function Dashboard({ data, onCreateWorkspace, onManageWorkspaces }: DashboardProps) {
  const { workspaces, activeWorkspace, startupWorkspaceId, recentActivity } = data;
  const startupWorkspace = workspaces.find((workspace) => workspace.id === startupWorkspaceId);

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-7 p-5 sm:p-7 lg:p-9">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="eyebrow mb-3 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> Your workspace</div>
          <h1 className="max-w-2xl text-3xl font-semibold tracking-[-0.05em] text-vault-100 sm:text-4xl">
            Make space for better work.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-vault-400">
            A clear view of your local development environment, with room for everything you’re building.
          </p>
        </div>
        <Button onClick={onCreateWorkspace} className="self-start sm:self-auto"><Plus size={16} /> New workspace</Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Workspace overview">
        <Stat label="Workspaces" value={workspaces.length} note="Organized around your work" icon={PanelsTopLeft} />
        <Stat label="Active workspace" value={activeWorkspace?.name ?? 'None'} note={startupWorkspace ? `Startup: ${startupWorkspace.name}` : 'Choose a startup workspace'} icon={Activity} />
        <Stat label="Storage" value="SQLite" note="Local & persistent" icon={Database} />
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-sm font-semibold text-vault-100">Recent activity</h2>
              <p className="mt-1 text-[11px] text-vault-400">Your latest workspace changes</p>
            </div>
            <Clock3 size={17} className="text-vault-400" />
          </div>
          {recentActivity.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-vault-400"><Activity size={19} /></div>
              <h3 className="mt-4 text-sm font-medium text-vault-200">A fresh start</h3>
              <p className="mt-2 max-w-xs text-xs leading-5 text-vault-400">Create or edit a workspace and its activity will appear here.</p>
              <Button variant="ghost" size="sm" className="mt-4" onClick={onCreateWorkspace}>Create a workspace <ArrowUpRight size={14} /></Button>
            </div>
          ) : (
            <ol className="divide-y divide-white/[0.055]">
              {recentActivity.map((activity) => {
                const details = activityDetails[activity.action];
                const Icon = details.icon;
                return (
                  <li key={activity.id} className="flex items-start gap-3.5 px-5 py-4 sm:px-6">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.025] text-vault-400"><Icon size={15} /></div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm leading-5 text-vault-300">
                        <span className="font-medium text-vault-100">{activity.workspaceName}</span>{' '}
                        <span className="text-vault-400">{details.label}</span>
                      </p>
                      <p className="mt-1 font-mono text-[10px] text-vault-400">{formatActivityDate(activity.createdAt)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <aside className="space-y-5">
          <section className="panel p-5">
            <div className="eyebrow mb-5">Workspace details</div>
            {activeWorkspace ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: activeWorkspace.color }} />
                  <h2 className="truncate text-base font-semibold text-vault-100">{activeWorkspace.name}</h2>
                </div>
                <p className="mt-3 min-h-10 text-xs leading-5 text-vault-400">{activeWorkspace.description || 'No description yet.'}</p>
                <dl className="mt-5 space-y-3 border-t border-white/[0.07] pt-4 text-xs">
                  <div className="flex justify-between gap-3"><dt className="text-vault-400">Created</dt><dd className="text-vault-300">{formatDate(activeWorkspace.createdAt)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-vault-400">Startup</dt><dd className="text-vault-300">{startupWorkspaceId === activeWorkspace.id ? 'Yes' : 'No'}</dd></div>
                </dl>
                <Button variant="secondary" size="sm" className="mt-5 w-full" onClick={onManageWorkspaces}>Manage workspaces <ArrowUpRight size={14} /></Button>
              </>
            ) : (
              <p className="text-sm text-vault-400">Select a workspace to see its details.</p>
            )}
          </section>
          <section className="rounded-2xl border border-accent/15 bg-accent/[0.055] p-5">
            <ShieldCheck size={20} className="text-accent" />
            <h2 className="mt-4 text-sm font-semibold text-vault-100">Local-first by design</h2>
            <p className="mt-2 text-xs leading-5 text-vault-400">Your workspace data stays on this device. No account or cloud connection required.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
