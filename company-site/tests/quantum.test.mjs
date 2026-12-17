import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { compareRuns } from '../lib/quantum-score.mjs';

test('Only the iron–sulfur record loads the quantum race, alongside the existing lab', async () => {
  const library = new URL('../dist/library/', import.meta.url);
  for (const {name} of (await readdir(library, {withFileTypes:true})).filter(d => d.isDirectory())) {
    const page = await readFile(new URL(name + '/index.html', library), 'utf8');
    for (const part of ['href="#race"', 'id="race"', 'quantum.css', 'quantum.mjs']) {
      assert.equal(page.includes(part), name === 'fe4s4-protocol', name + ' ' + part);
    }
  }
  const record = await readFile(new URL('fe4s4-protocol/index.html', library), 'utf8');
  for (const text of ['/?claim=fe4s4-protocol#example', 'Simulated times', 'unregistered draft',
    '/records/fe4s4-benchmark/record/#test-h', '24 h ÷ 10 h = 2.40×']) assert.ok(record.includes(text), text);
  const protocol = await readFile(new URL('../records/fe4s4-benchmark/record/index.html', library), 'utf8');
  assert.ok(protocol.includes('id="test-h"'));
});

test('The slowest of ten runs sets the denominator and exactly twice as fast qualifies', () => {
  for (const [rival,slow,ratio,pass] of [
    [false,false,2.4,true], [false,true,2,true], [true,false,1.8,false], [true,true,1.5,false]
  ]) {
    const score = compareRuns({rival, slow});
    assert.equal(score.runs.length,10);
    assert.equal(score.quantum,Math.max(...score.runs));
    assert.equal(score.lower,ratio);
    assert.equal(score.upper,ratio);
    assert.equal(score.verdict,pass ? 'Passes the speed test' : 'Misses the speed test');
  }
});

test('Bound both clocks before classifying a simulated run with timing error', () => {
  for (const [rival,slow,lower,upper,verdict] of [
    [false,false,23/11,25/9,'Passes the speed test'],
    [false,true,23/13,25/11,'Too close to call'],
    [true,false,17/11,19/9,'Too close to call'],
    [true,true,17/13,19/11,'Misses the speed test']
  ]) {
    const score = compareRuns({rival, slow, uncertain:true});
    assert.equal(score.lower,lower);
    assert.equal(score.upper,upper);
    assert.equal(score.verdict,verdict);
  }
});
