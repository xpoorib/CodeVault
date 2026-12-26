import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../electron/main/database';
import { WorkspaceService } from '../electron/main/workspaceService';

let database: ReturnType<typeof openDatabase> | undefined;
const temporaryDirectories: string[] = [];

afterEach(() => {
  database?.close();
  database = undefined;
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function createService(): WorkspaceService {
  database = openDatabase(':memory:');
  return new WorkspaceService(database);
}

describe('SQLite database foundation', () => {
  it('applies the initial migration and enables foreign keys', () => {
    const service = createService();
    expect(database?.pragma('user_version', { simple: true })).toBe(1);
    expect(database?.pragma('foreign_keys', { simple: true })).toBe(1);
    expect(service.getBootstrap()).toEqual({
      workspaces: [],
      activeWorkspace: null,
      startupWorkspaceId: null,
      recentActivity: [],
    });
  });

  it('makes the first workspace active and the startup workspace', () => {
    const service = createService();
    const workspace = service.createWorkspace({
      name: '  Personal projects  ',
      description: '  Side projects and experiments  ',
      color: '#6ee7b7',
    });

    expect(workspace.name).toBe('Personal projects');
    expect(workspace.description).toBe('Side projects and experiments');
    const bootstrap = service.getBootstrap();
    expect(bootstrap.activeWorkspace?.id).toBe(workspace.id);
    expect(bootstrap.startupWorkspaceId).toBe(workspace.id);
    expect(bootstrap.recentActivity).toHaveLength(1);
    expect(bootstrap.recentActivity[0]?.action).toBe('workspace.created');
  });

  it('updates, switches, and deletes workspaces without losing activity history', () => {
    const service = createService();
    const first = service.createWorkspace({ name: 'First' });
    const second = service.createWorkspace({ name: 'Second' });

    service.setActiveWorkspace(first.id);
    service.setStartupWorkspace(second.id);
    service.updateWorkspace({ id: second.id, name: 'Second renamed', description: 'Updated' });
    expect(service.getBootstrap().activeWorkspace?.id).toBe(first.id);
    expect(service.getBootstrap().startupWorkspaceId).toBe(second.id);

    service.deleteWorkspace(second.id);
    const bootstrap = service.getBootstrap();
    expect(bootstrap.workspaces.map((workspace) => workspace.id)).toEqual([first.id]);
    expect(bootstrap.startupWorkspaceId).toBe(first.id);
    expect(bootstrap.recentActivity.map((activity) => activity.action)).toEqual([
      'workspace.deleted',
      'workspace.updated',
      'workspace.created',
      'workspace.created',
    ]);
    expect(bootstrap.recentActivity[0]?.workspaceName).toBe('Second renamed');
  });

  it('restores the configured startup workspace on application launch', () => {
    const service = createService();
    const first = service.createWorkspace({ name: 'First' });
    const second = service.createWorkspace({ name: 'Second' });
    service.setActiveWorkspace(first.id);
    service.setStartupWorkspace(second.id);

    service.restoreStartupWorkspace();
    expect(service.getBootstrap().activeWorkspace?.id).toBe(second.id);
  });

  it('rejects invalid workspace values at the service boundary', () => {
    const service = createService();
    expect(() => service.createWorkspace({ name: '   ' })).toThrow(/names/);
    expect(() => service.createWorkspace({ name: 'Valid', color: 'not-a-color' })).toThrow(/colors/);
    expect(() => service.setActiveWorkspace('missing')).toThrow(/not found/);
  });

  it('persists workspace data across database connections', () => {
    const directory = mkdtempSync(join(tmpdir(), 'codevault-test-'));
    temporaryDirectories.push(directory);
    const filename = join(directory, 'codevault.sqlite');
    database = openDatabase(filename);
    const service = new WorkspaceService(database);
    const workspace = service.createWorkspace({ name: 'Persistent' });
    database.close();
    database = undefined;

    database = openDatabase(filename);
    const reopened = new WorkspaceService(database).getBootstrap();
    expect(reopened.workspaces).toHaveLength(1);
    expect(reopened.workspaces[0]?.id).toBe(workspace.id);
    expect(reopened.activeWorkspace?.name).toBe('Persistent');
  });
});
