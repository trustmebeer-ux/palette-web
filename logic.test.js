import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeServer, makePalette, createClient } from './src/logic.js';

test('adds HTTP and removes trailing slash', () => {
  assert.equal(normalizeServer(' localhost:8765/ '), 'http://localhost:8765');
  assert.equal(normalizeServer('https://example.com/'), 'https://example.com');
  assert.throws(() => normalizeServer(''));
  assert.throws(() => normalizeServer('http://a:b@example.com'));
});
test('normalizes palette data', () => {
  assert.deepEqual(makePalette(' Sky ', '#aabbcc, #112233'), {name:'Sky', colors:['#AABBCC','#112233']});
});
test('rejects invalid palette', () => {
  assert.throws(() => makePalette('', '#112233 #334455'));
  assert.throws(() => makePalette('A', '#112233'));
  assert.throws(() => makePalette('A', 'red #112233'));
});
test('client uses correct routes and methods', async () => {
  const calls = [];
  const client = createClient('http://localhost:8765', async (url, opts) => {
    calls.push([url, opts]);
    return {ok:true, status:opts.method === 'DELETE' ? 204 : 200, json:async () => []};
  });
  await client.list();
  await client.add({name:'A',colors:['#112233','#445566']});
  await client.remove('123');
  assert.deepEqual(calls.map(c => [c[0],c[1].method]), [
    ['http://localhost:8765/palettes','GET'], ['http://localhost:8765/palettes','POST'], ['http://localhost:8765/palettes/123','DELETE']]);
  assert.equal(JSON.parse(calls[1][1].body).name, 'A');
});
test('client reports server error', async () => {
  const client = createClient('http://localhost:8765', async () => ({ok:false,status:400,json:async()=>({error:'Invalid'})}));
  await assert.rejects(client.list(), /Invalid/);
});
