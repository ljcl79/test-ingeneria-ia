import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database.options.js';
import { createTestUsersRepository } from './testing.js';

describe('migrations', () => {
  it('gives distinct usernames to the users of an existing database', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'migrate-'));
    const file = join(directory, 'app.sqlite');
    try {
      const options = databaseOptions({ DATABASE_PATH: file });
      const old = await new DataSource({
        ...options,
        migrations: options.migrations.slice(0, 1),
      }).initialize();
      for (const [id, email] of [
        ['1', 'ana@a.com'],
        ['2', 'ana@b.com'],
      ]) {
        await old.query(
          `INSERT INTO users (id, name, email, passwordHash, createdAt) VALUES (?, 'Ana', ?, 'h', ?)`,
          [id, email, `2026-01-0${id}`],
        );
      }
      await old.destroy();

      const { dataSource, repository } = await createTestUsersRepository(file);
      await expect(repository.findById('1')).resolves.toMatchObject({
        email: 'ana@a.com',
        username: 'ana',
      });
      await expect(repository.findById('2')).resolves.toMatchObject({
        username: 'ana2',
      });
      await dataSource.destroy();
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it('leaves the schema matching the entities', async () => {
    const { dataSource } = await createTestUsersRepository();
    const sql = await dataSource.driver.createSchemaBuilder().log();
    expect(sql.upQueries.map((query) => query.query)).toEqual([]);
    await dataSource.destroy();
  });
});
