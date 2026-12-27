import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { forecasts } from '../lib/questions.mjs';
import { PAGES, recordURL } from '../lib/routes.mjs';
import { plates } from '../lib/plates.mjs';
import { evidenceMap } from '../lib/pages.mjs';
import { escapeHTML } from '../lib/render.mjs';
import { clinicalQuestions } from '../lib/psychdoc.mjs';

const page=async route=>{
  const item=PAGES.find(p=>p.route===route);
  assert.equal(item.indexable,true);
  return readFile(new URL('../dist/'+item.file,import.meta.url),'utf8');
};

test('every collection links annotated art to its own scientific record',async()=>{
  const html=await page('/art/');
  for(const [field,plate] of Object.entries(plates)){
    assert.ok(html.includes('id="'+field+'"'));
    assert.ok(html.includes(recordURL(plate.claim)));
    const record=await page(recordURL(plate.claim));
    assert.ok(record.includes('/art/#'+field));
    for(const point of plate.points)assert.ok(html.includes(point[5]));
  }
});

test('every record links the correct lab and journal and shows review status',async()=>{
  assert.equal(PAGES.filter(p=>p.route.startsWith('/library/')&&p.route!=='/library/').length,forecasts.length);
  for(const {claim,id} of forecasts){
    const html=await page(recordURL(claim));
    assert.doesNotMatch(html,/undefined|\[object Object\]|Oryx|git ref/);
    assert.ok(html.includes('data-record="'+id+'"'));
    assert.ok(html.includes('/?claim='+claim+'#example'));
    assert.ok(html.includes('/?entry='+id+'#atlas'));
    assert.match(html,/Competing interpretations/);
    assert.match(html,/Awaiting independent review/);
    const milestones=[...html.matchAll(/data-milestone="([^"]+)"/g)].map(match=>match[1]);
    assert.ok(milestones.length>=2,claim);
    assert.equal(milestones.length,new Set(milestones).size,claim);
    assert.equal(milestones.length,html.match(/data-use-event/g).length);
    const events=evidenceMap.events.filter(ev=>ev.subject.kind==='claim'&&ev.subject.id===claim);
    assert.equal((html.match(/Reconstructed archive/g)||[]).length,events.length,claim);
  }
});

test('only the three clinical claims offer the matching question on PsychDoc',async()=>{
  assert.deepEqual(Object.keys(clinicalQuestions).sort(),['c-clinical-follow-up','c-rct-escitalopram','c-trd-single-dose']);
  for(const {claim} of forecasts){
    const html=await page(recordURL(claim));
    const url=clinicalQuestions[claim];
    assert.equal(html.includes('psychdoc.ai/questions/'),!!url,claim);
    if(url)assert.ok(html.includes('href="'+escapeHTML(url)+'"'),claim);
  }
});

test('the case records keep policy, shared cohorts and protocol amendments distinct',async()=>{
  const music=await page(recordURL('music-transfer'));
  assert.deepEqual([...music.matchAll(/<time>(\d+)<\/time>/g)].map(m=>m[1]),['1993','1995','1998','1999','2010']);
  assert.match(await page(recordURL('c-trd-single-dose')),/same randomized trial/);
  assert.match(await page(recordURL('fe4s4-protocol')),/Amendment 1.*Amendment 2/s);
});

test('the HTML directory reaches every article with a matching canonical address and source links', async()=>{
  const directory=await page('/library/');
  const items=JSON.parse(directory.match(/<script type="application\/ld\+json">([^<]*"CollectionPage"[^<]*)<\/script>/)[1]).mainEntity.itemListElement;
  assert.equal(items.length,forecasts.length);
  const titles=new Set();
  for(const q of forecasts){
    const route=recordURL(q.claim);
    assert.ok(directory.includes('href="'+route+'"'));
    const html=await page(route);
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*"@graph"[^<]*)<\/script>/)[1])['@graph'];
    const [article,breadcrumb]=graph;
    assert.equal(article.mainEntityOfPage,'https://violema.com'+route);
    assert.equal(article.headline,items.find(i=>i.url===article.mainEntityOfPage).name);
    assert.equal(article['@type'],'Article');
    assert.equal(article.author['@id'],'https://violema.com/#organization');
    const trail=html.split('id="sources"')[1].split('</section>')[0];
    assert.ok(article.citation.length>0);
    for(const ref of article.citation){
      assert.ok(ref.url.startsWith('https://'));
      assert.ok(trail.includes(escapeHTML(ref.name).replaceAll('—','&mdash;')),ref.name);
      for(const id of ref.identifier||[])assert.ok(trail.includes(id.propertyID+' '+escapeHTML(id.value)));
      if(ref.sameAs)assert.ok(trail.includes('href="'+ref.sameAs+'"'));
    }
    assert.equal(breadcrumb.itemListElement.at(-1).item,article.mainEntityOfPage);
    assert.match(html,/property="og:image:type" content="image\/webp"/);
    titles.add(article.headline);
  }
  assert.equal(titles.size,forecasts.length);
});

