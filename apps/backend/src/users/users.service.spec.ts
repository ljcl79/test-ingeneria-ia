import { PasswordHasher } from '@nestjs/authentication';
import { ConflictException } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { createTestUsersRepository } from '../database/testing.js';
import type { UsersRepository } from './users.repository.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  const dto = { name: 'Ana', email: 'ana@x.com', password: 'secreto123' };
  let dataSource: DataSource;
  let repository: UsersRepository;
  let service: UsersService;

  beforeEach(async () => {
    ({ dataSource, repository } = await createTestUsersRepository());
    service = new UsersService(repository, new PasswordHasher({ logN: 10 }));
  });

  afterEach(async () => {
    await dataSource.destroy();
  });

  it('stores a hash, never the password', async () => {
    await service.register(dto);

    const stored = (await repository.findCredentials(dto.email))!;
    expect(stored.passwordHash).not.toContain(dto.password);
  });

  it('refuses a registered email', async () => {
    await service.register(dto);

    await expect(service.register(dto)).rejects.toThrow(ConflictException);
  });
});
