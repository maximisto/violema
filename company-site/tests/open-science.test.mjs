import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEPOSITS, validateDeposits } from '../scripts/export-open-science.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const openScience = join(root, 'open-science');

test('Zenodo deposit metadata files are valid, open-access, ORCID-linked, and free of banned words or em-dashes', async () => {
  const summary = await validateDeposits();
  assert.equal(summary.length, 2);
  for (const deposit of DEPOSITS) {
    const metaText = await readFile(join(openScience, deposit.metadataFile), 'utf8');
    const readmeText = await readFile(join(openScience, deposit.readmeFile), 'utf8');
    for (const text of [metaText, readmeText]) {
      assert.doesNotMatch(text, /—/, deposit.id);
      assert.doesNotMatch(text, /(?<![a-z])curat/i, deposit.id);
      assert.doesNotMatch(text, /OpenRouter|Slack\.env|auth-users|\/Users\//, deposit.id);
    }
    const { metadata } = JSON.parse(metaText);
    assert.equal(metadata.access_right, 'open');
    assert.equal(metadata.license, 'cc-by-4.0');
    assert.ok(metadata.related_identifiers.some(id => String(id.identifier).startsWith('https://violema.com/')));
  }
  const psilo = JSON.parse(await readFile(join(openScience, 'zenodo-psilocybin-corpus/metadata.json'), 'utf8')).metadata;
  assert.ok(psilo.related_identifiers.some(id => id.identifier === '10.5281/zenodo.17657950' && id.relation === 'isDerivedFrom'));
});

test('OSF pre-registration draft and outreach queue keep safety gates and house rules', async () => {
  const osf = await readFile(join(openScience, 'osf-fe4s4-preregistration.md'), 'utf8');
  assert.match(osf, /974660/);
  assert.match(osf, /6fb0ba55bd4c84f54d18b996aaac1bc30b639260a6fe160a3f4ac1472aaf266b/);
  assert.match(osf, /Draft protocol, not yet registered/);
  assert.doesNotMatch(osf, /—|(?<![a-z])curat/i);

  const queue = await readFile(join(openScience, 'OUTREACH_APPROVAL_QUEUE.md'), 'utf8');
  assert.equal((queue.match(/HELD - REQUIRES EXPLICIT ONE-BY-ONE APPROVAL/g) || []).length, 5);
  assert.doesNotMatch(queue, /—|(?<![a-z])curat/i);
});

test('Fe4S4 downloadable dataset JSON and /feed.xml and /favicon.ico are emitted by build', async () => {
  const dist = join(root, 'dist');
  const dataset = JSON.parse(await readFile(join(dist, 'company-assets/data/fe4s4-benchmark.json'), 'utf8'));
  assert.equal(dataset.activeSpace.electrons, 54);
  assert.equal(dataset.activeSpace.orbitals, 36);
  assert.equal(dataset.anchor.bitcoinBlock.height, 974660);

  const feed = await readFile(join(dist, 'feed.xml'), 'utf8');
  assert.match(feed, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">/);
  assert.match(feed, /https:\/\/violema\.com\/records\/fe4s4-benchmark\//);
  assert.doesNotMatch(feed, /—|(?<![a-z])curat/i);

  const ico = await readFile(join(dist, 'favicon.ico'));
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), 1);
  assert.ok(ico.length > 22);
});
