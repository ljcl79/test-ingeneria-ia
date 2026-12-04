import { PasswordHasher } from '@nestjs/authentication';
import type { DataSource } from 'typeorm';
import { PostEntity } from '../posts/post.entity.js';
import { UserEntity } from '../users/user.entity.js';
import { seed } from './seed.js';
import { createTestUsersRepository } from './testing.js';

describe('seed', () => {
  let dataSource: DataSource;

  beforeEach(async () => {
    ({ dataSource } = await createTestUsersRepository());
  });

  afterEach(async () => {
    await dataSource.destroy();
  });

  it('creates the authors and posts once, however often it runs', async () => {
    await seed(dataSource, {});
    await seed(dataSource, {});

    const users = await dataSource.getRepository(UserEntity).find();
    expect(users.map((user) => user.username).sort()).toEqual([
      'camila',
      'diego',
      'julio',
      'mateo',
      'sofia',
      'valeria',
    ]);
    const posts = await dataSource.getRepository(PostEntity).find();
    expect(posts).toHaveLength(12);
    const thumbnails = posts.map((post) => post.thumbnailUrl);
    expect(thumbnails.filter((url) => url === null).length).toBeGreaterThan(1);
    expect(thumbnails).toContain('/posts/no-existe.png');
  });

  it('gives the authors a development password', async () => {
    await seed(dataSource, {});

    const sofia = await dataSource
      .getRepository(UserEntity)
      .findOneByOrFail({ email: 'sofia@codeconnect.dev' });
    await expect(
      new PasswordHasher().verify('codeconnect123', sofia.passwordHash),
    ).resolves.toBe(true);
  });

  it('refuses to run in production', async () => {
    await expect(seed(dataSource, { NODE_ENV: 'production' })).rejects.toThrow(
      'production',
    );
  });
});
