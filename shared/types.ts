export interface Workspace {
  id: string;
  name: string;
  description: string;
  color: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkspaceInput {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateWorkspaceInput {
  id: string;
  name?: string;
  description?: string;
  color?: string;
}

export type ActivityAction =
  | 'workspace.created'
  | 'workspace.updated'
  | 'workspace.deleted';

export interface ActivityItem {
  id: number;
  action: ActivityAction;
  workspaceId: string | null;
  workspaceName: string;
  createdAt: string;
}

export interface BootstrapData {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  startupWorkspaceId: string | null;
  recentActivity: ActivityItem[];
}

/**
 * The complete renderer-facing API. The preload layer exposes only this object;
 * filesystem, shell, and arbitrary IPC invocation are deliberately not exposed.
 */
export interface CodeVaultApi {
  getBootstrap: () => Promise<BootstrapData>;
  createWorkspace: (input: CreateWorkspaceInput) => Promise<Workspace>;
  updateWorkspace: (input: UpdateWorkspaceInput) => Promise<Workspace>;
  deleteWorkspace: (id: string) => Promise<void>;
  setActiveWorkspace: (id: string) => Promise<void>;
  setStartupWorkspace: (id: string | null) => Promise<void>;
}
