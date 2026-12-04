import type { MigrationInterface, QueryRunner } from 'typeorm';

// Constraint and index names are the ones TypeORM derives from the entities.
export class CreatePosts1796390000001 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    const statements = [
      `CREATE TABLE "posts" ("id" text PRIMARY KEY NOT NULL, "authorId" text NOT NULL, "title" text NOT NULL, "description" text NOT NULL, "thumbnailUrl" text, "shareCount" integer NOT NULL DEFAULT (0), "createdAt" text NOT NULL, CONSTRAINT "FK_c5a322ad12a7bf95460c958e80e" FOREIGN KEY ("authorId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)`,
      `CREATE TABLE "comments" ("id" text PRIMARY KEY NOT NULL, "postId" text NOT NULL, "authorId" text NOT NULL, "body" text NOT NULL, "createdAt" text NOT NULL, CONSTRAINT "FK_e44ddaaa6d058cb4092f83ad61f" FOREIGN KEY ("postId") REFERENCES "posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "FK_4548cc4a409b8651ec75f70e280" FOREIGN KEY ("authorId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION)`,
      `CREATE INDEX "IDX_e44ddaaa6d058cb4092f83ad61" ON "comments" ("postId")`,
      `CREATE TABLE "likes" ("postId" text NOT NULL, "userId" text NOT NULL, CONSTRAINT "FK_e2fe567ad8d305fefc918d44f50" FOREIGN KEY ("postId") REFERENCES "posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "FK_cfd8e81fac09d7339a32e57d904" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, PRIMARY KEY ("postId", "userId"))`,
      `CREATE TABLE "tags" ("name" text PRIMARY KEY NOT NULL)`,
      `CREATE TABLE "post_tags" ("postId" text NOT NULL, "tagName" text NOT NULL, CONSTRAINT "FK_76e701b89d9bba541e1543adfac" FOREIGN KEY ("postId") REFERENCES "posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION, CONSTRAINT "FK_002d6cd76b92489e106dcb5fb51" FOREIGN KEY ("tagName") REFERENCES "tags" ("name") ON DELETE CASCADE ON UPDATE NO ACTION, PRIMARY KEY ("postId", "tagName"))`,
    ];
    for (const statement of statements) {
      await queryRunner.query(statement);
    }
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of ['post_tags', 'tags', 'likes', 'comments', 'posts']) {
      await queryRunner.dropTable(table);
    }
  }
}
