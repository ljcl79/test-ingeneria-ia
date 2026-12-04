import { PasswordHasher } from '@nestjs/authentication';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/setup.js';

describe('Auth (e2e)', () => {
  const user = { name: 'Ana', email: 'ana@x.com', password: 'secreto123' };
  const credentials = { email: user.email, password: user.password };
  let app: INestApplication<App>;

  const http = () => request(app.getHttpServer());

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /users creates a user without exposing the password', async () => {
    const res = await http().post('/users').send(user).expect(201);

    expect(res.headers.location).toBe(`/users/${res.body.id}`);
    expect(res.body).toMatchObject({ name: 'Ana', email: 'ana@x.com' });
    expect(JSON.stringify(res.body)).not.toMatch(/password|secreto|scrypt/i);
  });

  it('POST /users answers 409 for a taken email', async () => {
    await http().post('/users').send(user).expect(201);
    await http()
      .post('/users')
      .send({ ...user, email: 'ANA@x.com' })
      .expect(409);
  });

  it.each([
    { ...user, name: '  ' },
    { ...user, email: 'not-an-email' },
    { ...user, password: 'short' },
    { ...user, role: 'admin' },
  ])('POST /users answers 400 for %o', async (body) => {
    await http().post('/users').send(body).expect(400);
  });

  it('signs in and reads the signed-in user', async () => {
    await http().post('/users').send(user).expect(201);
    const token = await http()
      .post('/auth/tokens')
      .send(credentials)
      .expect(201)
      .expect('Cache-Control', 'no-store');
    expect(token.body).toMatchObject({ tokenType: 'Bearer', expiresIn: 3600 });

    const me = await http()
      .get('/users/me')
      .set('Authorization', `Bearer ${token.body.accessToken}`)
      .expect(200)
      .expect('Cache-Control', 'no-store');
    expect(me.body).toMatchObject({ name: 'Ana', email: 'ana@x.com' });
  });

  it('signs in by username', async () => {
    await http().post('/users').send(user).expect(201);
    const token = await http()
      .post('/auth/tokens')
      .send({ username: 'ANA', password: user.password })
      .expect(201);
    const me = await http()
      .get('/users/me')
      .set('Authorization', `Bearer ${token.body.accessToken}`)
      .expect(200);
    expect(me.body.username).toBe('ana');
  });

  it.each([{ ...credentials, username: 'ana' }, { password: user.password }])(
    'POST /auth/tokens needs exactly one identifier: %o',
    async (body) => {
      await http().post('/auth/tokens').send(body).expect(400);
    },
  );

  it('POST /auth/tokens answers 401 for a wrong password', async () => {
    await http().post('/users').send(user).expect(201);
    await http()
      .post('/auth/tokens')
      .send({ ...credentials, password: 'wrong-password' })
      .expect(401);
  });

  it('GET /users/me answers 401 without a valid token', async () => {
    await http().get('/users/me').expect(401);
    await http()
      .get('/users/me')
      .set('Authorization', 'Bearer not-a-token')
      .expect(401);
  });

  it('documents the endpoints', async () => {
    const { body } = await http().get('/docs-json').expect(200);

    expect(Object.keys(body.paths)).toEqual(
      expect.arrayContaining([
        '/auth/tokens',
        '/users',
        '/users/me',
        '/posts',
        '/tags',
      ]),
    );
    expect(body.components.securitySchemes).toHaveProperty('bearer');
    expect(
      body.paths['/users'].post.requestBody.content['application/json'].schema,
    ).toMatchObject({ required: ['name', 'email', 'password'] });
    expect(body.paths['/users/me'].get.security).toEqual([{ bearer: [] }]);
  });
});
