import { PasswordHasher } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import type { User } from '../users/user.js';
import { UsersRepository } from '../users/users.repository.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async verify(identifier: string, password: string): Promise<User | null> {
    const stored = await this.usersRepository.findCredentials(identifier);
    // With no hash, `verify` checks a dummy one so timing does not reveal accounts.
    const valid = await this.passwordHasher.verify(
      password,
      stored?.passwordHash,
    );
    return stored && valid ? stored.user : null;
  }
}
