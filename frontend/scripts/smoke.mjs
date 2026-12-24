import assert from 'node:assert/strict';

if (!process.argv.includes('--run')) {
  console.error('This test changes the active status temporarily. Pass --run to continue.');
  process.exit(1);
}
const base = process.env.BASE_URL || 'http://localhost:3000';
const health = await fetch(base + '/api/health');
assert.equal(health.status, 200, 'Backend connection health');
assert.equal((await health.json()).backend, 'connected');
const headers = {'Content-Type':'application/json'};
if (process.env.STATUSLAB_WRITE_TOKEN) headers.Authorization = 'Bearer ' + process.env.STATUSLAB_WRITE_TOKEN;
const initialResponse = await fetch(base + '/api/config');
assert.equal(initialResponse.status, 200);
const initial = await initialResponse.json();
async function configure(value) {
  const response = await fetch(base + '/api/config', {method:'PUT', headers, body:JSON.stringify(value)});
  assert.equal(response.status, 200, await response.text());
}
try {
  for (const code of [200, 404, 418, 500, 503]) {
    await configure({code, delay_ms:0});
    const page = await fetch(base + '/', {redirect:'manual'});
    assert.equal(page.status, code, 'Public page status');
    assert.match(await page.text(), new RegExp(String(code)), 'Public page content');
    const control = await fetch(base + '/control');
    assert.equal(control.status, 200, 'Control page remains available');
    console.log(code + ' passed');
  }
  for (const code of [204, 205, 304]) {
    await configure({code, delay_ms:0});
    const page = await fetch(base + '/', {redirect:'manual'});
    assert.equal(page.status, code);
    assert.equal(await page.text(), '');
    console.log(code + ' passed');
  }
} finally {
  await configure(initial);
}
