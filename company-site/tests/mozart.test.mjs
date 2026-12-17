import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { phrases, answers } from '../lib/mozart.mjs';
import { ZERO_BABIES } from '../data/films.mjs';
import { filmAssetBase } from '../lib/routes.mjs';

const dist = new URL('../dist/', import.meta.url);
const library = new URL('library/', dist);
const page = await readFile(new URL('music-transfer/index.html', library), 'utf8');

test('Only the Mozart record loads the interactive score and film dialog', async () => {
  const records = (await readdir(library, { withFileTypes: true })).filter(d => d.isDirectory());
  assert.ok(records.length > 1);
  for (const record of records) {
    const html = await readFile(new URL(record.name + '/index.html', library), 'utf8');
    for (const resource of ['id="claim"', '/mozart.css', '/browser/mozart.mjs', 'class="moz-theatre"']) {
      assert.equal(html.includes(resource), record.name === 'music-transfer', record.name + ' ' + resource);
    }
  }
  assert.match(page, /id="claim-headline"/);
  assert.match(page, /href="#claim">Change the claim/);
  assert.match(page, /href="#timeline">Explore later evidence/);
  assert.match(page, /data-plain>[^]*no babies, no measure of general intelligence and no delayed retest/);
  assert.ok(page.includes('https://doi.org/10.1038/365611a0'));
});

test('All eight readings preserve the distinction between untested and disproved', () => {
  assert.deepEqual(phrases.map(p => p.words[0]), ['students’', 'spatial scores', 'right away']);
  assert.deepEqual(phrases.map(p => p.words[1]), ['babies’', 'intelligence', 'a month later']);
  assert.equal(new Set(answers).size, 2 ** phrases.length);
  assert.match(answers[0], /higher after Mozart than after relaxation instructions or silence/);
  for (const [mask, answer] of answers.entries()) {
    if (mask & 1) assert.match(answer, /students/);
    if (mask & 2) assert.match(answer, /spatial/);
    if (mask & 4) assert.match(answer, /month later|right after/);
    if (mask) assert.doesNotMatch(answer, /no effect|failed to improve|disproved|no difference|higher after Mozart/i);
    assert.ok(page.includes(answer));
  }
  assert.match(page, /no later test to establish when the difference disappeared/);
});

test('Zero Babies uses the existing pinned cuts and captions, with no eager video source', async () => {
  const base = filmAssetBase(ZERO_BABIES);
  const video = page.match(/<video\b[^]*?<\/video>/)[0];
  assert.match(video, /playsinline preload="none"/);
  assert.doesNotMatch(video, /<source|<video[^>]*src=/);
  assert.ok(video.includes(base + ZERO_BABIES.media.captions));
  for (const cut of ZERO_BABIES.media.cuts) {
    assert.ok(page.includes(base + cut.file));
    assert.ok(page.includes(base + cut.poster));
  }
  const images = [...page.matchAll(/src="\/(company-assets\/mozart\/[^"]+.webp)"/g)];
  assert.equal(images.length, 5);
  for (const [,path] of images) assert.ok((await stat(new URL(path, dist))).size > 0);
});
