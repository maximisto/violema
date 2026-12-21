import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { countDays } from '../lib/summary.mjs';
import { experiments } from '../lib/experiments.mjs';
import { order, observations, compareStorms } from '../lib/storm.mjs';

test('pairwise disagreements share 29 distinct Atlantic storm times', () => {
  assert.equal(observations.length, 29);
  assert.equal(new Set(observations.map(([file,time]) => file+time)).size, 29);
  assert.deepEqual(new Set(observations.map(row => row[0])), new Set(order));
  const rows = compareStorms(new Set(order),false);
  assert.deepEqual(rows.map(r => [r.marks.length,r.wins,r.need]), [[23,19,12],[9,5,5],[26,21,14]]);
});

test('only one three-file set guarantees all majorities, and no pair suffices', () => {
  const solutions = [];
  for (let bits = 0; bits < 2**order.length; bits++) {
    const files = new Set(order.filter((_,i) => bits & (1 << i)));
    if (files.size <= 3 && compareStorms(files,false).every(r => r.settled)) solutions.push([...files]);
  }
  assert.deepEqual(solutions,[['AL14','AL20','AL08']]);
  assert.deepEqual(compareStorms(new Set(order.slice(0,2)),false).map(r => r.wins), [8,4,10]);
});

test('wind sensitivity reopens the three-file result and survives only in the middle comparison after full review', () => {
  const trio = new Set(order.slice(0,3));
  assert.deepEqual(compareStorms(trio,true).map(r => r.settled), [false,false,false]);
  const rows = compareStorms(new Set(order),true);
  assert.deepEqual(rows.map(r => r.settled), [true,false,true]);
  assert.deepEqual(rows.map(r => 2*r.wins-r.marks.length),[9,-5,6]);
});

test('static markup includes the storm and survey source trails, observed count and overlap bounds', () => {
  const markup = experiments();
  for (const value of ['ftp.nhc.noaa.gov','www.nhc.noaa.gov/verification','cls.ucl.ac.uk','3,910','5,320','4,319','1,439','7,168','5,758']) {
    assert.ok(markup.includes(value),value);
  }
  assert.equal(markup.match(/<th scope="row">AL[0-9]{2}/g).length,29);
});

test('the summary leads the field experiments without changing earlier deep links', () => {
  const markup = experiments();
  const switches = [...markup.matchAll(/href="#([^"]+)" aria-controls="([^"]+)"/g)];
  assert.deepEqual(switches.map(([,hash,id]) => [hash,id]), [
    ['summary-test','exp-memory'], ['storm-replay','exp-storm'], ['participant-overlap','exp-survey'], ['unflagged','exp-alerts'],
    ['forecast-timing','exp-timing'],
  ]);
  for (const [,hash,id] of switches) {
    assert.equal(markup.split(`id="${hash}"`).length,2);
    assert.equal(markup.split(`id="${id}"`).length,2);
  }
  assert.ok(markup.indexOf('id="exp-memory"') < markup.indexOf('id="exp-storm"'));
  assert.match(markup, /What the summary <em>forgot/);
  assert.match(markup, /href="#atlas"/);
});

test('O’Hare uses the same precipitation rule for the wet count and overlap', () => {
  const daily = readFileSync(new URL('../data/ohare-2002.csv', import.meta.url));
  assert.equal(createHash('sha256').update(daily).digest('hex'), '8637d8ef85b3347093c63799a112887a2f67e96ba4762cd31bd07f0ba46b2d4d');
  const markup = experiments();
  assert.ok(markup.includes('https://www.ncei.noaa.gov/pub/data/ghcn/daily/all/USW00094846.dly'));
  assert.ok(markup.includes('https://www.ncei.noaa.gov/pub/data/ghcn/daily/readme.txt'));
  const rows = JSON.parse(markup.match(/<script type="application\/json">(\[\[.*?\]\])<\/script>/)[1]);
  assert.equal(rows.length,249);
  assert.ok(rows.every(([,low]) => low >= 0));
  assert.deepEqual(countDays(1), {total:249,hot:108,wet:60,both:20});
  assert.deepEqual(countDays(2), {total:249,hot:108,wet:48,both:13});
  for (const mm of [1,2]) {
    const {hot,wet,both} = countDays(mm);
    const union = rows.filter(([, ,high,rain]) => high >= 250 || rain >= mm * 10);
    assert.equal(hot + wet - both,union.length);
    assert.equal(union.length, mm === 1 ? 148 : 143);
  }
  assert.match(markup, /88 \+ 60 = 148/);
});

test('missed alerts preserve paired repairs and the direction of the census comparison', () => {
  const html = experiments();
  const hits = [...html.matchAll(/data-case="([^"]+)" data-hits="([^"]*)"/g)].map(([, id, group]) => [id, group]);
  assert.equal(hits.length, 34);
  assert.equal(new Set(hits.map(([id]) => id)).size, 34);
  assert.equal(hits.filter(([, group]) => !group).length, 30);
  assert.equal(hits.filter(([, group]) => group === 'ordinary sheet linked').length, 3);
  assert.deepEqual(hits.filter(([, group]) => group === 'ordinary'), [['B2-01A','ordinary']]);
  for (const text of ['AI reviewers','Simulated errors','519,716','510,550','142,907','+367,643','www150.statcan.gc.ca','neither its accuracy']) {
    assert.ok(html.includes(text), text);
  }
});

test('forecast timing compares one immediate result against a hypothetical cutoff', () => {
  const markup = experiments().split('<article id="exp-timing"')[1].split('</article>')[0];
  for (const fact of [
    '2 November 2019', '31 December 2020', '22 January 2021', 'immediately after',
    '+0.02 m/s', '−0.04 to +0.08', 'does not prove the methods are equivalent',
    'hypothetical forecast', 'NTR6272', 'NL6133', '/33482007/', '19008797v1.full.pdf#page=11',
  ]) assert.ok(markup.includes(fact), fact);
  assert.equal(markup.match(/<a href=/g).length, 5);
  assert.equal(markup.match(/class="ft-effect"/g).length, 1);
});

test('the headcount separates randomized, starting and assessed populations', () => {
  const markup = experiments().split('<article id="exp-timing"')[1].split('</article>')[0];
  for (const fact of ['39 and 41', '38 and 41', '81 randomized', '79 who started', '72 assessed', '34 and 38']) {
    assert.ok(markup.includes(fact), fact);
  }
  assert.equal(markup.match(/<i><\/i>/g).length, 81);
  assert.deepEqual([...markup.matchAll(/data-count="(\w+)"/g)].map(m => m[1]), ['abstract', 'table', 'flow']);
});
