import { Entity, PrimaryColumn } from 'typeorm';

@Entity('tags')
export class TagEntity {
  @PrimaryColumn({ type: 'text' })
  name: string;
}
