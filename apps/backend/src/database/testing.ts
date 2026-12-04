import { DataSource } from 'typeorm';
import { UserEntity } from '../users/user.entity.js';
import { UsersRepository } from '../users/users.repository.js';
import { databaseOptions } from './database.options.js';

/** A real repository on a migrated SQLite database, in memory by default. */
export async function createTestUsersRepository(database = ':memory:') {
  const dataSource = await new DataSource({
    ...databaseOptions({ DATABASE_PATH: database }),
    entities: [UserEntity],
  }).initialize();
  return {
    dataSource,
    repository: new UsersRepository(dataSource.getRepository(UserEntity)),
  };
}
