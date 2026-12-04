import type { DataSourceOptions } from 'typeorm';
import { CreateUsers1796380000000 } from './migrations/1796380000000-create-users.js';
import { AddUsername1796390000000 } from './migrations/1796390000000-add-username.js';

/** The schema changes only through migrations, applied on startup. */
export function databaseOptions(env: NodeJS.ProcessEnv = process.env) {
  return {
    type: 'better-sqlite3',
    database: env.DATABASE_PATH || 'data/app.sqlite',
    synchronize: false,
    migrationsRun: true,
    migrations: [CreateUsers1796380000000, AddUsername1796390000000],
  } satisfies DataSourceOptions;
}
