import { plates } from './plates.mjs';
import { escapeHTML as e } from './render.mjs';
import { ZERO_BABIES } from '../data/films.mjs';
import { FE4S4_ROUTE, FE4S4_RECORD_ROUTE, ZERO_BABIES_ROUTE } from './routes.mjs';
import { studyNotes } from './study-notes.mjs';
import { byClaim } from './questions.mjs';

const fields = [
  ['health','Healthcare','Clinical research'],
  ['life','Life sciences','Neuroscience'],
  ['computing','Computing','Quantum chemistry'],
  ['education','Education & policy','Learning & cognition']
];

// An industry is a way into the collection. Source packets keep their own
// dates and review status. None of these entries change the pinned archive.
export function catalog(map,corpora) {
  const records=[],sources=[];
  for(const c of corpora){
    const field='health';
    for(const item of c.claims)records.push({
      id:item.id,field,topic:'Evidence synthesis',
      text:item.text,basis:item.caveat,tier:c.reviewStatus,sourceIds:item.sourceIds,
      scope:c.sourceVersion,path:'/demo/'
    });
    for(const s of c.sources)sources.push({
      id:s.id,href:s.url,label:
        ({'sypres-paper':'SYPRES review','sypres-data':'Trial data','sypres-code':'Analysis code','psychdoc-stage-b':'Saved analysis'})[s.id],
      title:s.title,year:s.year,venue:s.kind,note:s.locator
    });
  }
  records.push({id:'fe4s4-protocol',field:'computing',topic:'Quantum chemistry',tier:'Draft protocol',scope:'Fe₄S₄ · Registration pending',
    text:'Can a quantum computer beat the best classical methods on the same iron–sulfur problem within a fixed budget?',
    basis:'This is a proposed test. No domain expert has reviewed the protocol and no team has agreed to participate.',
    sourceIds:['fe4s4-draft'],path:FE4S4_ROUTE});
  sources.push({id:'fe4s4-draft',path:FE4S4_RECORD_ROUTE,label:'Draft protocol',title:'Fe₄S₄ benchmark · Full record',venue:'Violema',note:'Timestamped draft. Registration and independent review remain open.'});
  const labels=['Original study','Radio report','Georgia proposal','Florida bill','Chabris review','Meta-analysis'];
  const filmSources=ZERO_BABIES.sources.map(s=>({id:'music-'+s.n,title:s.citation,href:s.href,note:s.read,label:labels[s.n-1],venue:'Zero Babies'}));
  sources.push(...filmSources);
  records.push({id:'music-transfer',field:'education',topic:'Learning & cognition',tier:'Film case study',scope:'Zero Babies · Historical record',
    text:'The original experiment tested 36 college students on spatial tasks. It included no babies and no delayed retest.',
    basis:'The Georgia proposal and Florida legislation document a policy response. They provide no additional evidence of a learning effect.',
    sourceIds:filmSources.map(s=>s.id),path:ZERO_BABIES_ROUTE+'#record'});
  for(const paper of sources)paper.claimIds=records.filter(c=>c.sourceIds.includes(paper.id)).map(c=>c.id);
  const topics=Object.fromEntries(map.claims.map(c=>[c.id,({animal:'Animal research',healthy:'Healthy volunteers',patients:'Patient studies'})[c.studyTypes[0]]||'Research methods']));
  for(const c of [...map.claims,...records])if(!byClaim.has(c.id))throw Error('Missing lab question for '+c.id);
  return {records,sources,topics,fields};
}

function plate(id) {
  return `<img src="/company-assets/plates/${id}-small.webp" width="480" height="320" loading="lazy" alt="${e(plates[id].alt)}" aria-hidden="true">`;
}

export function atlas(map,corpora) {
  const data=catalog(map,corpora);
  const json=JSON.stringify(data).replaceAll('<','\\u003c');
  return `<section class="atlas" id="atlas" aria-labelledby="atlas-title">
    <div class="atlas-cover"><div class="wrap">
      <div class="atlas-head"><div><p class="label">Violema &nbsp; / &nbsp; Research collections</p>
      <h2 id="atlas-title">Evidence library</h2></div>
      <p>Browse by industry, subject or method. Each record links the question to its sources, limits and a forecast you can test.<br><a class="art-link" href="/library/">All records ↗</a> &nbsp; <a class="art-link" href="/art/">Explore the artwork ↗</a></p></div>
      <div class="industries" role="group" aria-label="Industry" hidden>${fields.map(([key,name,topic])=>`<button data-field="${key}">${plate(key)}<strong>${name}</strong><span>${topic}</span></button>`).join('')}</div>
    </div></div>
    <div class="wrap">
    <noscript><a href="#evidence-map">Read the PsychDoc archive ↓</a> · <a href="/demo/">View the research packets ↗</a> · <a href="${FE4S4_ROUTE}">Fe₄S₄ ↗</a> · <a href="${ZERO_BABIES_ROUTE}">Zero Babies ↗</a></noscript>
    <div data-library hidden>
      <div class="library-tools"><button data-all>All industries</button><select aria-label="Filter by subject" data-subject></select>
        <input type="search" aria-label="Search within this collection" placeholder="Search records and authors"></div>
      <div class="shelves" role="group" aria-label="Browse the library">
        <button data-shelf="claims">Records <small></small></button>
        <button data-shelf="papers">Sources <small></small></button>
        <button data-shelf="forecasts">Forecasts <small></small></button>
      </div>
      <div class="saved-filter" hidden><button data-saved aria-pressed="false">My forecasts</button><span></span></div>
      <div class="reading-room">
        <div class="catalog"><div data-index aria-label="Results" role="group"></div></div>
        <article tabindex="-1" aria-label="Selected entry"></article>
      </div>
    </div>
    <div class="atlas-end"><details><summary>How to read the evidence</summary>
    <p>These are selected examples. The PsychDoc map reflects ${map.synthesis.updatedAt} and includes 23 claims and 24 papers. Later revisions appear alongside the archived text. Independent review remains open.</p>
    <p>A cohort is a group of participants. Several papers can describe one cohort. For an independent replication, look for a separately recruited group testing the same question.</p><p>A primary outcome is the main measure chosen to judge a study. A change within one group alone cannot tell you how it compares with another group.</p></details>
    <a href="#evidence-map">View the PsychDoc map ↓</a></div>
    <script type="application/json" data-study-notes>${JSON.stringify(studyNotes).replaceAll('<','\\u003c')}</script>
    <script type="application/json" data-collections>${json}</script>
  </div></section>`;
}
