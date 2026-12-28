import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { apply, complete, fresh } from '../lib/classrooms.mjs';

const dist = new URL('../dist/', import.meta.url);
const read = path => readFile(new URL(path, dist), 'utf8');

test('a repair invalidates the previous observation and cannot verify a classroom', () => {
  const state = fresh();
  assert.equal(apply(state, ['verify', 1, 1]), false);
  assert.ok(apply(state, ['open', 0, 2]));
  assert.equal(apply(state, ['verify', 0, 3]), false);
  assert.ok(apply(state, ['hold', 0, 4]));
  assert.ok(apply(state, ['repair', 0, 5]));
  assert.equal(state.rooms[0].proof, null);
  assert.equal(apply(state, ['verify', 0, 6]), false);
  assert.ok(apply(state, ['open', 0, 7]));
  assert.ok(apply(state, ['verify', 0, 8]));
  assert.deepEqual(state.rooms[0].proof, { time: 7, width: 61, attempt: 1 });
  assert.equal(complete(state), false);
  assert.equal(state.history.length, 5);
});

test('replaying a stale repair preserves the unaffected classroom and requires a second check', () => {
  const state = fresh();
  const events = [];
  function step(action, room = 0) {
    const event = [action, room, events.length + 1];
    assert.ok(apply(state, event), action);
    events.push(event);
  }
  step('open', 1);
  assert.equal(apply(state, ['hold', 1, 2]), false);
  step('verify', 1);
  const proof = state.rooms[1].proof;
  for (const action of ['open', 'hold', 'repair', 'open', 'verify']) step(action);
  assert.ok(complete(state));
  for (const action of ['reopen', 'open', 'hold', 'repair', 'open']) step(action);
  assert.equal(complete(state), false);
  assert.equal(state.rooms[0].reading.width, 71.1);
  assert.equal(apply(state, ['verify', 0, 20]), false);
  for (const action of ['hold', 'repair', 'open', 'verify']) step(action);
  assert.ok(complete(state));
  assert.equal(state.rooms[1].proof, proof);
  const restored = fresh();
  assert.ok(events.every(event => apply(restored, event)));
  assert.deepEqual(restored, state);
});

test('invalid events leave the exercise unchanged', () => {
  const state = fresh();
  for (const event of [null, [], ['open', 2, 1], ['open', 0, NaN], ['reopen', 0, 1], ['repair', 1, 1]]) {
    assert.equal(apply(state, event), false);
  }
  assert.deepEqual(state, fresh());
});

test('the homepage distinguishes the fictional correction from its source before scripts load', async () => {
  const home = await read('index.html');
  assert.equal(home.match(/id="challenge"/g)?.length, 1);
  assert.ok(home.indexOf('two-classes.css') > home.indexOf('editions.css'), 'six-link navigation overrides the original grid');
  assert.match(home, /Real measurements, fictional correction/);
  assert.match(home, /href="https:\/\/geoinfo\.nmt\.edu\/[^"]*B122\.pdf#page=34"/);
  assert.match(home, /href="\/library\/c-psiconnect\/#challenge"/);
  assert.match(await read('company-assets/browser/two-classes.mjs'), /classrooms\.mjs/);
  await read('company-assets/browser/classrooms.mjs');
});

test('each record has a single private challenge editor alongside its existing review path', async () => {
  const folders = await readdir(new URL('library/', dist), { withFileTypes: true });
  const records = folders.filter(entry => entry.isDirectory());
  assert.ok(records.length > 0);
  for (const { name } of records) {
    const page = await read('library/' + name + '/index.html');
    assert.equal(page.match(/id="challenge"/g)?.length, 1, name);
    assert.match(page, /<section hidden class="chapter record-challenge"/, name);
    assert.match(page, /data-record-claim/, name);
    assert.match(page, /<form id="rc-form" autocomplete="off">/, name);
    assert.match(page, /intent=correction/, name);
    assert.match(page, /id="rc-contact"/, name);
    assert.match(page, /data-forecast/, name);
  }
});
