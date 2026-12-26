import type { CodeVaultApi } from '../shared/types';

declare global {
  interface Window {
    codeVault: CodeVaultApi;
  }
}

export {};
