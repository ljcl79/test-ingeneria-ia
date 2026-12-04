import type { DataSourceOptions } from 'typeorm';
import { CreateUsers1796380000000 } from './migrations/1796380000000-create-users.js';
import { AddUsername1796390000000 } from './migrations/1796390000000-add-username.js';

import { CreatePosts1796390000001 } from './migrations/1796390000001-create-posts.js';

interface SqliteFunctions {
  function(name: string, fn: (value: unknown) => string): void;
}

/** The schema changes only through migrations, applied on startup. */
export function databaseOptions(env: NodeJS.ProcessEnv = process.env) {
  return {
    type: 'better-sqlite3',
    database: env.DATABASE_PATH || 'data/app.sqlite',
    synchronize: false,
    migrationsRun: true,
    // SQLite's own `lower` only folds ASCII; searches need accents too.
    prepareDatabase: (database: SqliteFunctions) => {
      database.function('fold', (value) => String(value).toLowerCase());
    },
    migrations: [
      CreateUsers1796380000000,
      AddUsername1796390000000,
      CreatePosts1796390000001,
    ],
  } satisfies DataSourceOptions;
}
