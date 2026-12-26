import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type {
  ActivityAction,
  ActivityItem,
  BootstrapData,
  CreateWorkspaceInput,
  UpdateWorkspaceInput,
  Workspace,
} from '../../shared/types';

const ACTIVE_WORKSPACE_KEY = 'active_workspace_id';
const STARTUP_WORKSPACE_KEY = 'startup_workspace_id';
const DEFAULT_COLOR = '#929bff';

interface WorkspaceRow {
  id: string;
  name: string;
  description: string;
  color: string;
  position: number;
  created_at: string;
  updated_at: string;
}

interface ActivityRow {
  id: number;
  action: ActivityAction;
  workspace_id: string | null;
  workspace_name: string;
  created_at: string;
}

function toWorkspace(row: WorkspaceRow): Workspace {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    color: row.color,
    position: row.position,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toActivity(row: ActivityRow): ActivityItem {
  return {
    id: row.id,
    action: row.action,
    workspaceId: row.workspace_id,
    workspaceName: row.workspace_name,
    createdAt: row.created_at,
  };
}

function normalizeName(name: string): string {
  const normalized = name.trim();
  if (!normalized || normalized.length > 80) {
    throw new Error('Workspace names must contain between 1 and 80 characters.');
  }
  return normalized;
}

function normalizeDescription(description: string | undefined): string {
  const normalized = description?.trim() ?? '';
  if (normalized.length > 240) {
    throw new Error('Workspace descriptions cannot exceed 240 characters.');
  }
  return normalized;
}

function normalizeColor(color: string | undefined): string {
  const normalized = color ?? DEFAULT_COLOR;
  if (!/^#[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error('Workspace colors must be six-digit hex values.');
  }
  return normalized;
}

/** Workspace and preference use cases. Projects remain untouched on disk. */
export class WorkspaceService {
  constructor(private readonly database: Database.Database) {}

  listWorkspaces(): Workspace[] {
    const rows = this.database
      .prepare(
        `SELECT id, name, description, color, position, created_at, updated_at
         FROM workspaces
         ORDER BY position ASC, created_at ASC`,
      )
      .all() as WorkspaceRow[];
    return rows.map(toWorkspace);
  }

  createWorkspace(input: CreateWorkspaceInput): Workspace {
    const name = normalizeName(input.name);
    const description = normalizeDescription(input.description);
    const color = normalizeColor(input.color);
    const id = randomUUID();
    const now = new Date().toISOString();

    this.database.transaction(() => {
      const positionRow = this.database
        .prepare('SELECT COALESCE(MAX(position), -1) + 1 AS next_position FROM workspaces')
        .get() as { next_position: number };
      this.database
        .prepare(
          `INSERT INTO workspaces
             (id, name, description, color, position, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(id, name, description, color, positionRow.next_position, now, now);

      const count = this.database
        .prepare('SELECT COUNT(*) AS count FROM workspaces')
        .get() as { count: number };
      this.setPreference(ACTIVE_WORKSPACE_KEY, id, now);
      if (count.count === 1) {
        this.setPreference(STARTUP_WORKSPACE_KEY, id, now);
      }
      this.recordActivity('workspace.created', id, name, now);
    })();

    return this.getWorkspace(id);
  }

  updateWorkspace(input: UpdateWorkspaceInput): Workspace {
    const existing = this.getWorkspace(input.id);
    const name = input.name === undefined ? existing.name : normalizeName(input.name);
    const description =
      input.description === undefined
        ? existing.description
        : normalizeDescription(input.description);
    const color = input.color === undefined ? existing.color : normalizeColor(input.color);
    const now = new Date().toISOString();

    this.database
      .prepare(
        `UPDATE workspaces
         SET name = ?, description = ?, color = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(name, description, color, now, input.id);
    this.recordActivity('workspace.updated', input.id, name, now);
    return this.getWorkspace(input.id);
  }

  deleteWorkspace(id: string): void {
    const existing = this.getWorkspace(id);
    const now = new Date().toISOString();

    this.database.transaction(() => {
      this.database.prepare('DELETE FROM workspaces WHERE id = ?').run(id);
      const activeId = this.getPreference<string>(ACTIVE_WORKSPACE_KEY);
      const startupId = this.getPreference<string | null>(STARTUP_WORKSPACE_KEY);
      const remaining = this.listWorkspaces();

      if (activeId === id) {
        this.setPreference(ACTIVE_WORKSPACE_KEY, remaining[0]?.id ?? null, now);
      }
      if (startupId === id) {
        this.setPreference(STARTUP_WORKSPACE_KEY, remaining[0]?.id ?? null, now);
      }
      // The workspace row is already gone, so retain its name without a FK target.
      this.recordActivity('workspace.deleted', null, existing.name, now);
    })();
  }

  setActiveWorkspace(id: string): void {
    this.getWorkspace(id);
    this.setPreference(ACTIVE_WORKSPACE_KEY, id, new Date().toISOString());
  }

  setStartupWorkspace(id: string | null): void {
    if (id !== null) this.getWorkspace(id);
    this.setPreference(STARTUP_WORKSPACE_KEY, id, new Date().toISOString());
  }

  /** Apply the configured startup workspace once, when the app opens. */
  restoreStartupWorkspace(): void {
    const startupId = this.getPreference<string | null>(STARTUP_WORKSPACE_KEY);
    if (startupId === null) return;
    try {
      this.getWorkspace(startupId);
      this.setPreference(ACTIVE_WORKSPACE_KEY, startupId, new Date().toISOString());
    } catch {
      this.setPreference(STARTUP_WORKSPACE_KEY, null, new Date().toISOString());
    }
  }

  getBootstrap(): BootstrapData {
    const workspaces = this.listWorkspaces();
    const activeId = this.getPreference<string>(ACTIVE_WORKSPACE_KEY);
    const startupId = this.getPreference<string | null>(STARTUP_WORKSPACE_KEY);
    const activeWorkspace =
      workspaces.find((workspace) => workspace.id === activeId) ?? workspaces[0] ?? null;

    return {
      workspaces,
      activeWorkspace,
      startupWorkspaceId: workspaces.some((workspace) => workspace.id === startupId)
        ? startupId
        : null,
      recentActivity: this.listActivity(8),
    };
  }

  listActivity(limit = 8): ActivityItem[] {
    const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 50);
    const rows = this.database
      .prepare(
        `SELECT id, action, workspace_id, workspace_name, created_at
         FROM activity
         ORDER BY id DESC
         LIMIT ?`,
      )
      .all(safeLimit) as ActivityRow[];
    return rows.map(toActivity);
  }

  private getWorkspace(id: string): Workspace {
    const row = this.database
      .prepare(
        `SELECT id, name, description, color, position, created_at, updated_at
         FROM workspaces
         WHERE id = ?`,
      )
      .get(id) as WorkspaceRow | undefined;
    if (!row) throw new Error('Workspace not found.');
    return toWorkspace(row);
  }

  private getPreference<T>(key: string): T | null {
    const row = this.database
      .prepare('SELECT value FROM preferences WHERE key = ?')
      .get(key) as { value: string } | undefined;
    if (!row) return null;
    try {
      return JSON.parse(row.value) as T;
    } catch {
      return null;
    }
  }

  private setPreference(key: string, value: unknown, now: string): void {
    this.database
      .prepare(
        `INSERT INTO preferences (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      )
      .run(key, JSON.stringify(value), now);
  }

  private recordActivity(
    action: ActivityAction,
    workspaceId: string | null,
    workspaceName: string,
    now: string,
  ): void {
    this.database
      .prepare(
        `INSERT INTO activity (action, workspace_id, workspace_name, created_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(action, workspaceId, workspaceName, now);
  }
}
