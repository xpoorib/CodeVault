export interface WindowLike {
  isDestroyed: () => boolean;
  webContents: {
    mainFrame: unknown;
  };
}

export interface InvokeEventLike {
  sender: unknown;
  senderFrame: unknown;
}

/**
 * Only the main frame of a living CodeVault BrowserWindow may invoke services.
 * The window resolver is injected so this policy can be tested without Electron.
 */
export function isTrustedRenderer(
  event: InvokeEventLike,
  resolveWindow: (sender: unknown) => WindowLike | null,
): boolean {
  const window = resolveWindow(event.sender);
  return Boolean(
    window &&
      !window.isDestroyed() &&
      event.senderFrame === window.webContents.mainFrame,
  );
}
