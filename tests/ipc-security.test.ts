import { describe, expect, it } from 'vitest';
import {
  createWorkspaceSchema,
  noInputSchema,
  startupWorkspaceInputSchema,
  updateWorkspaceSchema,
} from '../shared/schemas';
import { isTrustedRenderer, type WindowLike } from '../electron/main/security';

const id = '7d4f1f52-2e8f-4f4f-a3f4-8f4f4f4f4f4f';

describe('IPC security boundary', () => {
  it('allows only the main frame of a living application window', () => {
    const mainFrame = { name: 'main' };
    const window: WindowLike = {
      isDestroyed: () => false,
      webContents: { mainFrame },
    };
    const resolveWindow = () => window;

    expect(isTrustedRenderer({ sender: {}, senderFrame: mainFrame }, resolveWindow)).toBe(true);
    expect(isTrustedRenderer({ sender: {}, senderFrame: {} }, resolveWindow)).toBe(false);
    expect(isTrustedRenderer({ sender: {}, senderFrame: mainFrame }, () => null)).toBe(false);
    expect(
      isTrustedRenderer(
        { sender: {}, senderFrame: mainFrame },
        () => ({ ...window, isDestroyed: () => true }),
      ),
    ).toBe(false);
  });

  it('strictly validates workspace input and rejects unexpected properties', () => {
    expect(createWorkspaceSchema.safeParse({ name: 'Valid', color: '#929bff' }).success).toBe(true);
    expect(createWorkspaceSchema.safeParse({ name: 'Valid', unexpected: true }).success).toBe(false);
    expect(createWorkspaceSchema.safeParse({ name: 'Valid', color: 'red' }).success).toBe(false);
    expect(updateWorkspaceSchema.safeParse({ id }).success).toBe(false);
    expect(updateWorkspaceSchema.safeParse({ id, name: 'Renamed' }).success).toBe(true);
  });

  it('validates nullable startup preferences and empty bootstrap requests', () => {
    expect(startupWorkspaceInputSchema.safeParse({ id: null }).success).toBe(true);
    expect(startupWorkspaceInputSchema.safeParse({ id }).success).toBe(true);
    expect(startupWorkspaceInputSchema.safeParse({ id: 'not-a-uuid' }).success).toBe(false);
    expect(noInputSchema.safeParse(undefined).success).toBe(true);
    expect(noInputSchema.safeParse({ id }).success).toBe(false);
  });
});
