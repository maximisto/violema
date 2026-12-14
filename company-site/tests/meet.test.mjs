import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { HISTORY } from '../data/films.mjs';
import { trialId } from '../lib/questions.mjs';
import { filmAssetBase } from '../lib/routes.mjs';
import { checkFilmMedia } from '../scripts/film-media.mjs';

const home = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const base = filmAssetBase(HISTORY);
const chapter = home.slice(home.indexOf('<section id="meet"'), home.indexOf('<section class="experience-chapter observatory"'));

test('a visitor can go directly to the lab or watch the film below the hero', () => {
  assert.ok(home.indexOf('id="overview"') < home.indexOf('class="meet-link"'));
  assert.ok(home.indexOf('class="meet-link"') < home.indexOf('id="meet"'));
  assert.match(chapter, /href="#example" data-lab-go/);
  assert.ok(chapter.includes('href="/library/' + trialId + '/"'));
  assert.match(chapter, /<video playsinline controls preload="none" [^>]*><\/video>/);
  assert.doesNotMatch(chapter, /autoplay|<video[^>]+ src=/);
});

test('both pinned cuts, captions and handoff image belong to the same short', async () => {
  const [wide, phone] = HISTORY.media.cuts;
  assert.ok(wide.width > wide.height && phone.width < phone.height);
  assert.equal(wide.duration, phone.duration);
  assert.ok(chapter.includes('href="' + base + wide.file + '"'));
  assert.ok(chapter.includes('data-phone="' + base + phone.file + '"'));
  assert.ok(chapter.includes('data-cc="' + base + HISTORY.media.captions + '"'));
  assert.ok(chapter.includes('data-hand="' + base + 'hand-wide.webp"'));
  if (process.env.VIOLEMA_SKIP_FILM_MEDIA !== '1') {
    const dir = new URL('../dist' + base, import.meta.url);
    assert.deepEqual((await checkFilmMedia(HISTORY, fileURLToPath(dir))).missing, []);
  }
});

test('timed transcript follows the spoken captions with valid seek points', async () => {
  const captions = await readFile(new URL('../dist' + base + HISTORY.media.captions, import.meta.url), 'utf8');
  const spoken = captions.trim().split(/\n\n/).slice(1).map(cue => cue.split('\n').slice(1).join(' ')).join(' ');
  assert.equal(HISTORY.transcript.map(line => line[1]).join(' '), spoken);
  let last = -1;
  for (const [seconds] of HISTORY.transcript) {
    assert.ok(seconds > last && seconds < HISTORY.media.cuts[0].duration);
    assert.ok(chapter.includes('data-seek="' + seconds + '"'));
    last = seconds;
  }
});

test('the hero shortcut links to the silent gesture and both responsive frame sets ship', async () => {
  const overview = home.slice(home.indexOf('id="overview"'), home.indexOf('class="chapter-nav"'));
  assert.match(overview, /class="hero-guide" href="#meet"/);
  assert.match(overview, /href="#example">Follow the evidence/);
  assert.match(chapter, /<canvas class="gesture" aria-hidden="true"><\/canvas>/);
  for (const size of ['wide', 'small']) {
    for (let i = 0; i < 5; i++) {
      const sheet = await readFile(new URL('../dist' + base + 'motion/' + size + '-' + i + '.webp', import.meta.url));
      assert.equal(sheet.toString('ascii', 8, 12), 'WEBP');
    }
  }
});
