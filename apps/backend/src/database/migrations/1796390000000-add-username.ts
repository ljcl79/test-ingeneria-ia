import type { MigrationInterface, QueryRunner } from 'typeorm';
import { TableColumn } from 'typeorm';
import { usernameFrom } from '../../users/username.js';

export class AddUsername1796390000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'users',
      new TableColumn({ name: 'username', type: 'text', isNullable: true }),
    );

    const users = (await queryRunner.query(
      'SELECT id, email FROM users ORDER BY createdAt, id',
    )) as { id: string; email: string }[];
    const taken = new Set<string>();
    for (const { id, email } of users) {
      const base = usernameFrom(email);
      let username = base;
      for (let n = 2; taken.has(username); n++) {
        username = `${base}${n}`;
      }
      taken.add(username);
      await queryRunner.query('UPDATE users SET username = ? WHERE id = ?', [
        username,
        id,
      ]);
    }

    await queryRunner.changeColumn(
      'users',
      'username',
      new TableColumn({ name: 'username', type: 'text', isUnique: true }),
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('users', 'username');
  }
}
