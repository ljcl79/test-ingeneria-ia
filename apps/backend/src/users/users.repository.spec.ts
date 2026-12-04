import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { DataSource } from 'typeorm';
import { createTestUsersRepository } from '../database/testing.js';
import type { UsersRepository } from './users.repository.js';

describe('UsersRepository', () => {
  const newUser = { name: 'Ana', email: 'Ana@x.com', passwordHash: 'hash' };
  let dataSource: DataSource;
  let repository: UsersRepository;

  beforeEach(async () => {
    ({ dataSource, repository } = await createTestUsersRepository());
  });

  afterEach(async () => {
    await dataSource.destroy();
  });

  it('creates a user and finds it by id and email, ignoring case', async () => {
    const user = (await repository.create(newUser))!;

    expect(user.email).toBe('ana@x.com');
    await expect(repository.findById(user.id)).resolves.toEqual(user);
    await expect(repository.findCredentials('ANA@X.COM')).resolves.toEqual({
      user,
      passwordHash: 'hash',
    });
  });

  it('returns null for an unknown id or email', async () => {
    await expect(repository.findById('nope')).resolves.toBeNull();
    await expect(repository.findCredentials('nope@x.com')).resolves.toBeNull();
  });

  it('numbers a username that is already taken and finds users by it', async () => {
    await repository.create(newUser);
    const second = await repository.create({ ...newUser, email: 'ana@b.com' });

    expect(second?.username).toBe('ana2');
    await expect(repository.findCredentials('ANA2')).resolves.toMatchObject({
      user: { email: 'ana@b.com' },
    });
  });

  it('rejects a taken email', async () => {
    await repository.create(newUser);

    await expect(
      repository.create({ ...newUser, email: 'ana@x.com' }),
    ).resolves.toBeNull();
  });

  it('lets only one of two simultaneous registrations win', async () => {
    const results = await Promise.all([
      repository.create(newUser),
      repository.create(newUser),
    ]);

    expect(results.filter((user) => user === null)).toHaveLength(1);
  });

  it('keeps users after the database is closed and reopened', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'users-'));
    const file = join(directory, 'app.sqlite');
    try {
      const first = await createTestUsersRepository(file);
      const user = (await first.repository.create(newUser))!;
      await first.dataSource.destroy();

      const second = await createTestUsersRepository(file);
      await expect(second.repository.findById(user.id)).resolves.toEqual(user);
      await second.dataSource.destroy();
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
