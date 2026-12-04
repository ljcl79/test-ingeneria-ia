import { PasswordHasher } from '@nestjs/authentication';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { CommentEntity } from '../src/posts/comment.entity.js';
import { LikeEntity } from '../src/posts/like.entity.js';
import { PostTagEntity } from '../src/posts/post-tag.entity.js';
import { PostEntity } from '../src/posts/post.entity.js';
import { TagEntity } from '../src/posts/tag.entity.js';
import { setupApp } from '../src/setup.js';

describe('Posts (e2e)', () => {
  let app: INestApplication<App>;
  let db: DataSource;

  const http = () => request(app.getHttpServer());
  const titles = (body: { items: { title: string }[] }) =>
    body.items.map((post) => post.title);

  async function signUp(name: string) {
    const { body: user } = await http()
      .post('/users')
      .send({ name, email: `${name}@x.com`, password: 'secreto123' })
      .expect(201);
    const { body } = await http()
      .post('/auth/tokens')
      .send({ username: name, password: 'secreto123' })
      .expect(201);
    return { id: user.id as string, auth: `Bearer ${body.accessToken}` };
  }

  async function addPost(
    id: string,
    authorId: string,
    { title = id, description = 'texto', day = 1, tags = [] as string[] } = {},
  ) {
    await db.getRepository(PostEntity).insert({
      id,
      authorId,
      title,
      description,
      thumbnailUrl: null,
      createdAt: `2026-01-0${day}T00:00:00.000Z`,
    });
    for (const name of tags) {
      await db.getRepository(TagEntity).upsert({ name }, ['name']);
      await db
        .getRepository(PostTagEntity)
        .insert({ postId: id, tagName: name });
    }
  }

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    db = moduleRef.get(DataSource);
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /posts shows the feed to anonymous visitors', async () => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id, { tags: ['React'] });
    await db.getRepository(LikeEntity).insert({ postId: 'p1', userId: ana.id });
    await db.getRepository(CommentEntity).insert({
      id: 'c1',
      postId: 'p1',
      authorId: ana.id,
      body: 'hola',
      createdAt: '2026-01-02T00:00:00.000Z',
    });

    const res = await http()
      .get('/posts')
      .expect(200)
      .expect('Cache-Control', 'no-store');

    expect(res.body).toMatchObject({ page: 1, limit: 6, total: 1 });
    expect(res.body.items[0]).toMatchObject({
      id: 'p1',
      thumbnailUrl: null,
      author: { username: 'ana', name: 'ana' },
      tags: ['React'],
      likeCount: 1,
      commentCount: 1,
      shareCount: 0,
      likedByMe: false,
    });
    expect(res.body.items[0]._links.comments.href).toBe('/posts/p1/comments');
  });

  it('marks the posts the signed-in user liked, and refuses a bad token', async () => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id);
    await db.getRepository(LikeEntity).insert({ postId: 'p1', userId: ana.id });

    const res = await http().get('/posts').set('Authorization', ana.auth);

    expect(res.body.items[0].likedByMe).toBe(true);
    await http().get('/posts').set('Authorization', 'Bearer nope').expect(401);
  });

  it('sorts by date or by likes, then comments, then date', async () => {
    const ana = await signUp('ana');
    await addPost('liked', ana.id, { day: 1 });
    await addPost('commented', ana.id, { day: 2 });
    await addPost('older', ana.id, { day: 3 });
    await addPost('newer', ana.id, { day: 4 });
    await db
      .getRepository(LikeEntity)
      .insert({ postId: 'liked', userId: ana.id });
    await db.getRepository(CommentEntity).insert({
      id: 'c1',
      postId: 'commented',
      authorId: ana.id,
      body: 'hola',
      createdAt: '2026-01-05T00:00:00.000Z',
    });

    const recent = await http().get('/posts').expect(200);
    const popular = await http().get('/posts?sort=popular').expect(200);

    expect(titles(recent.body)).toEqual([
      'newer',
      'older',
      'commented',
      'liked',
    ]);
    expect(titles(popular.body)).toEqual([
      'liked',
      'commented',
      'newer',
      'older',
    ]);
  });

  it('requires every requested tag', async () => {
    const ana = await signUp('ana');
    await addPost('both', ana.id, { tags: ['React', 'Accesibilidad'] });
    await addPost('one', ana.id, { tags: ['React'] });

    const res = await http().get('/posts?tag=React&tag=Accesibilidad');

    expect(titles(res.body)).toEqual(['both']);
    expect(res.body.total).toBe(1);
  });

  it('searches title and description, ignoring case, taking wildcards literally', async () => {
    const ana = await signUp('ana');
    await addPost('a', ana.id, { title: 'Árbol de componentes', day: 3 });
    await addPost('b', ana.id, { description: 'usa un ÁRBOL', day: 2 });
    await addPost('c', ana.id, { title: '100% accesible', day: 1 });

    const search = async (q: string) =>
      titles((await http().get('/posts').query({ q }).expect(200)).body);

    expect(await search('árbol')).toEqual(['Árbol de componentes', 'b']);
    expect(await search('%')).toEqual(['100% accesible']);
    expect(await search('_')).toEqual([]);
    expect(await search(`'"`)).toEqual([]);
  });

  it('pages the feed with links', async () => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id, { day: 1 });
    await addPost('p2', ana.id, { day: 2 });

    const res = await http().get('/posts?limit=1&page=2').expect(200);

    expect(titles(res.body)).toEqual(['p1']);
    expect(res.body._links.prev.href).toBe('/posts?limit=1&page=1');
    expect(res.body._links.next).toBeUndefined();
  });

  it.each(['limit=51', 'page=0', 'sort=x'])(
    'GET /posts?%s answers 400',
    async (query) => {
      await http().get(`/posts?${query}`).expect(400);
    },
  );

  it('GET /tags lists the tags', async () => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id, { tags: ['React', 'CSS'] });

    const res = await http()
      .get('/tags')
      .expect(200)
      .expect('Cache-Control', 'public, max-age=60');

    expect(res.body.items).toEqual(['CSS', 'React']);
  });

  it('likes and unlikes a post idempotently', async () => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id);
    const like = () =>
      http().put('/posts/p1/likes/me').set('Authorization', ana.auth);
    const likeCount = async () =>
      (await http().get('/posts')).body.items[0].likeCount as number;

    await like().expect(204);
    await like().expect(204);
    expect(await likeCount()).toBe(1);

    const unlike = () =>
      http().delete('/posts/p1/likes/me').set('Authorization', ana.auth);
    await unlike().expect(204);
    await unlike().expect(204);
    expect(await likeCount()).toBe(0);
  });

  it('creates a comment that anyone can read, oldest first', async () => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id);
    const comment = (body: string) =>
      http()
        .post('/posts/p1/comments')
        .set('Authorization', ana.auth)
        .send({ body });

    const first = await comment('  primero  ').expect(201);
    await comment('segundo').expect(201);

    expect(first.headers.location).toBe(`/posts/p1/comments/${first.body.id}`);
    expect(first.body).toMatchObject({
      body: 'primero',
      author: { username: 'ana' },
    });
    const list = await http().get('/posts/p1/comments').expect(200);
    expect(list.body.items.map((c: { body: string }) => c.body)).toEqual([
      'primero',
      'segundo',
    ]);
    await http().get(first.headers.location!).expect(200);
  });

  it('lets anonymous visitors share but not like or comment', async () => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id);

    await http().put('/posts/p1/likes/me').expect(401);
    await http().delete('/posts/p1/likes/me').expect(401);
    await http().post('/posts/p1/comments').send({ body: 'x' }).expect(401);
    await http().get('/posts/p1/comments').expect(200);
    const share = await http().post('/posts/p1/shares').expect(201);
    expect(share.body.shareCount).toBe(1);
  });

  it.each(['   ', 'a'.repeat(501)])('refuses the comment %j', async (body) => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id);
    await http()
      .post('/posts/p1/comments')
      .set('Authorization', ana.auth)
      .send({ body })
      .expect(400);
  });

  it('answers 404 for a missing post or a comment of another post', async () => {
    const ana = await signUp('ana');
    await addPost('p1', ana.id);
    await addPost('p2', ana.id);
    const auth = { Authorization: ana.auth };

    await http().put('/posts/nope/likes/me').set(auth).expect(404);
    await http().delete('/posts/nope/likes/me').set(auth).expect(404);
    await http().get('/posts/nope/comments').expect(404);
    await http().get('/posts/nope/comments/c1').expect(404);
    await http()
      .post('/posts/nope/comments')
      .set(auth)
      .send({ body: 'x' })
      .expect(404);
    await http().post('/posts/nope/shares').expect(404);

    const { body } = await http()
      .post('/posts/p1/comments')
      .set(auth)
      .send({ body: 'x' });
    await http().get(`/posts/p2/comments/${body.id}`).expect(404);
  });
});
