import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { UserEntity } from './user.entity.js';
import type { User } from './user.js';

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
}

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
  ) {}

  /** Returns `null` when the email is already taken. */
  async create({ name, email, passwordHash }: NewUser): Promise<User | null> {
    const user: User = {
      id: randomUUID(),
      name,
      email: email.toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    try {
      // The unique index decides, so concurrent registrations cannot both win.
      await this.users.insert({ ...user, passwordHash });
    } catch (error) {
      if (isUniqueViolation(error)) {
        return null;
      }
      throw error;
    }
    return user;
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.users.findOneBy({ id });
    return row && toUser(row);
  }

  async findCredentials(
    email: string,
  ): Promise<{ user: User; passwordHash: string } | null> {
    const row = await this.users.findOneBy({ email: email.toLowerCase() });
    return row && { user: toUser(row), passwordHash: row.passwordHash };
  }
}

function toUser({ id, name, email, createdAt }: UserEntity): User {
  return { id, name, email, createdAt };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    error instanceof QueryFailedError &&
    (error.driverError as { code?: string }).code === 'SQLITE_CONSTRAINT_UNIQUE'
  );
}
