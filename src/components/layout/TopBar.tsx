import { PanelLeft, Plus, Search } from 'lucide-react';
import type { Workspace } from '../../../shared/types';
import type { AppView } from '../../store/useAppStore';
import { Button } from '../ui/Button';

interface TopBarProps {
  workspace: Workspace | null;
  view: AppView;
  onOpenSidebar: () => void;
  onOpenSearch: () => void;
  onCreateWorkspace: () => void;
}

export function TopBar({ workspace, view, onOpenSidebar, onOpenSearch, onCreateWorkspace }: TopBarProps) {
  return (
    <header className="flex h-[76px] shrink-0 items-center gap-4 border-b border-white/[0.07] px-5 sm:px-7">
      <button
        type="button"
        className="rounded-lg p-2 text-vault-400 hover:bg-white/[0.06] hover:text-vault-100 lg:hidden"
        onClick={onOpenSidebar}
        aria-label="Open sidebar"
      >
        <PanelLeft size={19} />
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-vault-400">
          <span>CodeVault</span><span className="text-vault-600">/</span><span>{view === 'dashboard' ? 'Overview' : 'Workspaces'}</span>
        </div>
        <div className="mt-1 truncate text-sm font-medium text-vault-100">
          {workspace ? workspace.name : 'No workspace selected'}
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenSearch}
        className="hidden h-9 min-w-52 items-center gap-2 rounded-xl border border-white/[0.08] bg-vault-950/60 px-3 text-left text-xs text-vault-400 transition hover:border-white/15 hover:text-vault-300 sm:flex"
        aria-label="Search commands and workspaces"
      >
        <Search size={14} />
        <span className="flex-1">Search or jump to…</span>
        <kbd className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-vault-400">⌘ K</kbd>
      </button>
      <Button size="sm" onClick={onCreateWorkspace} className="hidden sm:inline-flex">
        <Plus size={14} /> New workspace
      </Button>
    </header>
  );
}
