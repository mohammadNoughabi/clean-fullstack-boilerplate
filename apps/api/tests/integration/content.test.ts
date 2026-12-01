import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp, type TestApp } from '@tests/helpers/app.js';
import { makePng } from '@tests/helpers/png.js';

const PASSWORD = 'content-pass-1';

async function loggedIn(ctx: TestApp, email: string, role: 'regular' | 'admin' = 'regular') {
  await ctx.container.useCases.createUser.execute({
    email,
    name: 'Member',
    password: PASSWORD,
    role,
  });
  const agent = request.agent(ctx.app);
  const csrf = (await agent.get('/api/auth/csrf')).body.data.csrfToken as string;
  await agent.post('/api/auth/login').set('X-CSRF-Token', csrf).send({ email, password: PASSWORD });
  return { agent, csrf };
}

describe('images and descriptions over HTTP', () => {
  let ctx: TestApp;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  afterAll(async () => {
    await ctx.container.databases.shutdown();
  });

  it('requires a session to upload an image', async () => {
    const agent = request.agent(ctx.app);
    const csrf = (await agent.get('/api/auth/csrf')).body.data.csrfToken as string;
    const response = await agent
      .post('/api/images')
      .set('X-CSRF-Token', csrf)
      .attach('file', makePng(2, 2), { filename: 'a.png', contentType: 'image/png' });
    expect(response.status).toBe(401);
  });

  it('uploads an image, reports its size, and serves the bytes publicly', async () => {
    const { agent, csrf } = await loggedIn(ctx, 'photos@example.com');
    const bytes = makePng(12, 8);
    const upload = await agent
      .post('/api/images')
      .set('X-CSRF-Token', csrf)
      .field('alt', 'Blue sky')
      .field('caption', 'Taken at noon')
      .attach('file', bytes, { filename: 'sky.png', contentType: 'image/png' });

    expect(upload.status).toBe(201);
    const image = upload.body.data.image as {
      id: string;
      width: number;
      height: number;
      url: string;
      alt: string;
    };
    expect(image).toMatchObject({ width: 12, height: 8, alt: 'Blue sky' });

    const meta = await request(ctx.app).get(`/api/images/${image.id}`);
    expect(meta.status).toBe(200);

    const file = await request(ctx.app)
      .get(image.url)
      .buffer(true)
      .parse((res, done) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => {
          chunks.push(chunk);
        });
        res.on('end', () => {
          done(null, Buffer.concat(chunks));
        });
      });
    expect(file.status).toBe(200);
    expect(file.headers['content-type']).toBe('image/png');
    expect(file.headers['cache-control']).toContain('immutable');
    expect(file.headers['x-content-type-options']).toBe('nosniff');
    expect((file.body as Buffer).equals(bytes)).toBe(true);
  });

  it('rejects a non-image file even when it is named .png', async () => {
    const { agent, csrf } = await loggedIn(ctx, 'fake@example.com');
    const response = await agent
      .post('/api/images')
      .set('X-CSRF-Token', csrf)
      .attach('file', Buffer.from('#!/bin/sh\necho hi'), {
        filename: 'run.png',
        contentType: 'image/png',
      });
    expect(response.status).toBe(400);
  });

  it('lets only the owner rename an image', async () => {
    const owner = await loggedIn(ctx, 'owner-edit@example.com');
    const upload = await owner.agent
      .post('/api/images')
      .set('X-CSRF-Token', owner.csrf)
      .attach('file', makePng(3, 3), { filename: 'x.png', contentType: 'image/png' });
    const id = upload.body.data.image.id as string;

    const stranger = await loggedIn(ctx, 'stranger@example.com');
    const denied = await stranger.agent
      .patch(`/api/images/${id}`)
      .set('X-CSRF-Token', stranger.csrf)
      .send({ alt: 'x' });
    expect(denied.status).toBe(403);

    const allowed = await owner.agent
      .patch(`/api/images/${id}`)
      .set('X-CSRF-Token', owner.csrf)
      .send({ alt: 'Renamed' });
    expect(allowed.status).toBe(200);
    expect(allowed.body.data.image.alt).toBe('Renamed');
  });

  it('stores a description for an image and rejects documents that are not allowed', async () => {
    const author = await loggedIn(ctx, 'writer@example.com');
    const upload = await author.agent
      .post('/api/images')
      .set('X-CSRF-Token', author.csrf)
      .attach('file', makePng(5, 5), { filename: 'x.png', contentType: 'image/png' });
    const id = upload.body.data.image.id as string;

    const valid = {
      doc: {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'A small square.' }] }],
      },
    };
    const saved = await author.agent
      .put(`/api/descriptions/image/${id}`)
      .set('X-CSRF-Token', author.csrf)
      .send(valid);
    expect(saved.status).toBe(200);
    expect(saved.body.data.description.plainText).toBe('A small square.');

    const malicious = {
      doc: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              {
                type: 'text',
                text: 'x',
                marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
              },
            ],
          },
        ],
      },
    };
    const rejected = await author.agent
      .put(`/api/descriptions/image/${id}`)
      .set('X-CSRF-Token', author.csrf)
      .send(malicious);
    expect(rejected.status).toBe(400);
    expect(rejected.body.code).toBe('VALIDATION_ERROR');

    const read = await request(ctx.app).get(`/api/descriptions/image/${id}`);
    expect(read.status).toBe(200);
    expect(read.body.data.description.plainText).toBe('A small square.');
  });

  it('prevents other members from replacing a description, and deletes it for the author', async () => {
    const author = await loggedIn(ctx, 'desc-author@example.com');
    const target = '/api/descriptions/article/post-42';
    const doc = { doc: { type: 'doc', content: [{ type: 'paragraph' }] } };
    expect((await author.agent.put(target).set('X-CSRF-Token', author.csrf).send(doc)).status).toBe(
      200,
    );

    const other = await loggedIn(ctx, 'desc-other@example.com');
    expect((await other.agent.put(target).set('X-CSRF-Token', other.csrf).send(doc)).status).toBe(
      403,
    );

    expect((await author.agent.delete(target).set('X-CSRF-Token', author.csrf)).status).toBe(200);
    expect((await request(ctx.app).get(target)).status).toBe(404);
  });

  it('answers 404 for an unknown image file', async () => {
    const response = await request(ctx.app).get('/api/images/64b64b64b64b64b64b64b64/file');
    expect(response.status).toBe(404);
  });
});
