import { recordURL } from './routes.mjs';
import { byClaim } from './questions.mjs';
import { escapeHTML as e } from './render.mjs';
import { studyNotes } from './study-notes.mjs';
import { plates } from './plates.mjs';

const origin='https://violema.com';
const organization={'@id':origin+'/#organization'};
const titles={
  'music-transfer':'The Mozart effect: Does classical music make babies smarter?',
  'fe4s4-protocol':'Testing quantum advantage with an Fe₄S₄ benchmark',
  'c-healthy-hippocampus':'Psilocybin and hippocampal connectivity after three weeks',
  'c-trd-single-dose':'Psilocybin for treatment-resistant depression: one trial, two reports',
  'c-same-program':'How to spot overlapping samples in psilocybin studies',
  'c-window-myth':'Psilocybin and neuroplasticity: Is there a four-week window?',
  'c-patients-integration':'Psilocybin and brain network integration in depression',
  'c-rct-escitalopram':'Psilocybin versus escitalopram in depression',
  'c-reviews-follow-up':'What reviews say about follow-up after psilocybin',
  'c-patients-duration':'How long do brain network changes after psilocybin last?',
  'c-healthy-fst-dynamics':'Brain dynamics after psilocybin: reanalyzing one cohort',
};
export function subject(q){
  if(studyNotes[q.claim])return studyNotes[q.claim].title;
  if(titles[q.claim])return titles[q.claim];
  if(q.claim.startsWith('psychdoc-'))return 'Psychedelic research: '+q.title;
  return 'Psilocybin research: '+q.title;
}

// Some catalog entries are datasets, code, legislation or press coverage.
// A DOI alone does not identify a publication type.
function citation(p){
  const url=new URL(p.href||p.path,origin).href;
  const work={'@type':p.type||(p.authors?'ScholarlyArticle':'CreativeWork'),url,name:p.title};
  if(p.authors){
    work.author=p.authors.filter(name=>name!=='…').map(name=>({'@type':'Person',name}));
    if(p.venue.includes('(preprint)'))work.creativeWorkStatus='Preprint';
  }
  if(p.year&&p.authors)work.datePublished=p.published||String(p.year);
  if(p.pmid)work.sameAs=p.pubmed;
  const ids=[['DOI',p.doi],['PMID',p.pmid]].filter(([,value])=>value);
  if(ids.length)work.identifier=ids.map(([propertyID,value])=>({'@type':'PropertyValue',propertyID,value}));
  return work;
}

export function recordMetadata(c,summary,sources){
  const note=studyNotes[c.id];
  const headline=subject(byClaim.get(c.id));
  const url=origin+recordURL(c.id);
  const image='/company-assets/plates/'+c.field+'.webp';
  const alt=plates[c.field].alt;
  const card={image,ogAlt:alt,twitterAlt:alt,type:'image/webp',width:1536,height:1024};
  const structuredData={
    '@context':'https://schema.org','@graph':[
      {'@type':'Article','@id':url+'#article',mainEntityOfPage:url,headline,description:summary,
        image:origin+image,author:organization,publisher:organization,inLanguage:'en',
        ...(note?{dateModified:note.updated}:{}),
        citation:sources.map(citation)},
      {'@type':'BreadcrumbList',itemListElement:[
        {'@type':'ListItem',position:1,name:'Evidence library',item:origin+'/library/'},
        {'@type':'ListItem',position:2,name:headline,item:url}
      ]}
    ]
  };
  return {title:headline+' | Violema',description:summary,options:{ogType:'article',structuredData,card}};
}

export function libraryIndex(fields,claims){
  const list=[];
  const sections=fields.map(([field,name,topic])=>{
    const matches=claims.filter(c=>c.field===field);
    const links=matches.map(c=>{
      const label=subject(byClaim.get(c.id));
      list.push({'@type':'ListItem',position:list.length+1,name:label,url:origin+recordURL(c.id)});
      return `<li><a href="${recordURL(c.id)}">${e(label)} <span aria-hidden="true">↗</span></a></li>`;
    }).join('');
    return `<section id="${field}" class="collection-group">
      <div><a href="/art/#${field}"><img src="/company-assets/plates/${field}-small.webp" width="480" height="320" alt="${e(plates[field].alt)}" loading="lazy"></a>
      <h2>${e(name)}</h2><p>${e(topic)} · ${matches.length} ${matches.length===1?'record':'records'}</p></div>
      <ul>${links}</ul></section>`;
  }).join('');
  const html=`<div class="gallery library-index"><div class="wrap">
    <h1>Scientific evidence library</h1>
    <p>Explore psilocybin trials, quantum benchmarks and the Mozart effect. Trace the sources, compare interpretations and see which findings could change the answer. These records are open for independent review.</p>
    <div class="actions-row"><a class="primary-action" href="/#atlas">Search the library ↗</a><a href="/art/">Explore the artwork ↗</a></div>
    <nav class="jump" aria-label="Collections">${fields.map(([id,name])=>`<a href="#${id}">${e(name)}</a>`).join('')}</nav>
    ${sections}
    <div class="chapter"><h2>Evaluating a funding decision?</h2><p>Bring a specific claim and your committee’s deadline.</p><a href="/#brief">Explore decision briefs ↗</a></div>
  </div></div>`;
  const structuredData={'@context':'https://schema.org','@type':'CollectionPage',name:'Scientific evidence library',url:origin+'/library/',publisher:organization,mainEntity:{'@type':'ItemList',itemListElement:list}};
  return ['/library/','Scientific evidence library by field | Violema','Explore studies, sources and competing interpretations across clinical research, neuroscience, quantum chemistry and education policy.',html,{structuredData}];
}
