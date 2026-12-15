import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { forecasts } from '../lib/questions.mjs';
import { PAGES, recordURL } from '../lib/routes.mjs';
import { plates } from '../lib/plates.mjs';
import { evidenceMap } from '../lib/pages.mjs';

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

test('the case records keep policy, shared cohorts and protocol amendments distinct',async()=>{
  const music=await page(recordURL('music-transfer'));
  assert.deepEqual([...music.matchAll(/<time>(\d+)<\/time>/g)].map(m=>m[1]),['1993','1996','1998','1999','2010']);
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
    assert.ok(article.citation.length>0 && article.citation.every(url=>url.startsWith('https://')));
    assert.equal(breadcrumb.itemListElement.at(-1).item,article.mainEntityOfPage);
    assert.match(html,/property="og:image:type" content="image\/webp"/);
    titles.add(article.headline);
  }
  assert.equal(titles.size,forecasts.length);
});

test('the two-report source trail exposes both papers and the trial registration without opening the timeline', async()=>{
  const html=await page(recordURL('c-trd-single-dose'));
  const trail=html.split('id="sources"')[1].split('</section>')[0];
  for(const url of ['https://doi.org/10.1056/nejmoa2206443','https://pubmed.ncbi.nlm.nih.gov/36740140/','https://clinicaltrials.gov/study/NCT03775200']){
    assert.ok(trail.includes('href="'+url+'"'),url);
  }
});
