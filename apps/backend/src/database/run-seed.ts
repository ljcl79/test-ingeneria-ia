import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database.options.js';
import { entities } from './entities.js';
import { seed } from './seed.js';

const options = databaseOptions();
mkdirSync(dirname(options.database), { recursive: true });
const dataSource = await new DataSource({ ...options, entities }).initialize();
try {
  await seed(dataSource);
  console.log(`Seeded ${options.database}`);
} finally {
  await dataSource.destroy();
}
