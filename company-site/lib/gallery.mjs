import { deskID } from './editions.mjs';
import { press } from './press.mjs';
import { studyNotes, furtherReading } from './study-notes.mjs';
import { quantumRace } from './quantum.mjs';
import { spineViewer } from './spines.mjs';
import { mozartScene } from './mozart.mjs';
import { studyVisits } from './study-visits.mjs';
import { shell } from './pages.mjs';
import { libraryIndex, recordDescriptions, recordMetadata } from './library.mjs';
import { catalog } from './atlas.mjs';
import { byClaim, collect, criterion } from './questions.mjs';
import { recordURL } from './routes.mjs';
import { revisions } from './evidence-map.mjs';
import { escapeHTML as e } from './render.mjs';
import { ZERO_BABIES } from '../data/films.mjs';
import { packetRevision } from '../data/corpora.mjs';
import { plates, readings } from './plates.mjs';

const link=(url,text)=>`<a href="${e(url)}">${e(text)} ↗</a>`;
const patientReport=plates.health.points[1][5];
const trialRegistry='https://clinicaltrials.gov/study/NCT03775200';
// Add credits and timeline references without editing the pinned packets or their source counts.
function sourceTrail(claim,sources,papers){
  const entries=sources.map(p=>{
    if(p.id==='sypres-data')return {
      ...p,type:'Dataset',label:'Singleton, Harrer & Sevchik '+p.year,venue:'Zenodo · '+p.venue,
      authors:['Singleton, P.','Harrer, M.','Sevchik, B.'],
      project:'https://sypres.io/',
      companion:sources.some(s=>s.id==='sypres-paper')?null:papers.find(s=>s.id==='sypres-paper')
    };
    if(p.id==='sypres-paper')return {
      ...p,label:'Singleton et al. '+p.year,venue:'Nature Mental Health · '+p.venue,
      authors:['Singleton, S. P.','Sevchik, B. L.','Lahey, A.','Cuijpers, P.','Harrer, M.','Jones, M. T.',
        'Nayak, S. M.','Strain, E. C.','Vandekar, S. N.','Dworkin, R. H.','Scott, J. C.','Satterthwaite, T. D.']
    };
    return p;
  });
  const note=studyNotes[claim];
  if(note){
    const index=entries.findIndex(p=>p.id===note.original);
    if(index===-1)throw Error('Missing study preprint for '+claim);
    entries[index]={...entries[index],showByline:true,authors:note.preprintAuthors};
    entries.push({...note.paper,showByline:true});
  }
  if(claim==='c-trd-single-dose'){
    const index=entries.findIndex(p=>p.id==='goodwin-2022');
    if(index===-1)throw Error('Missing primary Goodwin trial reference');
    entries[index]={...entries[index],pubmed:plates.health.points[0][5],note:'Primary trial report'};
    entries.push({
      title:'Single-dose psilocybin for a treatment-resistant episode of major depression: Impact on patient-reported depression severity, anxiety, function, and quality of life',
      authors:['Goodwin, G. M.','Aaronson, S. T.','…','Malievskaia, E.'],
      label:'Goodwin 2023',year:2023,venue:'Journal of Affective Disorders',
      href:'https://doi.org/10.1016/j.jad.2023.01.108',
      pubmed:patientReport,note:'Patient-reported outcomes from the same trial'
    },{type:'WebPage',title:'Trial registration NCT03775200',href:trialRegistry,note:'ClinicalTrials.gov'});
  }
  return entries.map(p=>({...p,
    doi:p.doi||p.href?.match(/^https:\/\/doi\.org\/(10\.\d{4,9}\/[^?#]+)$/)?.[1],
    pmid:p.pubmed?.match(/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)\/?$/)?.[1]
  }));
}

function sourceRow(p,i){
  if(p.showByline){
    const names=p.authors.map(e).join(' · ');
    return `<div class="source-row publication" id="source-${e(p.id)}"><span>${number(i)}</span><div>
      <p class="folio">${e(p.label)} · ${e(p.venue)}</p>
      ${link(p.href,p.title)}
      <p>${names}</p>
      <p class="identifiers">DOI ${e(p.doi)}${p.pubmed?' · '+link(p.pubmed,'PMID '+p.pmid):''}</p>
    </div></div>`;
  }
  const names=p.authors?.join(' · ');
  const heading=p.authors?`<details><summary>${e(p.label)} · ${e(p.venue)} · Authors</summary>
    <p>${p.authors.includes('…')?'Selected authors · ':''}${e(names)}</p></details>`:
    p.year?`<p>${e(p.label)} · ${p.year} · ${e(p.venue)}</p>`:'';
  const identifiers=[
    p.doi&&'DOI '+e(p.doi),p.pmid&&link(p.pubmed,'PMID '+p.pmid),p.project&&link(p.project,'SYPRES project'),
    p.companion&&link(p.companion.href,'Companion review by Singleton et al. ('+p.companion.year+')')
  ].filter(Boolean);
  return `<div class="source-row"><span>${number(i)}</span><div>${link(p.path||p.href,p.title)}
    ${heading}${p.note?`<p>${e(p.note)}</p>`:''}
    ${identifiers.length?`<p class="identifiers">${identifiers.join(' · ')}</p>`:''}</div></div>`;
}

const cite=paper=>link(paper.path||paper.href,paper.label);
const art=(id,small=false)=>`/company-assets/plates/${id}${small?'-small':''}.webp`;
const script='<script type="module" src="/company-assets/browser/gallery.mjs"></script>';
const number=i=>String(i+1).padStart(2,'0');
const anchors=[['timeline','Timeline'],['readings','Interpretations'],['reviews','Reviews'],['history','Forecasts'],['sources','Sources']];

function artPage(fields) {
  const slides=fields.map(([id,field],i)=>{
    const {name,alt,points,claim}=plates[id];
    return `<article class="plate-slide" id="${id}" aria-label="${field}">
      <div class="plate-stage">
        <img src="${art(id)}" width="1536" height="1024" alt="${e(alt)}">
        ${points.map(([x,y,title],j)=>`<button class="pin" hidden data-x="${x}" data-y="${y}" aria-label="${title}" aria-pressed="${j===0}" data-point="${j}">${j+1}</button>`).join('')}
      </div>
      <div class="art-caption">
        <p class="folio">Plate ${number(i)} / ${e(field)}</p><h2>${name}</h2>
        <div class="pin-tabs" hidden>${points.map((p,j)=>`<button data-point="${j}" aria-pressed="${j===0}">${j+1} · ${p[2]}</button>`).join('')}</div>
        <div aria-live="polite">${points.map(([,,title,body,label,url])=>`<div data-note><p>${body}</p>${link(url,label)}</div>`).join('')}</div>
        <a class="primary-action" href="${recordURL(claim)}">Open scientific record →</a>
      </div></article>`;
  }).join('');
  return shell('/art/','The art of evidence | Violema','Explore the meaning behind four scientific illustrations and trace each one to a source and a question.',`
    <div class="gallery" data-art><div class="wrap">
      <div class="art-head"><h1>The art of evidence</h1><a href="/library/">Evidence library ↗</a></div>
      <nav class="plate-nav" aria-label="Illustrations">${fields.map(([id,field],i)=>`<a href="#${id}"><img src="${art(id,true)}" width="90" height="60" alt="${e(plates[id].alt)}" aria-hidden="true"><span><small>${number(i)}</small>${e(field)}</span></a>`).join('')}</nav>
      ${slides}
      <p class="credit">AI-generated illustrations · Interpretive artwork. Numbers mark details to explore.</p>
    </div></div>${script}`);
}

function eventsFor(c,papers,map) {
  const events=[];
  const add=(date,label,title,body,refs)=>events.push({date:String(date),label,title,body,refs});
  if(c.id==='music-transfer'){
    const titles=['The experiment','Into policy','A challenge','A wider test'];
    ZERO_BABIES.record.entries.forEach(({year,found,limits,refs},i)=>
      add(year,titles[i],['A test in 36 students','A proposal and a law','How big was the effect?','Does it have to be Mozart?'][i],found+' '+limits,refs.map(n=>cite(papers.find(p=>p.id==='music-'+n)))));
    add(1995,'New sample','A different spatial test','Researchers tested 114 students using Raven’s matrices. Scores did not differ significantly between groups. Changing the test makes this a partial check on the original result.',[link('https://pubmed.ncbi.nlm.nih.gov/8684937/','Follow-up study')]);
  }else if(c.id==='fe4s4-protocol'){
    add('2026-10-23','Draft','The first proposal','A fixed problem, a common budget and a rule for deciding the result. The draft sets out a test, with no outcome yet.',[cite(papers[0])]);
    add('2026-10-24','Source check','Checking the comparison','The record describes two AI critiques and checks against primary sources. Independent domain review remains open.',[cite(papers[0])]);
    add('2026-10-31','Amendment 1','Separate entries for each team','One unsuccessful entry can no longer lock out other teams. Each quantum submission must also show how its workflow performs without the quantum step.',[cite(papers[0])]);
    add('2026-11-05','Amendment 2','A timestamp for the draft','The amended rules address what happens if all qualified classical approaches miss the target within budget. The timestamp establishes the existence of the draft. Registration is still open.',[cite(papers[0])]);
  }else{
    for(const paper of papers)if(paper.year)add(paper.year,paper.label,paper.title,paper.note||paper.venue,[cite(paper)]);
    if(c.id==='c-trd-single-dose'){
      add(2023,'Same trial','A second report, the same people','The patient-reported outcomes come from the same randomized trial. Counting this as a replication would count participants twice.',[link(patientReport,'Patient reports'),link(trialRegistry,'Trial registry')]);
      add(2024,'Review','How were symptoms measured?',plates.health.context[1],[link(plates.health.context[3],'BMJ review')]);
    }
    if(c.number){
      for(const event of map.events.filter(ev=>ev.subject.kind==='claim'&&ev.subject.id===c.id)){
        const revision=map.revisions.find(r=>r.id===event.revision);
        const sources=(event.sourcesAfter||[]).map(id=>map.papers.find(p=>p.id===id)).filter(Boolean);
        const label=revision.version?'Archive v'+revision.version:revision.id.endsWith('correction')?'Correction':'Conclusion';
        add(revision.at,label,({added:'Claim added',restated:'Wording revised','sources-changed':'Sources revised'})[event.kind],
          'Reconstructed archive · '+(event.text||'The bibliography changed. The links below show the revised selection.'),sources.map(cite));
      }
      if(revisions[c.id])add('2026-12-04','Revision','A later reading',revisions[c.id],[link(c.href,'Current claim')]);
    }else{
      add(packetRevision.selectedAt,'Selection','Evidence selected',c.text,[link(c.path,'Research packet')]);
      add(packetRevision.revisedAt,'Revision','Packet revision',packetRevision.summary,[link(c.path,'Research packet')]);
    }
  }
  const note=studyNotes[c.id];
  if(note)add(note.updated,'Source update',note.updateTitle,note.updateText,
    [cite(note.paper),link(note.table,note.tableLabel)]);
  return events.sort((a,b)=>a.date.localeCompare(b.date));
}

function timeline(events) {
  return `<section id="timeline" class="chapter chronology">
    <div class="timeline-head"><h2>Evidence timeline</h2><div class="stepper" hidden><output></output><button aria-label="Previous event">←</button><button aria-label="Next event">→</button></div></div>
    <div class="ticks" hidden aria-label="Evidence events" role="group">${events.map(({date,label},i)=>`<button aria-controls="event-${i}" aria-pressed="${i===0}"><time>${date}</time><span>${e(label)}</span></button>`).join('')}</div>
    <div aria-live="polite">${events.map(({date,title,body,refs},i)=>`<article class="event" data-milestone="${e(date+' · '+title)}" id="event-${i}"><div><time class="folio">${date}</time><h3>${e(title)}</h3></div><div><p>${e(body)}</p><div class="citations">${refs.join(' ')}<a href="#history" data-use-event hidden>Forecast from this event ↓</a></div></div></article>`).join('')}</div>
  </section>`;
}

function interpretations(c,q,context) {
  const [a,first,b,second]=readings[c.id];
  return `<section class="chapter" id="readings"><p class="folio">Editorial analysis</p><h2>Competing interpretations</h2>
    <div class="split"><article><span class="folio">01</span><h3>${a}</h3><p>${first}</p></article><article><span class="folio">02</span><h3>${b}</h3><p>${second}</p></article></div>
    <div class="test-line"><strong>What to check</strong> ${e(q.check)} <a href="#sources">Inspect sources ↓</a></div>
  </section>
  <section id="reviews" class="chapter"><h2>Independent reviews</h2>
    <div class="split"><article><p class="folio">Record review · Open</p><h3>Awaiting independent review</h3>
      <p>No signed assessment of this record is on file. External studies address the science. A record review would also check the source selection, wording and forecast rule.</p>
      <div class="citations">${link('/?intent=expert-review&topic='+encodeURIComponent(q.title)+'#briefing','Offer to review')}
      ${link('/?intent=correction&topic='+encodeURIComponent(q.title)+'#briefing','Suggest a correction')}</div></article>
    <article>${context?`<p class="folio">Outside evidence</p><h3>${context[0]}</h3><p>${context[1]}</p>${link(context[3],context[2])}`:
      `<p class="folio">Review question</p><h3>What would settle this?</h3><p>${snippetRule(q,e(c.wouldChangeIf||q.test))}</p><a href="#sources">Read the source material ↓</a>`}</article></div>
    <details data-private hidden><summary>Write a private review</summary>
      <form data-review><label for="assessment">Which reading fits best? What evidence could change your mind?</label>
      <textarea id="assessment" required maxlength="4000" rows="4"></textarea>
      <button class="primary-action">Save note</button> <button type="button" data-clear>Delete note</button>
      <span role="status"></span><p class="credit">Stored in this browser only. Anyone using this profile can read it. This note stays private and does not count as independent review.</p></form>
    </details>
  </section>`;
}

// A search excerpt once presented this future condition as an observed result.
function snippetRule(q,text){
  return studyNotes[q.claim]?`<span data-nosnippet>${text}</span>`:text;
}

function forecasts(q) {
  return `<section id="history" class="chapter"><p class="folio">Personal forecast · By 31 Dec 2028</p>
    <h2>Forecast history</h2><div class="split"><article><h3>${e(q.question)}</h3>
    <details><summary>How this resolves</summary><p>${snippetRule(q,e(criterion(q)))}</p></details>
    <form data-forecast hidden>
      <div data-attached hidden><span></span> <button type="button" aria-label="Detach event">×</button></div>
      <label for="reason">What shapes your estimate? (optional)</label>
      <textarea id="reason" rows="2" maxlength="400"></textarea>
      <label for="estimate">Your probability of yes (%)</label>
      <div><input id="estimate" required type="number" min="0" max="100" step="1" inputmode="numeric" placeholder="%">
      <button class="primary-action">Save estimate</button></div><span role="status"></span></form>
    <a href="/?claim=${q.claim}#example">Change evidence in the lab ↗</a></article>
    <article><p class="folio">Your revisions</p><div data-log aria-live="polite"><p>Enable JavaScript to use your private forecast journal.</p></div>
      <p class="credit">Only in this browser. Includes scenarios you save in the lab. Each point is one entry in order of saving.</p>
      ${link('/?entry='+q.id+'#atlas','Manage history')}</article></div>
  </section>`;
}

function recordPage(c,field,map,all) {
  const q=byClaim.get(c.id);
  const plate=plates[c.field];
  const flagship=c.id===plate.claim;
  const sources=c.sourceIds.map(id=>all.papers.find(p=>p.id===id));
  const title=flagship?plate.headline:q.title;
  const intro=flagship?plate.intro:q.question;
  const references=sourceTrail(c.id,sources,all.papers);
  const note=studyNotes[c.id];
  const reading=furtherReading[c.id];
  const quantum=c.id==='fe4s4-protocol';
  const desk=c.id===deskID;
  const spines=c.id==='c-mouse-spines-persist';
  const mozart=c.id==='music-transfer';
  const visits=c.id==='c-psiconnect'?studyVisits():'';
  const description=note?.summary||(flagship?plate.intro:recordDescriptions[c.id])||intro;
  const claimDates=c.id==='music-transfer'
    ?{published:ZERO_BABIES.published||'2026-12-14',modified:ZERO_BABIES.checked||'2026-12-14'}
    :c.id==='fe4s4-protocol'
      ?{published:'2026-10-23',modified:'2026-11-05'}
      :c.number
        ?{published:map.revisions[0]?.at||'2026-10-10',modified:revisions[c.id]?'2026-12-04':map.synthesis.updatedAt}
        :{published:packetRevision.selectedAt,modified:packetRevision.revisedAt};
  const meta=recordMetadata(c,description,references,claimDates);
  const noteDate=note&&new Date(note.updated).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const related=new Map();
  for(const r of map.relations){
    if([r.from,r.to].includes(c.id))related.set(r.from===c.id?r.to:r.from,r.label);
  }
  for(const p of sources)for(const id of p.claimIds||[])if(id!==c.id&&!related.has(id))related.set(id,'Shared source');
  const body=`<div class="gallery" data-record="${q.id}"><div class="wrap">
    <nav class="trail" aria-label="Breadcrumb"><a href="/library/">Library</a> / <a href="/?industry=${c.field}#atlas">${e(field)}</a> / <span>${e(c.topic)}</span></nav>
    <div class="record-cover">
      <a class="cover-art" href="/art/#${c.field}"><img src="${art(c.field)}" width="1536" height="1024" alt="${e(plate.alt)}"><span>Explore the artwork ↗</span></a>
      <div class="cover-copy"><p class="folio">${c.number?'Psilocybin research':'Scientific record'} &nbsp; / &nbsp; ${e(c.posedAsQuestion?'Open question':c.tier.replaceAll('-',' '))}</p>
        <h1>${e(note?.heading||title)}</h1>${note?`<div class="study-answer">
          <h2>${e(note.question)}</h2><p>${e(note.answer)}</p>
          <div class="credit"><time datetime="${note.updated}">${noteDate}</time> · ${link(note.table,note.tableLabel)}</div>
        </div>`:`<p>${e(intro)}</p>`}
        <div class="actions-row">${desk?'<a class="primary-action" href="#press">Compare outcomes ↓</a><a href="/?claim='+c.id+'#example">Evidence Lab ↗</a>':quantum?'<a class="primary-action" href="#race">Run the race ↓</a><a href="/?claim='+c.id+'#example">Evidence Lab ↗</a>':spines?'<a class="primary-action" href="#spines">Follow the spines ↓</a><a href="/?claim='+c.id+'#example">Evidence Lab ↗</a>':mozart?'<a class="primary-action" href="#claim">Change the claim ↓</a>':visits?`<a class="primary-action" href="#questions">Change the question ↓</a>
        <a href="/?claim=${c.id}#example"><span>Evidence </span>Lab ↗</a>`:`<a class="primary-action" href="/?claim=${c.id}#example">Test the evidence ↗</a>`}
        ${note?'<a href="#sources"><span>Compare </span>papers ↓</a>':c.id==='music-transfer'?link('/films/zero-babies/','Watch Zero Babies'):link('/?entry='+c.id+'#atlas','Library entry')}</div>
      </div>
    </div>
    ${desk?press():quantum?quantumRace():spines?spineViewer():mozart?mozartScene():visits}<nav class="jump" aria-label="On this record">${anchors.map(([id,name])=>`<a href="#${id}">${name==='Interpretations'?'<span class="wide">Interpretations</span><span class="short">Readings</span>':name}</a>`).join('')}</nav>
    ${timeline(eventsFor(c,sources,map))}
    <section class="chapter"><p class="folio">${e(c.scope||'PsychDoc archive · '+map.synthesis.updatedAt)}</p>
      <h2>${note?'What the archive said':'What the record says'}</h2>
      ${revisions[c.id]?`<p class="revision">December 4 revision · ${e(revisions[c.id])}</p>`:''}
      <p>${e(c.text)}</p><details><summary>Scope and limitations</summary><p>${e(c.basis)}</p>${link(c.href||c.path,'Read full context')}</details>
    </section>
    ${interpretations(c,q,flagship&&plate.context)}
    ${forecasts(q)}
    <section class="chapter" id="sources"><p class="folio">Linked library sources</p><h2>${note?e(note.sourcesHeading):'Source trail'}</h2>${note?`<p>${e(note.sourcesIntro)}</p>`:''}
    ${references.map(sourceRow).join('')}
    ${related.size?`<h3>Connected records</h3>${[...related].map(([id,why])=>`<p>${link(recordURL(id),byClaim.get(id).title)} · ${e(why)}</p>`).join('')}`:''}${reading?`\n    <h3>Further reading</h3><p>${link(recordURL(reading.claim),reading.label)}</p>`:''}
    <div class="actions-row">${link('/#brief','Discuss a decision brief')} ${link('/?industry='+c.field+'#atlas','Browse '+field)} <a href="#main">Back to top ↑</a></div>
    </section></div></div>${script}`;
  return shell(recordURL(c.id),meta.title,meta.description,body.replaceAll('—','&mdash;'),meta.options);
}

export function galleryPages(map,corpora){
  const data=catalog(map,corpora);
  const fields=new Map(data.fields);
  const all=collect(map,data);
  const [route,...args]=libraryIndex(data.fields,all.claims);
  return [[route,shell(route,...args)],['/art/',artPage(data.fields)],...all.claims.map(c=>[recordURL(c.id),recordPage(c,fields.get(c.field),map,all)])];
}
