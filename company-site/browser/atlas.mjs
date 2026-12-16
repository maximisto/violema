import { escapeHTML as e, sourceURL } from './render.mjs';
import { revisions } from './evidence-map-render.mjs';

import {claims,papers as archivedPapers,relations,industries,fieldFor} from './collections.mjs';
import { forecasts, byClaim, criterion, trialId as defaultId, storageKey, historyFor, saveRow } from './questions.mjs';

const root=document.querySelector('#atlas');
const subject=root.querySelector('[data-subject]');
let industry='all',savedOnly=false;
const savedFilter=root.querySelector('.saved-filter');
const labLink=id=>`<a class="lab-link" href="/library/${id}/">Open record ↗</a> <a class="lab-link" data-lab="${id}" href="?claim=${id}#example">Explore in the lab ↑</a>`;
// Keep editorial publications in the reader only, outside the lab's source count.
const notes=JSON.parse(root.querySelector('[data-study-notes]')?.textContent||'{}');
const papers=[...archivedPapers];
for(const [id,note] of Object.entries(notes)){
  const i=papers.findIndex(p=>p.id===note.original);
  if(i<0)continue;
  papers[i]={...papers[i],authors:note.preprintAuthors};
  papers.push({...note.paper,claimIds:[id]});
}
const shelves = { claims, papers, forecasts };
const entries = new Map(Object.values(shelves).flat().map(item=>[item.id,item]));
const title = item => item.sourceIds ? byClaim.get(item.id)?.title || 'Claim '+item.number : item.label || item.title;
const index = root.querySelector('[data-index]');
const search = root.querySelector('input');
const reader = root.querySelector('article');
let shelf, selected;
const url = id => '?entry='+encodeURIComponent(id)+'#atlas';
const link = (id, label) => `<a href="${url(id)}" data-entry="${e(id)}">${e(label || title(entries.get(id)))}</a>`;
const source = (item,label) => `<a href="${item.path||sourceURL(item.href)}">${e(label)} ↗</a>`;
const block = (key,text) => text ? `<h4>${key}</h4><p>${e(text)}</p>` : '';
function article(item) {
  if (item.claim) return journal(item);
  if (item.label) return `<p class="label">${e(item.label)} · ${e(item.venue||"Source record")}</p>
    <h3>${e(item.title)}</h3><p>${e(item.note||item.authors?.join(', ')||'')}</p>
    ${source(item,item.authors?'Read the paper':'Open source')}
    ${item.claimIds.filter(id=>notes[id]).map(id=>` · <a href="/library/${e(id)}/#sources">Compare papers ↗</a>`).join('')}
    <h4>Linked records</h4>
    ${item.claimIds.map(id=>link(id)).join('<br>') || '<p>No linked claim in this archive.</p>'}`;
  const descriptors=[...(item.populations||[]),...(item.methods||[]).map(m=>m.label)];
  const related = relations.filter(r=>[r.from,r.to].includes(item.id));
  const question = byClaim.get(item.id);
  const change = revisions[item.id];
  return `<p class="label">${e(industries.get(item.field))} &nbsp; / &nbsp; ${e(item.topic)}</p>
    <p class="atlas-status">${item.number?'Claim '+item.number+' · ':''}${e(item.posedAsQuestion?'Question for review':item.tier.replaceAll('-',' '))}</p>
    <h3>${e(title(item))}</h3>
    <div class="claim-actions">${labLink(item.id)} ${link(question.id,'My forecast →')}</div>
    ${descriptors.length?`<p class="record-metadata">${e(descriptors.join('  ·  '))}</p>`:''}
    ${change?`<div class="amendment"><b>Revised December 4, 2026</b> · ${e(change)}<br>${source(item,'Check current wording')}</div>`:''}
    ${notes[item.id]?`<div class="amendment"><b>${e(notes[item.id].question)}</b><p>${e(notes[item.id].answer)}</p>
      <a href="/library/${e(item.id)}/#sources">Compare the papers ↗</a></div>`:''}
    ${block(e(item.scope||'October 2026 archive'),item.text)}
    ${block(item.number?'Basis':'Limits',item.basis)}${block('What would change this?',item.wouldChangeIf)}
    <h4>Sources</h4>${item.sourceIds.map(id=>link(id)).join(' · ')||'No direct citation'}
    ${!change?' &nbsp; '+source(item,item.path?'Full record':'Current record'):''}
    ${related.length?'<h4>Connected claims</h4>':''}
    ${!related.length&&item.sourceIds.some(id=>entries.get(id).claimIds.length>1)?'<h4>Shares a source with</h4>'+[...new Set(item.sourceIds.flatMap(id=>entries.get(id).claimIds))].filter(id=>id!==item.id).map(id=>link(id)).join('<br>'):''}
    ${related.map(r=>`<details><summary>${e(r.label)} · ${e(title(entries.get(r.from===item.id?r.to:r.from)))}</summary><p>${e(r.statement)}</p>${link(r.from===item.id?r.to:r.from,'Read connected claim →')}</details>`).join('')}`;
}
function journal(item) {
  const rows=historyFor(item.id);
  const latest=rows.at(-1);
  return `<p class="label">${e(industries.get(fieldFor(item)))} · Personal forecast · By 31 Dec 2028</p>
    <h3>${e(item.question)}</h3>
    <div class="claim-actions">${labLink(item.claim)}</div><p>${e(criterion(item))}</p>
    ${link(item.claim,'Read the evidence first →')}
    <div class="probability">
      <label for="prob">Your probability of yes</label><output for="prob">${latest?latest.p+'%':'—'}</output>
      <input type="range" min="0" max="100" step="1" id="prob" value="${latest?.p??50}">
      <button data-save disabled>${latest?'Save revision':'Save forecast'}</button>
      <span>Only in this browser · Your estimate</span>
    </div>
    <div role="status"></div>
    ${rows.length?`<h4>Forecast history</h4><ol>${rows.reverse().map(row=>`<li><b>${row.p}%</b> · ${e(new Date(row.date).toLocaleString())}<br><small>${typeof row.scenario==='string'?e(row.scenario):'Personal estimate'}</small></li>`).join('')}</ol><button data-delete>Clear this history</button>`:''}`;
}
function select(id, focus=false) {
  const item=entries.get(id);
  selected=id;
  for (const a of index.querySelectorAll('a')) a.setAttribute('aria-current',String(a.dataset.entry===id));
  reader.innerHTML=item ? article(item) : savedOnly?'<p>No saved estimates match. Choose My forecasts again to see every question.</p>':'<p>No matches. Try a different term or select All industries.</p>';
  if(focus) {
    reader.focus({preventScroll:true});
    if(reader.getBoundingClientRect().top<90 || matchMedia('(max-width:760px)').matches)
      reader.scrollIntoView({block:'start'});
  }
}
function setField(id) {
  industry=industries.has(id)?id:'all';
  root.querySelectorAll('[data-field],[data-all]').forEach(b=>b.setAttribute('aria-pressed',industry===(b.dataset.field||'all')));
  const collection=claims.filter(c=>industry==='all'||c.field===industry);
  const topics=collection.map(c=>c.topic);
  const methods=collection.flatMap(c=>c.methods?.map(m=>m.label)||[]);
  savedOnly=false;
  subject.replaceChildren(new Option('All subjects',''));
  for(const topic of new Set(topics))subject.add(new Option(topic,topic));
  if(methods.length){
    const group=document.createElement('optgroup');
    group.label='Measurement';
    for(const method of new Set(methods))group.append(new Option(method,method));
    subject.append(group);
  }
  search.value='';
}
function list(id) {
  const words=search.value.toLowerCase().trim().split(/\s+/);
  const scoped=claims.filter(c=>(industry==='all'||c.field===industry)&&(!subject.value||c.topic===subject.value||c.methods?.some(m=>m.label===subject.value)));
  const ids=new Set(scoped.map(c=>c.id));
  const sources=new Set(scoped.flatMap(c=>c.sourceIds));
  for(const id of ids)if(notes[id])sources.add(notes[id].paper.id);
  const results={claims:scoped,papers:papers.filter(p=>sources.has(p.id)),forecasts:forecasts.filter(q=>ids.has(q.claim))};
  savedFilter.hidden=shelf!=='forecasts';
  const saved=shelf==='forecasts'?new Map(results.forecasts.map(q=>[q.id,historyFor(q.id).at(-1)]).filter(([,v])=>v)):new Map();
  savedFilter.querySelector('button').setAttribute('aria-pressed',String(savedOnly));
  savedFilter.querySelector('span').textContent=saved.size+' saved in this selection · Stored in this browser';
  const matches=item=>{
    if(item.claim && savedOnly && !saved.has(item.id))return false;
    const c=item.claim?entries.get(item.claim):item;
    const note=notes[c.id];
    const text=[note?.question,note?.answer,note?.paper.title,note?.paper.authors,note?.paper.doi,note?.paper.venue,note?.paper.year,
      industries.get(fieldFor(item)),c.topic,c.text,title(item),item.question,item.basis,item.title,item.authors,item.year,item.venue,item.doi,item.href,
      item.populations,item.tier,item.number,item.methods?.map(m=>m.label),revisions[item.id],
      c.sourceIds?.map(id=>{
        const p=entries.get(id);
        return [p?.label,p?.title,p?.authors,p?.year,p?.doi].join(' ');
      }).join(' '),c.number?'psilocybin':'',c.id==='music-transfer'?'mozart effect music intelligence babies':'',
      c.id==='fe4s4-protocol'?'fe4s4 iron sulfur quantum advantage':''].join(' ').toLowerCase();
    return words.every(term=>text.includes(term));
  };
  const found=results[shelf].filter(matches);
  for(const b of root.querySelectorAll('[data-shelf]')){
    const name=b.dataset.shelf;
    b.querySelector('small').textContent=name===shelf?found.length:results[name].filter(matches).length;
    b.setAttribute('aria-pressed',name===shelf);
  }
  search.placeholder=shelf==='forecasts'?'Search forecast questions':'Search by topic, author or year';
  index.innerHTML=found.map(item=>link(item.id,title(item)+(saved.has(item.id)?' · '+saved.get(item.id).p+'%':''))).join('');
  select(found.some(item=>item.id===id)?id:found[0]?.id);
  index.scrollTop=0;
  const current=index.querySelector('[aria-current=true]');
  if(current && current.offsetTop+current.offsetHeight>index.clientHeight) index.scrollTop=current.offsetTop-current.offsetHeight;
}
function openEntry(id,focus=false) {
  if(!entries.has(id)) id=defaultId;
  const item=entries.get(id);
  shelf=Object.keys(shelves).find(key=>shelves[key].includes(item));
  savedOnly=false;
  if(industry!=='all'&&fieldFor(item)!==industry)setField(fieldFor(item));
  subject.value='';
  search.value='';
  list(id);
  if(focus) select(id,true);
}
function route(){
  const params=new URLSearchParams(location.search);
  const id=params.get('entry');
  const field=params.get('industry');
  setField(field||fieldFor(entries.get(id)||{})||'all');
  if(field&&!id){shelf='claims';list();}
  else openEntry(id);
}
function updateField(field){
  setField(field);
  shelf='claims';
  list();
  history.pushState(null,'','?industry='+industry+'#atlas');
}
root.querySelector('.industries').hidden=false;
root.querySelector('[data-library]').hidden=false;
subject.addEventListener('change',()=>{search.value='';list();history.replaceState(null,'',selected?url(selected):'?industry='+industry+'#atlas');});
search.addEventListener('input',()=>{list();history.replaceState(null,'',selected?url(selected):'?industry='+industry+'#atlas');});
root.addEventListener('input',event=>{
  if(event.target.id!=='prob') return;
  reader.querySelector('output').textContent=event.target.value+'%';
  reader.querySelector('[data-save]').disabled=false;
});
root.addEventListener('click',event=>{
  const button=event.target.closest('button,a');
  if(!button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  const {entry, shelf:key}=button.dataset;
  if(button.matches('[data-field],[data-all]')) {updateField(button.dataset.field);return;}
  if(button.matches('[data-saved]')){savedOnly=!savedOnly;list(selected);return;}
  if(key){
    savedOnly=false;
    const current=entries.get(selected);
    const record=current?.claim||current?.claimIds?.[0]||selected;
    const match=key==='forecasts'?byClaim.get(record)?.id:key==='claims'?record:entries.get(record)?.sourceIds?.[0];
    shelf=key;
    list(match||selected);
    if(selected)history.pushState(null,'',url(selected));
    return;
  }
  if(entry) {
    event.preventDefault();
    const id=entry;
    if(location.search+location.hash!==url(id)) history.pushState(null,'',url(id));
    if(index.contains(button)) select(id,true);
    else openEntry(id,!!entry);
  } else if(button.matches('[data-save],[data-delete]')) {
    const saving=button.hasAttribute('data-save');
    if(!saving && button.textContent!=='Confirm clear') {button.textContent='Confirm clear';return;}
    try {
      if(saving) {
        saveRow(selected,Number(reader.querySelector('#prob').value));
      } else localStorage.removeItem(storageKey(selected));
      if(!saving)savedOnly=false;
      list(selected);
      reader.querySelector('[role=status]').textContent=saving?'Saved in this browser.':'History cleared.';
      reader.querySelector('input').focus({preventScroll:true});
    } catch {reader.querySelector('[role=status]').textContent='Browser storage unavailable. Changes were not saved.';}
  }
});
// Keep unsaved lab settings when reading the associated article or journal.
document.addEventListener('click',event=>{
  const anchor=event.target.closest('a[data-lab],a[data-journal]');
  if(!anchor||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  history.pushState(null,'',anchor.href);
  if(anchor.dataset.lab)window.dispatchEvent(new CustomEvent('labopen',{detail:anchor.dataset.lab}));
  else route();
  const section=document.querySelector(anchor.hash);
  section.querySelector('h2').setAttribute('tabindex','-1');
  section.querySelector('h2').focus({preventScroll:true});
  section.scrollIntoView();
});
window.addEventListener('popstate',route);
window.addEventListener('journalchange',event=>{
  if(shelf==='forecasts'&&event.detail!==selected)list(selected);
});
window.addEventListener('storage',event=>{
  if(shelf==='forecasts'&&event.key?.startsWith(storageKey(''))&&!reader.contains(document.activeElement))list(selected);
});
root.hidden=false;
route();
