import test from 'node:test';
import assert from 'node:assert/strict';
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

test('static markup includes the two source trails, observed count and overlap bounds', () => {
  const markup = experiments();
  for (const value of ['ftp.nhc.noaa.gov','www.nhc.noaa.gov/verification','cls.ucl.ac.uk','3,910','5,320','4,319','1,439','7,168','5,758']) {
    assert.ok(markup.includes(value),value);
  }
  assert.equal(markup.match(/<th scope="row">/g).length,29);
});
