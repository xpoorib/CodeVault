import { contextBridge, ipcRenderer } from 'electron';
import type {
  CodeVaultApi,
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  Workspace,
} from '../../shared/types';

const api: CodeVaultApi = {
  getBootstrap: () => ipcRenderer.invoke('app:bootstrap'),
  createWorkspace: (input: CreateWorkspaceInput) =>
    ipcRenderer.invoke('workspaces:create', input) as Promise<Workspace>,
  updateWorkspace: (input: UpdateWorkspaceInput) =>
    ipcRenderer.invoke('workspaces:update', input) as Promise<Workspace>,
  deleteWorkspace: (id: string) =>
    ipcRenderer.invoke('workspaces:delete', { id }),
  setActiveWorkspace: (id: string) =>
    ipcRenderer.invoke('workspaces:set-active', { id }),
  setStartupWorkspace: (id: string | null) =>
    ipcRenderer.invoke('preferences:set-startup', { id }),
};

contextBridge.exposeInMainWorld('codeVault', api);
