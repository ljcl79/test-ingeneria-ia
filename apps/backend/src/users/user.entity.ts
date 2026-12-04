import { Column, Entity, PrimaryColumn } from 'typeorm';

/** Database row. The public shape, without the hash, is `User`. */
@Entity('users')
export class UserEntity {
  @PrimaryColumn({ type: 'text' })
  id: string;

  @Column({ type: 'text' })
  name: string;

  @Column({ type: 'text', unique: true })
  email: string;

  @Column({ type: 'text', unique: true })
  username: string;

  @Column({ type: 'text' })
  passwordHash: string;

  /** ISO 8601. */
  @Column({ type: 'text' })
  createdAt: string;
}
