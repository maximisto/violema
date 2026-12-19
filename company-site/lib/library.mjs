import { recordURL } from './routes.mjs';
import { byClaim } from './questions.mjs';
import { escapeHTML as e } from './render.mjs';
import { studyNotes } from './study-notes.mjs';
import { plates } from './plates.mjs';

const origin='https://violema.com';
const organization={'@id':origin+'/#organization'};
const titles={
  'music-transfer':'Mozart effect: Does music make babies smarter?',
  'fe4s4-protocol':'Testing quantum advantage with an Fe₄S₄ benchmark',
  'c-healthy-hippocampus':'Psilocybin hippocampal connectivity at 3 weeks',
  'c-trd-single-dose':'Psilocybin TRD trial: one study, two reports',
  'c-same-program':'Overlapping samples in psilocybin studies',
  'c-window-myth':'Psilocybin neuroplasticity: 4-week window?',
  'c-patients-integration':'Psilocybin brain integration in depression',
  'c-rct-escitalopram':'Psilocybin versus escitalopram in depression',
  'c-reviews-follow-up':'What reviews say about psilocybin follow-up',
  'c-patients-duration':'How long do psilocybin brain changes last?',
  'c-healthy-fst-dynamics':'Psilocybin brain dynamics: one cohort reanalyzed',
  'c-healthy-absent':'Psilocybin: one month in healthy volunteers',
  'c-healthy-low-dose-week':'Psilocybin: low doses in healthy volunteers',
  'psychdoc-subgroup':'Psilocybin 5-trial depression subgroup',
};
export const recordDescriptions={
  'c-healthy-absent':'In healthy volunteers, a single 25 mg psilocybin dose left functional brain changes largely absent at one month, while psychological shifts persisted.',
  'c-patients-integration':'In depression patients given two psilocybin doses with support, global brain integration rose and tracked antidepressant response. Source limits included.',
  'c-patients-duration':'Brain network integration changes in depression lasted up to three weeks after two psilocybin doses. This study did not establish how much longer they persist.',
  'c-mouse-mechanism':'In mice, one psilocybin dose reorganized frontal cortex inputs in a network-specific way dependent on drug-evoked activity. Human relevance remains untested.',
  'c-mouse-window':'In mice, psilocybin reopened a social-reward learning critical period for roughly two weeks, versus up to four for ibogaine. Keep mouse timing separate.',
  'c-window-myth':'Does human evidence support a four-week psilocybin neuroplasticity window? Compare mouse findings (two weeks) with human data and stated study limits.',
  'c-rct-escitalopram':'In a six-week trial of 59 adults with depression, two 25 mg psilocybin doses did not beat daily escitalopram on the primary outcome. Secondary limits noted.',
  'c-mouse-spines-persist':'In mice, a single psilocybin dose increased frontal dendritic spine density within a day, with higher density still measurable roughly one month later.',
  'c-same-program':'Six human psilocybin papers from one research program share three cohorts and investigators, so they cannot count as six independent replications.',
  'c-healthy-sv2a':'In 15 healthy adults, one psilocybin dose did not significantly raise overall synaptic density on SV2A PET one week later. Exploratory context effects noted.',
  'c-healthy-fst-dynamics':'Reanalyzing the same healthy cohort, fronto-striatal-thalamic dynamics rose four weeks after 25 mg versus 1 mg, with weak-to-moderate baseline evidence.',
  'c-healthy-low-dose-week':'In a preprint of 10 healthy adults given 5 to 20 mg psilocybin, one network-level increase survived correction at one week; none of 77 single links did.',
  'c-cluster-headache-week':'In a small open-label chronic cluster headache trial (10 patients), hypothalamic connectivity tracked fewer attacks, with no microstructure change at one week.',
  'c-patients-music-fmri':'In the escitalopram trial, task fMRI three weeks after psilocybin showed lower surprise-related prefrontal responses; sensory rises did not differ vs drug.',
  'c-reviews-follow-up':'Two 2026 systematic reviews flag missing follow-up scans and overlapping datasets across psilocybin imaging studies. Compare scope, cutoffs and limits.',
  'c-rat-months-function':'In rats, one psilocybin or 25CN-NBOH dose cut forced-swim immobility for three months; prefrontal firing changed, while no spine-density gap was detected.',
  'c-rat-metabolism-week':'In rats one week after psilocybin alone, insula glucose uptake rose, yet no whole-brain cluster survived correction. Headline drops pooled three drugs.',
  'c-mouse-synapse-month-null':'In diet-induced obese male mice given one psilocybin dose, no significant difference appeared in PSD-95 or synapsin-1 puncta after 30 days. Null finding.',
  'c-adolescent-repeated':'Repeated adolescent psilocybin dosing in rodents led to adult MRI volume and hippocampal NeuroD1 differences whose clinical meaning remains unclear.',
  'c-clinical-follow-up':'A 104-adult depression trial beat niacin at six weeks; an observational six-month escitalopram follow-up found no group gap with further care allowed.',
  'psychdoc-primary':'Inspect the 12-trial pooled estimate for psilocybin in depression using open SYPRES data. Trace every study inclusion, interval, and assumption boundary.',
  'psychdoc-subgroup':'Isolate the five-trial depression subgroup from the 12-trial psilocybin evidence pool. Inspect confidence intervals, study records, and heterogeneity.',
  'psychdoc-prediction':'Compare what a future comparable psilocybin depression trial would need to show to fall inside the saved prediction interval from 12 SYPRES trials.',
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

export function recordMetadata(c,summary,sources,dates={}){
  const note=studyNotes[c.id];
  const headline=subject(byClaim.get(c.id));
  const url=origin+recordURL(c.id);
  const image='/company-assets/plates/'+c.field+'.webp';
  const alt=plates[c.field].alt;
  const card={image,ogAlt:alt,twitterAlt:alt,type:'image/webp',width:1536,height:1024};
  const datePublished=dates.published;
  const dateModified=note?.updated||dates.modified;
  const structuredData={
    '@context':'https://schema.org','@graph':[
      {'@type':'Article','@id':url+'#article',mainEntityOfPage:url,headline,description:summary,
        image:origin+image,author:organization,publisher:organization,inLanguage:'en',
        ...(datePublished?{datePublished}:{}),
        ...(dateModified?{dateModified}:{}),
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
