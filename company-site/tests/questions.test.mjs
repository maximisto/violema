import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { byClaim, forecasts, criterion, project, readSelection } from '../lib/questions.mjs';

const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
const embedded=attr=>JSON.parse(html.split('data-'+attr+'>')[1].split('</script>')[0]);
const archive=embedded('map-data');
const catalog=embedded('collections');
const records=[...archive.claims,...catalog.records];
const references=[...archive.papers,...catalog.sources];

test('each record has one distinct lab question, a resolution rule and reciprocal citations',()=>{
  assert.equal(archive.claims.length,23);
  assert.equal(records.length,28);
  assert.equal(references.length,35);
  assert.equal(new Set([...records,...references,...forecasts].map(x=>x.id)).size,records.length+references.length+forecasts.length);
  assert.equal(byClaim.size,records.length);
  for(const c of records){
    const q=byClaim.get(c.id);
    assert.ok(q?.question.endsWith('?') && q.check);
    assert.match(criterion(q),/2028|2027–28/);
    assert.ok(c.sourceIds.length);
    for(const id of c.sourceIds){
      const src=references.find(s=>s.id===id);
      assert.ok(src.claimIds.includes(c.id));
      assert.match(src.href||src.path,/^(https?:\/\/|\/records\/)/);
    }
  }
  assert.equal(byClaim.get('c-healthy-sv2a').id,'forecasts');
  assert.equal(byClaim.get('c-healthy-absent').id,'forecast-month');
  assert.equal(byClaim.get('c-patients-integration').id,'forecast-integration');
});

test('PsiConnect asks about future reporting and keeps the original imaging threshold',()=>{
  const q=byClaim.get('c-psiconnect');
  assert.equal(q.id,'forecast-psiconnect');
  assert.match(q.question,/^Will a journal publish .*imaging.*PsiConnect/);
  assert.match(q.check,/scan dates/);
  assert.match(criterion(q),/one-year human imaging outcomes and the number retained/);
  assert.match(criterion(q),/first eligible publication in 2027–28/);
});

test('scenario updates multiply odds, never rounded probabilities or raw source counts',()=>{
  const start={prior:50,factor:2,record:0,direction:0};
  assert.deepEqual(project(start),{start:50,archive:50,high:67,low:33,end:50});
  assert.equal(project({...start,record:1,direction:1}).end,80);
  for(const prior of [1,17,33,50,75,99]){
    for(const factor of [1,1.5,2,3,5]){
      assert.equal(project({...start,prior,factor,record:1,direction:-1}).end,prior);
      assert.equal(project({...start,prior,factor,record:-1,direction:1}).end,prior);
    }
  }
  assert.throws(()=>project({...start,prior:-1}),RangeError);
});
test('general lab reports coverage, marks hypothetical signals and preserves the specific check',()=>{
  for(const claim of records){
    const q=byClaim.get(claim.id);
    for(let i=0;i<=claim.sourceIds.length;i++){
      for(const direction of [-1,0,1]){
        const r=readSelection(q,claim.sourceIds.slice(0,i).map(id=>references.find(s=>s.id===id)),claim.sourceIds.length,direction);
        assert.equal(r.groups,i);
        assert.equal(r.hypothetical,!!direction);
        assert.doesNotMatch(r.unit,/trial/);
        if(i===0)assert.equal(r.action,'Restore a source');
        if(i===claim.sourceIds.length && !direction)assert.equal(r.limit,q.check);
      }
    }
  }
});

test('which sources remain matters even when the source count is identical',()=>{
  function selected(ids){
    return readSelection(byClaim.get('music-transfer'),references.filter(p=>ids.includes(p.id)),6,0);
  }
  const policy=selected(['music-3','music-4']);
  const study=selected(['music-1','music-4']);
  assert.equal(study.groups,policy.groups);
  assert.match(policy.limit,/None tests learning/);
  assert.match(study.limit,/no new participants/);
});
