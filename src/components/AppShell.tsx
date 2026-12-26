import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import type { BootstrapData, Workspace } from '../../shared/types';
import { useAppStore, type AppView } from '../store/useAppStore';
import { CommandPalette } from './layout/CommandPalette';
import { Sidebar } from './layout/Sidebar';
import { TopBar } from './layout/TopBar';
import { Dashboard } from './dashboard/Dashboard';
import { WorkspacesPage } from './workspaces/WorkspacesPage';
import { WorkspaceDialog } from './workspaces/WorkspaceDialog';
import { DeleteWorkspaceDialog } from './workspaces/DeleteWorkspaceDialog';

interface AppShellProps {
  data: BootstrapData;
}

export function AppShell({ data }: AppShellProps) {
  const view = useAppStore((state) => state.view);
  const commandPaletteOpen = useAppStore((state) => state.commandPaletteOpen);
  const sidebarOpen = useAppStore((state) => state.sidebarOpen);
  const error = useAppStore((state) => state.error);
  const setView = useAppStore((state) => state.setView);
  const setCommandPaletteOpen = useAppStore((state) => state.setCommandPaletteOpen);
  const toggleCommandPalette = useAppStore((state) => state.toggleCommandPalette);
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);
  const setActiveWorkspace = useAppStore((state) => state.setActiveWorkspace);
  const setStartupWorkspace = useAppStore((state) => state.setStartupWorkspace);
  const clearError = useAppStore((state) => state.clearError);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);
  const [deletingWorkspace, setDeletingWorkspace] = useState<Workspace | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        toggleCommandPalette();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleCommandPalette]);

  const openCreateDialog = useCallback(() => {
    setEditingWorkspace(null);
    setDialogOpen(true);
  }, []);
  const openEditDialog = useCallback((workspace: Workspace) => {
    setEditingWorkspace(workspace);
    setDialogOpen(true);
  }, []);
  const closeDialog = useCallback(() => {
    setDialogOpen(false);
    setEditingWorkspace(null);
  }, []);
  const navigate = useCallback((nextView: AppView) => setView(nextView), [setView]);
  const selectWorkspace = useCallback((id: string) => {
    void setActiveWorkspace(id).then(() => setView('dashboard')).catch(() => undefined);
  }, [setActiveWorkspace, setView]);
  const chooseStartup = useCallback((id: string) => {
    void setStartupWorkspace(id).catch(() => undefined);
  }, [setStartupWorkspace]);

  return (
    <div className="flex h-screen min-h-screen overflow-hidden bg-vault-950 text-vault-100">
      <Sidebar
        workspaces={data.workspaces}
        activeWorkspaceId={data.activeWorkspace?.id}
        view={view}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={navigate}
        onSelectWorkspace={selectWorkspace}
        onCreateWorkspace={openCreateDialog}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          workspace={data.activeWorkspace}
          view={view}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenSearch={() => setCommandPaletteOpen(true)}
          onCreateWorkspace={openCreateDialog}
        />
        <main className="min-h-0 flex-1 overflow-y-auto">
          {view === 'dashboard' ? (
            <Dashboard data={data} onCreateWorkspace={openCreateDialog} onManageWorkspaces={() => navigate('workspaces')} />
          ) : (
            <WorkspacesPage
              data={data}
              onCreateWorkspace={openCreateDialog}
              onEditWorkspace={openEditDialog}
              onDeleteWorkspace={setDeletingWorkspace}
              onSetStartup={chooseStartup}
              onOpenWorkspace={selectWorkspace}
            />
          )}
        </main>
      </div>

      <CommandPalette
        open={commandPaletteOpen}
        workspaces={data.workspaces}
        activeWorkspaceId={data.activeWorkspace?.id}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={navigate}
        onSelectWorkspace={selectWorkspace}
        onCreateWorkspace={openCreateDialog}
      />
      <WorkspaceDialog open={dialogOpen} workspace={editingWorkspace} onClose={closeDialog} />
      <DeleteWorkspaceDialog workspace={deletingWorkspace} onClose={() => setDeletingWorkspace(null)} />

      {error && (
        <div role="alert" className="fixed bottom-5 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-start gap-3 rounded-xl border border-red-400/25 bg-[#2a171b] px-4 py-3 text-sm text-red-200 shadow-panel animate-slide-up">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <span className="flex-1 text-xs leading-5">{error}</span>
          <button type="button" onClick={clearError} className="rounded p-0.5 text-red-300 hover:bg-white/10" aria-label="Dismiss error"><X size={15} /></button>
        </div>
      )}
    </div>
  );
}