const preprintByline=['Leonardo Novelli','Devon Stoliker','Tamrin Barta','Matthew D. Greaves',
  'Sidhant Chopra','James Jackson','Jessica Kwee','Martin L. Williams','Adeel Razi'];

test('cited papers keep their own bylines, year and DOI separate from Violema',async()=>{
  for(const claim of evidenceMap.claims){
    const html=await page(recordURL(claim.id));
    const trail=html.split('id="sources"')[1].split('</section>')[0];
    const [article]=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*"@graph"[^<]*)<\/script>/)[1])['@graph'];
    for(const id of claim.sourceIds){
      const paper=evidenceMap.papers.find(p=>p.id===id);
      const ref=article.citation.find(c=>c.url===paper.href);
      assert.equal(ref['@type'],'ScholarlyArticle');
      assert.equal(ref.name,paper.title);
      assert.equal(ref.datePublished,String(paper.year));
      assert.equal(ref.identifier.find(i=>i.propertyID==='DOI').value,paper.doi);
      const names=id==='psiconnect-2025'?preprintByline:paper.authors;
      assert.deepEqual(ref.author.map(a=>a.name),names.filter(name=>name!=='…'));
      assert.ok(trail.includes(escapeHTML(names.join(' · '))));
      assert.ok(trail.includes(escapeHTML(paper.label+' · '+paper.venue)));
      if(paper.venue.includes('(preprint)'))assert.equal(ref.creativeWorkStatus,'Preprint');
    }
  }
});

test('the two-report source trail exposes both papers and the trial registration without opening the timeline', async()=>{
  const html=await page(recordURL('c-trd-single-dose'));
  const trail=html.split('id="sources"')[1].split('</section>')[0];
  for(const url of ['https://doi.org/10.1056/nejmoa2206443','https://pubmed.ncbi.nlm.nih.gov/36322843/','https://doi.org/10.1016/j.jad.2023.01.108','https://pubmed.ncbi.nlm.nih.gov/36740140/','https://clinicaltrials.gov/study/NCT03775200']){
    assert.ok(trail.includes('href="'+url+'"'),url);
  }
  const [article]=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*"@graph"[^<]*)<\/script>/)[1])['@graph'];
  assert.deepEqual(article.citation.map(c=>c['@type']),['ScholarlyArticle','ScholarlyArticle','WebPage']);
  assert.deepEqual(article.citation.slice(0,2).map(c=>c.identifier.find(id=>id.propertyID==='PMID').value),['36322843','36740140']);
  assert.match(trail,/Patient-reported outcomes from the same trial/);
});

test('SYPRES credits distinguish the versioned dataset from its companion review',async()=>{
  const review='https://doi.org/10.1038/s44220-026-00630-8';
  for(const id of ['primary','subgroup','prediction']){
    const html=await page(recordURL('psychdoc-'+id));
    const trail=html.split('id="sources"')[1].split('</section>')[0];
    const [article]=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*"@graph"[^<]*)<\/script>/)[1])['@graph'];
    const dataset=article.citation.find(c=>c.url==='https://doi.org/10.5281/zenodo.17657950');
    assert.equal(dataset['@type'],'Dataset');
    assert.equal(dataset.datePublished,'2025');
    assert.deepEqual(dataset.author.map(a=>a.name),['Singleton, P.','Harrer, M.','Sevchik, B.']);
    assert.ok(trail.includes('href="https://sypres.io/"'));
    assert.equal(trail.split('href="'+review+'"').length,2);
    assert.ok(trail.includes('Trial inputs have not all been checked against reports.'));
    const paper=article.citation.find(c=>c.url===review);
    if(id==='primary'){
      assert.equal(paper['@type'],'ScholarlyArticle');
      assert.equal(paper.datePublished,'2026');
      assert.equal(paper.author.length,12);
      assert.equal(paper.author[0].name,'Singleton, S. P.');
      assert.equal(paper.author.at(-1).name,'Satterthwaite, T. D.');
      assert.ok(trail.includes('Singleton et al. 2026 · Nature Mental Health'));
      assert.ok(trail.includes('Supplement were not re-audited'));
    }else{
      assert.equal(paper,undefined);
      assert.ok(trail.includes('Companion review by Singleton et al. (2026)'));
    }
    for(const ref of article.citation.filter(c=>c.author))assert.ok(trail.includes(escapeHTML(ref.author.map(a=>a.name).join(' · '))));
  }
});

