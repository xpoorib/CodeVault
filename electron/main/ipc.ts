import { BrowserWindow, ipcMain, type IpcMainInvokeEvent } from 'electron';
import type Database from 'better-sqlite3';
import type { z } from 'zod';
import {
  createWorkspaceSchema,
  noInputSchema,
  startupWorkspaceInputSchema,
  updateWorkspaceSchema,
  workspaceIdInputSchema,
} from '../../shared/schemas';
import { isTrustedRenderer } from './security';
import { WorkspaceService } from './workspaceService';

function registerHandler<Schema extends z.ZodTypeAny>(
  channel: string,
  schema: Schema,
  handler: (input: z.output<Schema>) => unknown,
): void {
  ipcMain.handle(channel, async (event: IpcMainInvokeEvent, input: unknown) => {
    const trusted = isTrustedRenderer(event, (sender) =>
      BrowserWindow.fromWebContents(sender as Electron.WebContents),
    );
    if (!trusted) throw new Error('Untrusted renderer request.');

    const parsed = schema.safeParse(input);
    if (!parsed.success) throw new Error('Invalid CodeVault request.');

    try {
      return await handler(parsed.data);
    } catch (error) {
      console.error(`[CodeVault] ${channel} failed`, error);
      throw new Error('CodeVault could not complete that request.');
    }
  });
}

export function registerIpcHandlers(database: Database.Database): WorkspaceService {
  const service = new WorkspaceService(database);

  registerHandler('app:bootstrap', noInputSchema, () => service.getBootstrap());
  registerHandler('workspaces:create', createWorkspaceSchema, (input) =>
    service.createWorkspace(input),
  );
  registerHandler('workspaces:update', updateWorkspaceSchema, (input) =>
    service.updateWorkspace(input),
  );
  registerHandler('workspaces:delete', workspaceIdInputSchema, (input) =>
    service.deleteWorkspace(input.id),
  );
  registerHandler('workspaces:set-active', workspaceIdInputSchema, (input) =>
    service.setActiveWorkspace(input.id),
  );
  registerHandler('preferences:set-startup', startupWorkspaceInputSchema, (input) =>
    service.setStartupWorkspace(input.id),
  );

  return service;
}
