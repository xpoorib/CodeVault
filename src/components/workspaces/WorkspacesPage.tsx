import { ArrowUpRight, FolderPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import type { BootstrapData, Workspace } from '../../../shared/types';
import { formatDate } from '../../lib/utils';
import { Button } from '../ui/Button';

interface WorkspacesPageProps {
  data: BootstrapData;
  onCreateWorkspace: () => void;
  onEditWorkspace: (workspace: Workspace) => void;
  onDeleteWorkspace: (workspace: Workspace) => void;
  onSetStartup: (id: string) => void;
  onOpenWorkspace: (id: string) => void;
}

export function WorkspacesPage({
  data,
  onCreateWorkspace,
  onEditWorkspace,
  onDeleteWorkspace,
  onSetStartup,
  onOpenWorkspace,
}: WorkspacesPageProps) {
  const { workspaces, activeWorkspace, startupWorkspaceId } = data;

  return (
    <div className="mx-auto w-full max-w-[1400px] p-5 sm:p-7 lg:p-9">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="eyebrow mb-3">Organization</div>
          <h1 className="text-3xl font-semibold tracking-[-0.05em] text-vault-100 sm:text-4xl">Workspaces</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-vault-400">
            Give each part of your development life a dedicated place. Workspaces never move your project files.
          </p>
        </div>
        <Button onClick={onCreateWorkspace}><Plus size={16} /> New workspace</Button>
      </section>

      <div className="mt-8 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {workspaces.map((workspace) => {
          const isActive = activeWorkspace?.id === workspace.id;
          const isStartup = startupWorkspaceId === workspace.id;
          return (
            <article key={workspace.id} className="panel group flex min-h-64 flex-col p-5 transition hover:border-white/[0.13]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]" style={{ color: workspace.color }}>
                  <FolderPlus size={19} />
                </div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {isActive && <span className="rounded-md bg-accent/10 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-accent">Active</span>}
                  {isStartup && <span className="rounded-md bg-white/[0.05] px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-vault-400">Startup</span>}
                </div>
              </div>
              <h2 className="mt-5 truncate text-lg font-semibold tracking-[-0.02em] text-vault-100">{workspace.name}</h2>
              <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-vault-400">{workspace.description || 'No description yet.'}</p>
              <p className="mt-3 font-mono text-[10px] text-vault-400/70">Created {formatDate(workspace.createdAt)}</p>
              <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                <Button size="sm" variant="secondary" onClick={() => onOpenWorkspace(workspace.id)}>Open <ArrowUpRight size={13} /></Button>
                <Button size="sm" variant="ghost" onClick={() => onEditWorkspace(workspace)}><Pencil size={13} /> Edit</Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={isStartup}
                  onClick={() => onSetStartup(workspace.id)}
                  title={isStartup ? 'This is already the startup workspace' : 'Open this workspace at startup'}
                >
                  {isStartup ? 'Startup set' : 'Set startup'}
                </Button>
                <Button size="icon" variant="ghost" className="ml-auto text-vault-400 hover:text-red-300" onClick={() => onDeleteWorkspace(workspace)} aria-label={`Delete ${workspace.name}`} title="Delete workspace">
                  <Trash2 size={15} />
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      {workspaces.length === 0 && (
        <div className="panel mt-8 flex flex-col items-center px-6 py-16 text-center">
          <FolderPlus size={25} className="text-vault-400" />
          <h2 className="mt-4 text-lg font-semibold">Create your first workspace</h2>
          <p className="mt-2 text-sm text-vault-400">A workspace gives your projects a clear home.</p>
          <Button className="mt-6" onClick={onCreateWorkspace}><Plus size={15} /> Create workspace</Button>
        </div>
      )}
    </div>
  );
}
