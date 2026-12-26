import { create } from 'zustand';
import type {
  BootstrapData,
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
} from '../../shared/types';
import { getErrorMessage } from '../lib/utils';

export type AppView = 'dashboard' | 'workspaces';
type LoadStatus = 'loading' | 'ready' | 'error';

interface AppStore {
  data: BootstrapData | null;
  status: LoadStatus;
  error: string | null;
  view: AppView;
  commandPaletteOpen: boolean;
  sidebarOpen: boolean;
  initialize: () => Promise<void>;
  createWorkspace: (input: CreateWorkspaceInput) => Promise<void>;
  updateWorkspace: (input: UpdateWorkspaceInput) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;
  setActiveWorkspace: (id: string) => Promise<void>;
  setStartupWorkspace: (id: string | null) => Promise<void>;
  setView: (view: AppView) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  setSidebarOpen: (open: boolean) => void;
  clearError: () => void;
}

function getApi() {
  if (!window.codeVault) {
    throw new Error('CodeVault desktop services are unavailable. Open the desktop app to continue.');
  }
  return window.codeVault;
}

export const useAppStore = create<AppStore>((set) => {
  const refresh = async (): Promise<void> => {
    const data = await getApi().getBootstrap();
    set({ data, status: 'ready', error: null });
  };

  const mutate = async (operation: () => Promise<unknown>): Promise<void> => {
    set({ error: null });
    try {
      await operation();
      await refresh();
    } catch (error) {
      set({ error: getErrorMessage(error) });
      throw error;
    }
  };

  return {
    data: null,
    status: 'loading',
    error: null,
    view: 'dashboard',
    commandPaletteOpen: false,
    sidebarOpen: false,
    initialize: async () => {
      set({ status: 'loading', error: null });
      try {
        await refresh();
      } catch (error) {
        set({ status: 'error', error: getErrorMessage(error) });
      }
    },
    createWorkspace: async (input) => {
      await mutate(() => getApi().createWorkspace(input));
      set({ view: 'dashboard', commandPaletteOpen: false, sidebarOpen: false });
    },
    updateWorkspace: async (input) => {
      await mutate(() => getApi().updateWorkspace(input));
    },
    deleteWorkspace: async (id) => {
      await mutate(() => getApi().deleteWorkspace(id));
    },
    setActiveWorkspace: async (id) => {
      await mutate(() => getApi().setActiveWorkspace(id));
    },
    setStartupWorkspace: async (id) => {
      await mutate(() => getApi().setStartupWorkspace(id));
    },
    setView: (view) => set({ view, sidebarOpen: false, commandPaletteOpen: false }),
    setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),
    toggleCommandPalette: () =>
      set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    clearError: () => set({ error: null }),
  };
});
