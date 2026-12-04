import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { UserEntity } from './user.entity.js';
import type { User } from './user.js';
import { usernameFrom } from './username.js';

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
    const base = usernameFrom(email);
    const user: User = {
      id: randomUUID(),
      name,
      username: base,
      email: email.toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    // The unique indexes decide, so concurrent registrations cannot both win.
    for (let n = 2; ; n++) {
      try {
        await this.users.insert({ ...user, passwordHash });
        return user;
      } catch (error) {
        const column = uniqueViolation(error);
        if (column === 'users.email') {
          return null;
        }
        if (column !== 'users.username') {
          throw error;
        }
        user.username = `${base}${n}`;
      }
    }
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.users.findOneBy({ id });
    return row && toUser(row);
  }

  /** `identifier` is an email when it has an `@`, a username otherwise. */
  async findCredentials(
    identifier: string,
  ): Promise<{ user: User; passwordHash: string } | null> {
    const value = identifier.toLowerCase();
    const row = await this.users.findOneBy(
      value.includes('@') ? { email: value } : { username: value },
    );
    return row && { user: toUser(row), passwordHash: row.passwordHash };
  }
}

function toUser({ id, name, username, email, createdAt }: UserEntity): User {
  return { id, name, username, email, createdAt };
}

/** The `table.column` a failed insert collided on, if that is why it failed. */
function uniqueViolation(error: unknown): string | null {
  if (!(error instanceof QueryFailedError)) {
    return null;
  }
  const { code, message } = error.driverError as Error & { code?: string };
  return code === 'SQLITE_CONSTRAINT_UNIQUE'
    ? (message.split(': ')[1] ?? null)
    : null;
}
