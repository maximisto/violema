import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { FIELD, FE4S4_ROUTE, FE4S4_RECORD_ROUTE, recordURL } from '../lib/routes.mjs';

const read = route => readFile(new URL('../dist'+route+'index.html',import.meta.url),'utf8');

test('interactive links land on their record widgets before JavaScript',async()=>{
  const home=await read('/');
  assert.match(home, /id="primary-navigation"[^>]*>.*?href="\/#interactives">Explore cases<\/a>/);
  const section=home.match(/<section [^>]*id="interactives"[\s\S]*?<\/section>/)[0];
  const targets=[...section.matchAll(/href="(\/library\/[^"]+\/)#([^"]+)"/g)];
  assert.equal(targets.length,5);
  for (const [,path,id] of targets) {
    const html=await read(path);
    assert.equal(html.split(`id="${id}"`).length,2,path+'#'+id);
  }
});

test('all three quantum routes distinguish simulated timing from the benchmark',async()=>{
  for (const path of [FIELD.route, FE4S4_ROUTE, FE4S4_RECORD_ROUTE]) {
    const html=await read(path);
    assert.ok(html.includes('href="/library/fe4s4-protocol/#race"'));
    assert.match(html,/simulated (times|clocks)/i);
    assert.match(html,/Draft protocol, not yet registered/);
  }
  const benchmark=await read(FE4S4_ROUTE);
  assert.ok(benchmark.includes('id="race" aria-labelledby="race-title"'));
});

test('the three outcome views cite Table 2 and preserve the prespecified primary result',async()=>{
  const html=await read(recordURL('c-rct-escitalopram'));
  const issues=html.split('data-issue>').slice(1);
  assert.equal(issues.length,3);
  assert.match(issues[0],/Primary outcome[\s\S]*−2.0 points[\s\S]*−5.0 to \+0.9[\s\S]*P = 0.17/);
  assert.match(issues[1],/Secondary outcome[\s\S]*\+22 percentage points[\s\S]*−3 to \+48/);
  assert.match(issues[2],/Secondary outcome[\s\S]*\+28.1 percentage points[\s\S]*\+2.3 to \+53.8/);
  for (const issue of issues.slice(1)) {
    assert.match(issue,/no adjustment for (testing )?multiple/);
    assert.match(issue,/Compare with the primary outcome/);
  }
  assert.ok(html.includes('10.1056/NEJMoa2032994#t2'));
});

test('direct shortcuts precede the film and the Lab leads to the case chooser',async()=>{
  const home=await read('/');
  const shortcuts=home.split('id="start"')[1].split('<details>')[0];
  assert.match(shortcuts,/href="\/library\/fe4s4-protocol\/#race"/);
  assert.match(shortcuts,/href="\/library\/c-rct-escitalopram\/#press"/);
  assert.ok(home.indexOf('id="start"') < home.indexOf('id="meet"'));
  assert.match(home,/class="obs-bottom"[\s\S]*?href="#interactives">Try another case/);
});

test('the outcome graphic counts the published groups and links to the original paper record',async()=>{
  const html=await read(recordURL('c-rct-escitalopram'));
  const panels=html.split('data-issue>').slice(1);
  assert.doesNotMatch(html,/etching.svg|Mock edition|Change the headline/);
  assert.match(html,/psychdoc.ai\/evidence\/psilocybin-rewiring#source-carhart-harris-2021/);
  assert.match(panels[0],/width:80%[\s\S]*width:60%/);
  for(const [i,a,b] of [[1,21,14],[2,17,8]]) {
    const arms=panels[i].split('class="trial-stars">').slice(1).map(s=>s.split('</div>')[0]);
    assert.deepEqual(arms.map(s=>s.split('<i ').length-1),[30,29]);
    assert.deepEqual(arms.map(s=>s.split('class="lit"').length-1),[a,b]);
  }
});
