import test from 'node:test';
import assert from 'node:assert/strict';
import { prices, change, rows, sourceCheck, january } from '../lib/source-check.mjs';
import data from '../browser/comparisons.mjs';

test('The California example uses the same two copies as the explorer', () => {
  const [state, year] = data.records;
  assert.equal(january, 1213);
  assert.equal(state[0], 'C2');
  assert.equal(year[0], 'C2');
  for (const [i, r] of [state, year].entries()) {
    assert.deepEqual(r[4][0], ['2018 · Jan', '12.13', '12.13', '']);
    assert.equal(r[4][1][0], '2018 · Feb');
    assert.equal(r[4][1][1], (prices[i].cents / 100).toFixed(2));
    assert.equal(r[4][1][2], (prices[2].cents / 100).toFixed(2));
  }
  assert.deepEqual(prices.map(p => change(p.cents)), ['−$5.46', '+$0.52', '−$0.02']);
  assert.deepEqual([change(january), change(1212)], ['$0.00','−$0.01']);
  for (const code of ['ca','co']) assert.ok(sourceCheck().includes('n3010'+code+'3m.htm'));
});

test('All affected comparisons and outcomes reconcile using integer arithmetic', () => {
  assert.equal(data.records.length, 440);
  const counts = new Map(rows.map(r => [r.id, {same:0, changed:0}]));
  for (const [key, kind, work, original, inputs, op] of data.records) {
    assert.ok(data.series[key]);
    assert.ok(inputs.length === 2 || inputs.length === 4);
    assert.ok(inputs.some(row => row[3] && row[1] !== row[2]));
    for (const [,value,source,from] of inputs) {
      if (!from) assert.equal(value,source);
      for (const n of [value,source]) assert.match(n,/^-?\d+(?:\.\d{1,2})?$/);
    }
    const compare = i => {
      const signs = op === '−' ? [1,-1,-1,1] : op === '+' ? [1,1,-1,-1] : [1,-1];
      assert.equal(inputs.length,signs.length);
      const difference = inputs.reduce((acc, row, j) =>
        acc + Math.round(Number(row[i])*100) * signs[j], 0);
      return difference > 0 ? 'H' : difference < 0 ? 'L' : 'E';
    };
    assert.equal(compare(1), work);
    assert.equal(compare(2), original);
    counts.get(kind)[work === original ? 'same' : 'changed']++;
  }
  for (const {id, same, changed} of rows) assert.deepEqual(counts.get(id), {same,changed});
  assert.equal(rows.reduce((n,r) => n+r.same, 0),277);
  assert.equal(rows.reduce((n,r) => n+r.changed, 0),163);
});

test('All sixteen dataset and result filters contain comparisons with sources', () => {
  assert.equal(Object.keys(data.series).length, 8);
  for (const [key, {name,target,unit,links,publisher,edits,rows: table}] of Object.entries(data.series)) {
    assert.ok(name && target && unit && publisher);
    assert.equal(table.length, 10);
    assert.equal(edits.length, 6);
    assert.equal(new Set(edits.map(edit => edit[0])).size, 6);
    assert.ok(Object.keys(links).length >= 2);
    for (const url of Object.values(links)) assert.equal(new URL(url).protocol, 'https:');
    for (const same of [true,false]) {
      assert.ok(data.records.some(([k,,a,b]) => k === key && (a === b) === same));
    }
  }
});

test('The source navigator never triggers the film or case controls', () => {
  assert.doesNotMatch(sourceCheck(), /data-(?:seek|next|prev|position|unit|subject)\b/);
  assert.match(sourceCheck(), /data-sc-seek/);
});

test('Order changes include ties and matched copies share the same affected tests', () => {
  const changes = data.records.filter(([, , a, b]) => a !== b);
  assert.equal(changes.filter(([, , a]) => a === 'E').length, 1);
  assert.equal(changes.filter(([, , , b]) => b === 'E').length, 2);
  assert.equal(changes.filter(([, , a, b]) => a !== 'E' && b !== 'E').length, 160);
  assert.deepEqual(rows.map(({same,changed}) => [same,changed]), [[156,64],[121,99]]);
  for (let i = 0; i < data.records.length; i += 2) {
    const pair = data.records.slice(i, i+2);
    assert.deepEqual(pair.map(row => row[1]), ['source','row']);
    const identity = ([key, , , answer, inputs, op]) =>
      [key, answer, inputs.map(([name, , ref, from]) => [name, ref, !!from]), op];
    assert.deepEqual(identity(pair[0]), identity(pair[1]));
  }
  assert.match(sourceCheck(), /160 reversed the order, two broke a tie and one created a tie/);
  assert.match(sourceCheck(), /220 questions tested twice/);
  assert.doesNotMatch(sourceCheck(), /163.{0,10}flipped/i);
});
