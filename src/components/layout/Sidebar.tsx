import { Database, LayoutDashboard, PanelsTopLeft, Plus, ShieldCheck, X } from 'lucide-react';
import type { Workspace } from '../../../shared/types';
import type { AppView } from '../../store/useAppStore';
import { cn } from '../../lib/utils';
import { Brand } from '../ui/Brand';

interface SidebarProps {
  workspaces: Workspace[];
  activeWorkspaceId?: string;
  view: AppView;
  open: boolean;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onSelectWorkspace: (id: string) => void;
  onCreateWorkspace: () => void;
}

export function Sidebar({
  workspaces,
  activeWorkspaceId,
  view,
  open,
  onClose,
  onNavigate,
  onSelectWorkspace,
  onCreateWorkspace,
}: SidebarProps) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-vault-950/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col border-r border-white/[0.07] bg-vault-900/95 transition-transform duration-200 lg:relative lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-[76px] items-center justify-between px-5">
          <Brand />
          <button
            type="button"
            className="rounded-lg p-1.5 text-vault-400 hover:bg-white/[0.06] hover:text-vault-100 lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="px-3 pt-3">
          <div className="eyebrow mb-2 px-3">Workspace</div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition',
              view === 'dashboard'
                ? 'bg-accent/[0.12] text-accent-soft'
                : 'text-vault-400 hover:bg-white/[0.04] hover:text-vault-100',
            )}
            aria-current={view === 'dashboard' ? 'page' : undefined}
          >
            <LayoutDashboard size={17} /> Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigate('workspaces')}
            className={cn(
              'mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition',
              view === 'workspaces'
                ? 'bg-accent/[0.12] text-accent-soft'
                : 'text-vault-400 hover:bg-white/[0.04] hover:text-vault-100',
            )}
            aria-current={view === 'workspaces' ? 'page' : undefined}
          >
            <PanelsTopLeft size={17} /> Workspaces
            <span className="ml-auto rounded-md bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-vault-400">
              {workspaces.length}
            </span>
          </button>
        </nav>

        <div className="mt-8 flex min-h-0 flex-1 flex-col px-3">
          <div className="mb-2 flex items-center justify-between px-3">
            <div className="eyebrow">Your workspaces</div>
            <button
              type="button"
              onClick={onCreateWorkspace}
              className="rounded-md p-1 text-vault-400 transition hover:bg-white/[0.06] hover:text-accent"
              aria-label="Create workspace"
              title="Create workspace"
            >
              <Plus size={15} />
            </button>
          </div>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
            {workspaces.map((workspace) => (
              <button
                key={workspace.id}
                type="button"
                onClick={() => onSelectWorkspace(workspace.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition',
                  workspace.id === activeWorkspaceId
                    ? 'bg-white/[0.055] text-vault-100'
                    : 'text-vault-400 hover:bg-white/[0.035] hover:text-vault-100',
                )}
                aria-current={workspace.id === activeWorkspaceId ? 'true' : undefined}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full ring-4 ring-white/[0.025]"
                  style={{ backgroundColor: workspace.color }}
                />
                <span className="min-w-0 flex-1 truncate text-xs font-medium">{workspace.name}</span>
                {workspace.id === activeWorkspaceId && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
              </button>
            ))}
          </div>
        </div>

        <div className="m-3 mt-4 rounded-xl border border-white/[0.06] bg-vault-950/50 p-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-vault-300">
            <ShieldCheck size={15} className="text-accent" /> Local by design
          </div>
          <div className="mt-2 flex items-center gap-2 font-mono text-[10px] text-vault-400">
            <Database size={12} /> SQLite · Connected
          </div>
        </div>
      </aside>
    </>
  );
}
