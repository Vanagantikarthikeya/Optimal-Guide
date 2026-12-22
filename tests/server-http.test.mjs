import { strict as assert } from 'node:assert';
import { createOgServer } from '../server/server.mjs';

const server = createOgServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
const baseUrl = `http://127.0.0.1:${address.port}`;

try {
  const health = await fetch(`${baseUrl}/healthz`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });
  assert.match(health.headers.get('content-security-policy'), /frame-ancestors 'none'/);

  const root = await fetch(`${baseUrl}/`);
  assert.equal(root.status, 200);
  assert.match(await root.text(), /OG — Optimal Guide/);
  assert.equal(root.headers.get('cache-control'), 'no-cache, max-age=0, must-revalidate', 'HTML must revalidate after a deployment');

  const recovery = await fetch(`${baseUrl}/auth/recovery`);
  assert.equal(recovery.status, 200, 'the configured recovery callback must load the application');
  const recoveryHtml = await recovery.text();
  assert.match(recoveryHtml, /OG — Optimal Guide/);
  assert.match(recoveryHtml, /href="\/styles\.css"/, 'recovery callbacks must use root-relative style assets');
  assert.match(recoveryHtml, /src="\/app\.js"/, 'recovery callbacks must use a root-relative app script');

  const app = await fetch(`${baseUrl}/app.js`);
  assert.equal(app.status, 200);
  assert.equal(app.headers.get('cache-control'), 'no-cache, max-age=0, must-revalidate', 'mutable browser code must revalidate after a deployment');

  const config = await fetch(`${baseUrl}/api/public-config`);
  assert.equal(config.status, 200);
  assert.equal((await config.json()).turnstileSiteKey, null);

  const catalog = await fetch(`${baseUrl}/api/catalog`);
  assert.equal(catalog.status, 503, 'a public catalog must never fail with an authentication challenge');
  assert.equal((await catalog.json()).error, 'Supabase is not configured.');

  const profile = await fetch(`${baseUrl}/api/me`);
  assert.equal(profile.status, 401);
  assert.equal((await profile.json()).error, 'Sign in is required.');
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

console.log('PASS: HTTP health, static delivery, public catalog boundary, public config, and protected profile boundary.');
