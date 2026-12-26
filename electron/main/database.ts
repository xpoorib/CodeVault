import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';

const schema = `
  CREATE TABLE IF NOT EXISTS workspaces (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    color TEXT NOT NULL DEFAULT '#929bff',
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS preferences (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    workspace_id TEXT,
    workspace_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_activity_created_at
    ON activity(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_workspaces_position
    ON workspaces(position, created_at);
`;

interface Migration {
  version: number;
  up: (database: Database.Database) => void;
}

const migrations: Migration[] = [
  {
    version: 1,
    up: (database) => database.exec(schema),
  },
];

/** Apply each migration once, inside a transaction, using SQLite's user_version. */
export function migrateDatabase(database: Database.Database): void {
  const currentVersion = database.pragma('user_version', { simple: true }) as number;
  const latestVersion = migrations.at(-1)?.version ?? 0;

  if (currentVersion > latestVersion) {
    throw new Error(`Database version ${currentVersion} is newer than this application.`);
  }

  const runMigrations = database.transaction(() => {
    for (const migration of migrations) {
      if (migration.version <= currentVersion) continue;
      migration.up(database);
      database.pragma(`user_version = ${migration.version}`);
    }
  });

  runMigrations();
}

export function openDatabase(filename: string): Database.Database {
  if (filename !== ':memory:') {
    mkdirSync(dirname(filename), { recursive: true });
  }

  const database = new Database(filename);
  database.pragma('foreign_keys = ON');
  database.pragma('busy_timeout = 5000');
  database.pragma('journal_mode = WAL');
  database.pragma('secure_delete = ON');
  migrateDatabase(database);
  return database;
}
