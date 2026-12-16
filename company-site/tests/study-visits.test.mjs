import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { visits } from '../lib/study-visits.mjs';
import { forecasts } from '../lib/questions.mjs';
import { recordURL } from '../lib/routes.mjs';

test('PsiConnect compares the two scan sessions with all eight survey time points',()=>{
  assert.deepEqual(visits.map(v=>v.id),['baseline','dose','day','week','month','three','six','year']);
  assert.deepEqual(visits.filter(v=>v.scan).map(v=>v.id),['baseline','dose']);
  assert.ok(visits.every(v=>v.answer&&v.evidence));
  assert.match(visits.at(-1).evidence,/FFMQ, LAPR, NR, PPQ and SCS/);
});

test('only PsiConnect adds the visit explorer, keeping source, forecast and lab paths',async()=>{
  for(const {claim} of forecasts){
    const html=await readFile(new URL('../dist'+recordURL(claim)+'index.html',import.meta.url),'utf8');
    const enabled=claim==='c-psiconnect';
    for(const marker of ['study-visits.mjs','study-visits.css','id="questions"']){
      assert.equal(html.includes(marker),enabled,claim);
    }
    if(!enabled)continue;
    assert.equal((html.match(/data-present="false"/g)||[]).length,6);
    for(const href of ['#questions','#history','/?claim=c-psiconnect#example','https://pmc.ncbi.nlm.nih.gov/articles/PMC13658821/#Tab2','https://pmc.ncbi.nlm.nih.gov/articles/PMC13658821/#Sec4']){
      assert.ok(html.includes(`href="${href}"`),href);
    }
  }
});
