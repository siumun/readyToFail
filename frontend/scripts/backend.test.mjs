import test, {afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {backendUrl, getConfig} from '../lib/backend.js';

const originalEnv = {...process.env};
const originalFetch = globalThis.fetch;
afterEach(() => {
  for (const key of ['NODE_ENV', 'RAILS_URL', 'RENDER_EXTERNAL_HOSTNAME']) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
  globalThis.fetch = originalFetch;
});

test('production requires a backend address', () => {
  process.env.NODE_ENV = 'production';
  delete process.env.RAILS_URL;
  assert.throws(backendUrl, {reason:'missing_url'});
});

test('accepts Render internal addresses and rejects frontend loops', () => {
  process.env.RAILS_URL = 'readytofail-back:3001';
  assert.equal(backendUrl(), 'http://readytofail-back:3001');
  process.env.RENDER_EXTERNAL_HOSTNAME = 'readytofail-front.onrender.com';
  process.env.RAILS_URL = 'https://readytofail-front.onrender.com';
  assert.throws(backendUrl, {reason:'frontend_url'});
});

test('reports connection failures and invalid backend responses', async () => {
  process.env.RAILS_URL = 'http://readytofail-back:3001';
  globalThis.fetch = async () => { throw Error('connection refused'); };
  await assert.rejects(getConfig(), {reason:'connection_failed'});
  globalThis.fetch = async () => Response.json({code:999, delay_ms:0});
  await assert.rejects(getConfig(), {reason:'invalid_config'});
});
