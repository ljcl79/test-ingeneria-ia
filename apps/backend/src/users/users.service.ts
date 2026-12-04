import { PasswordHasher } from '@nestjs/authentication';
import { ConflictException, Injectable } from '@nestjs/common';
import type { User } from './user.js';
import { UsersRepository } from './users.repository.js';
import type { CreateUserDto } from './users.schemas.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register({ name, email, password }: CreateUserDto): Promise<User> {
    const passwordHash = await this.passwordHasher.hash(password);
    const user = await this.usersRepository.create({
      name,
      email,
      passwordHash,
    });
    if (!user) {
      throw new ConflictException('Email already registered');
    }
    return user;
  }
}