test('PsiConnect separates the two publications, the dated note and the future test',async()=>{
  const html=await page(recordURL('c-psiconnect'));
  const [article]=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]*"@graph"[^<]*)<\/script>/)[1])['@graph'];
  const [preprint,journal]=article.citation;
  assert.equal(article.citation.length,2);
  assert.equal(preprint.creativeWorkStatus,'Preprint');
  assert.equal(journal.url,'https://doi.org/10.1038/s41597-026-07312-1');
  assert.equal(journal.sameAs,'https://pubmed.ncbi.nlm.nih.gov/42168232/');
  assert.equal(journal.datePublished,'2026-05-21');
  const byline=[...preprintByline.slice(0,7),'James C. Pang',...preprintByline.slice(7)];
  assert.deepEqual(journal.author.map(a=>a.name),byline);
  assert.ok(html.includes(byline.join(' · ')));
  assert.equal(article.dateModified,'2026-12-16');
  assert.match(html,/The one-year follow-up used questionnaires\./);
  assert.ok(html.includes('https://www.nature.com/articles/s41597-026-07312-1/tables/2'));
  assert.ok(html.includes('data-record="forecast-psiconnect"'));
  assert.equal((html.match(/<span data-nosnippet>A peer-reviewed PsiConnect paper reports/g)||[]).length,2);
  const claim=evidenceMap.claims.find(c=>c.id==='c-psiconnect');
  assert.deepEqual(claim.sourceIds,['psiconnect-2025']);
  assert.ok(html.includes(escapeHTML(claim.text)));
  const related=recordURL('c-reviews-follow-up');
  assert.ok(html.includes('href="'+related+'"'));
  assert.ok((await page(related)).includes('href="'+recordURL('c-psiconnect')+'"'));
});

test('COMP001 keeps each outcome, time window and source together without scripts',async()=>{
  const html=await page(recordURL('c-trd-single-dose'));
  const block=html.split('id="which-26"')[1].split('</section>')[0];
  assert.match(html,/href="#which-26"[\s\S]*id="timeline"[\s\S]*id="which-26"[\s\S]*What the record says/);
  for(const [id,high,low,locator,estimate] of [
    ['visit',26,13,'nejmoa2206443_appendix.pdf','1.0–5.0 · P = 0.052'],
    ['sustained',16,8,'NEJMoa2206443#page=7','0.9–5.4'],
    ['later',26,16,'NEJMoa2206443#page=5','Descriptive counts'],
    ['total',30,30,'20230121.pdf#page=37','Descriptive counts']
  ]){
    const row=block.split('data-case="'+id+'"')[1].split('</tr>')[0];
    assert.ok(block.includes('id="which-26-'+id+'" data-case="'+id+'"'));
    assert.ok(row.includes('data-doi="'+(id==='total'?'10.1016/j.jad.2023.01.108':'10.1056/NEJMoa2206443')+'"'));
    assert.ok(row.includes('<td>'+high+'/79</td><td>'+low+'/79</td>'));
    assert.ok(row.includes(locator) && row.includes(estimate));
  }
  assert.match(block,/SYPRES comparator differs/);
  assert.match(block,/data-cite aria-haspopup="dialog"/);
  assert.match(block,/data-copy="citation"[\s\S]*data-copy="view"/);
  assert.match(block,/SAP_001.pdf#page=73[\s\S]*SAP_001.pdf#page=75/);
  assert.doesNotMatch(await page('/'),/which-26/);
});

test('COMP001 ships both scales and the control to compare the two 26s',async()=>{
  const html=await page(recordURL('c-trd-single-dose'));
  assert.equal(html.match(/class="count-track" aria-hidden="true"/g)?.length,2);
  assert.match(html,/data-swap>[\s\S]*Show the other 26/);
  for(const name of ['rest','light']){
    const path='assets/which-26/'+name+'.webp';
    const rendered=await readFile(new URL('../dist/company-'+path,import.meta.url));
    assert.deepEqual(rendered,await readFile(new URL('../'+path,import.meta.url)));
  }
});
