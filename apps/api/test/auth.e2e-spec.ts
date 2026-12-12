import { Test, TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { StandardSchemaValidationPipe, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Auth flow (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let email: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
      new StandardSchemaValidationPipe(),
    );

    await app.init();

    prisma = app.get(PrismaService);
  });

  beforeEach(() => {
    email = `auth-test-${crypto.randomUUID()}@example.com`;
  });

  afterEach(async () => {
    await prisma.user.deleteMany({
      where: { email },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a user without returning the password hash', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email,
        password: 'StrongPass123!',
        displayName: 'Auth Test',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      email,
      displayName: 'Auth Test',
    });
    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('logs in, reads /me, logs out, then rejects /me', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email,
        password: 'StrongPass123!',
        displayName: 'Auth Test',
      })
      .expect(201);

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email,
        password: 'StrongPass123!',
      })
      .expect(200);

    const setCookie = loginResponse.headers['set-cookie']?.[0];

    if (!setCookie) {
      throw new Error('Login response did not include a session cookie');
    }

    const sessionCookie = setCookie.split(';')[0];

    const meResponse = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', sessionCookie)
      .expect(200);

    expect(meResponse.body.email).toBe(email);
    expect(meResponse.body).not.toHaveProperty('passwordHash');

    await request(app.getHttpServer())
      .post('/auth/logout')
      .set('Cookie', sessionCookie)
      .expect(204);

    await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', sessionCookie)
      .expect(401);
  });

  it('rejects invalid login credentials', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'missing-user@example.com',
        password: 'WrongPass123!',
      })
      .expect(401);
  });

  it('rejects /me without a session', async () => {
    await request(app.getHttpServer())
      .get('/auth/me')
      .expect(401);
  });

  it('rejects registration with an email that is already registered', async () => {
    const userData = {
      email,
      password: 'StrongPass123!',
      displayName: 'Auth Test',
    };

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(userData)
      .expect(201);

    await request(app.getHttpServer())
      .post('/auth/register')
      .send(userData)
      .expect(409);
  });


  it('rejects an invalid email during registration', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'not-an-email',
        password: 'StrongPass123!',
        displayName: 'Auth Test',
      })
      .expect(400);
  });

  it('rejects a registration request with a missing password', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email,
        displayName: 'Auth Test',
      })
      .expect(400);
  });

});