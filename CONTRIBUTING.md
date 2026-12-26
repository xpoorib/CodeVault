# Contributing to CodeVault

Thank you for helping build CodeVault.

## Development setup

1. Install Node.js 22.22.2 or newer and npm.
2. Run `npm install`.
3. Run `npm run dev` to start Electron with Vite hot reload.
4. Run `npm run typecheck`, `npm test`, and `npm run build` before submitting a change.

## Conventions

- Keep Electron main, preload, and renderer responsibilities separate.
- Add or update strict shared types and Zod schemas when changing an IPC contract.
- Never expose unrestricted filesystem, shell, or arbitrary IPC access to the renderer.
- Keep project data in its original location; application metadata belongs in SQLite.
- Add tests for service, security, database, and critical UI behavior.
- Use the existing dark, local-first visual language and reusable components.

## Phase workflow

Implement one phase at a time. At the end of a phase, document completed features, remaining work, known issues, and verification results in the README.
