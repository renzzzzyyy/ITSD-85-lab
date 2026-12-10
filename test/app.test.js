import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import app, { add } from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

async function get(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { response, body: await response.json().catch(() => null) };
}

describe('ITSD 85 API', () => {
  it('adds two numbers', () => assert.equal(add(2, 3), 5));

  it('reports a healthy status and version', async () => {
    const { response, body } = await get('/health');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: 'ok', version: 'dev' });
  });

  it('adds valid query parameters', async () => {
    const { response, body } = await get('/api/add?a=2&b=3');
    assert.equal(response.status, 200);
    assert.deepEqual(body, { result: 5 });
  });

  it('rejects non-numeric input', async () => {
    const { response, body } = await get('/api/add?a=two&b=3');
    assert.equal(response.status, 400);
    assert.match(body.error, /finite numbers/);
  });

  it('rejects missing and blank parameters', async () => {
    for (const path of ['/api/add?a=2', '/api/add?a=%20&b=3']) {
      const { response } = await get(path);
      assert.equal(response.status, 400);
    }
  });
});
