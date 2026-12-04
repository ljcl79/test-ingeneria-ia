import { PasswordHasher } from '@nestjs/authentication';
import type { DataSource } from 'typeorm';
import { createTestUsersRepository } from '../database/testing.js';
import { CredentialsService } from './credentials.service.js';

describe('CredentialsService', () => {
  const hasher = new PasswordHasher({ logN: 10 });
  let dataSource: DataSource;
  let service: CredentialsService;

  beforeEach(async () => {
    const database = await createTestUsersRepository();
    dataSource = database.dataSource;
    await database.repository.create({
      name: 'Ana',
      email: 'ana@x.com',
      passwordHash: await hasher.hash('secreto123'),
    });
    service = new CredentialsService(database.repository, hasher);
  });

  afterEach(async () => {
    await dataSource.destroy();
  });

  it('returns the user for the right password', async () => {
    await expect(
      service.verify('ana@x.com', 'secreto123'),
    ).resolves.toMatchObject({ email: 'ana@x.com' });
  });

  it.each([
    ['ana@x.com', 'wrong-password'],
    ['nobody@x.com', 'secreto123'],
  ])('returns null for %s / %s', async (email, password) => {
    await expect(service.verify(email, password)).resolves.toBeNull();
  });
});
