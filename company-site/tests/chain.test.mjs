import { test } from 'node:test';
import assert from 'node:assert/strict';
import { base, interpret } from '../lib/chain.mjs';

test('a later visit or second publication never adds a trial in any scenario', () => {
  for (let mask=0; mask<16; mask++) {
    const [primary,outcomes,visit,independent]=[1,2,4,8].map(bit=>!!(mask&bit));
    for (const result of ['pending','conflicts','agrees']) {
      const r=interpret({primary,outcomes,visit,independent,result});
      assert.equal(r.groups,Number(primary||outcomes)+Number(independent));
      assert.equal(r.hypothetical,independent || (visit && (primary || outcomes)));
      assert.equal(r.judgment.includes('align'),primary && independent && result==='agrees');
      assert.equal(r.judgment.includes('conflict'),primary && independent && result==='conflicts');
      assert.ok(r.action && r.next && r.limit && r.basis);
    }
  }
});

test('a missing primary paper blocks comparison and a missing trial blocks replication', () => {
  const sim={...base,independent:true,result:'agrees',primary:false};
  assert.equal(interpret(sim).judgment,'Primary report missing');
  assert.equal(interpret({...sim,outcomes:false}).judgment,'Nothing to compare');
  assert.equal(interpret({...base,primary:false,outcomes:false}).groups,0);
});

test('follow-up, pending outcomes, agreement and conflict each change the decision', () => {
  const simulated={...base,independent:true};
  const cases=[base,{...base,visit:true},simulated,{...simulated,result:'agrees'},{...simulated,result:'conflicts'}];
  assert.equal(new Set(cases.map(c=>interpret(c).action)).size,cases.length);
});
