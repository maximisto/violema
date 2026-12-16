// Editorial questions about future publications. Stable journal IDs preserve earlier entries.
export const forecasts = [
  {
    "claim": "c-healthy-absent",
    "id": "forecast-month",
    "title": "One month in healthy volunteers",
    "question": "Will a change in functional brain activity still be detectable one month later?",
    "test": "A significant difference versus control on a prespecified functional measure in healthy adults at least one month after a single dose.",
    "check": "Separate functional imaging from psychological outcomes."
  },
  {
    "claim": "c-patients-integration",
    "id": "forecast-integration",
    "title": "Network integration in depression",
    "question": "Will a separate team find increased network integration in people with depression?",
    "test": "A significant increase from baseline in prespecified global integration after two doses with psychological support.",
    "check": "Compare like with like. A within-group change alone cannot establish a treatment difference."
  },
  {
    "claim": "c-patients-duration",
    "id": "forecast-patients-duration",
    "title": "Duration of integration",
    "question": "Will changes in integration persist beyond three weeks?",
    "test": "Higher global integration than baseline on the primary scan more than three weeks after the second dose in patients with depression.",
    "check": "Check the last scan date and who returned."
  },
  {
    "claim": "c-mouse-mechanism",
    "id": "forecast-mouse-mechanism",
    "title": "Frontal cortex in mice",
    "question": "Will an independent mouse study find network-specific changes in frontal inputs?",
    "test": "A significant difference between networks in the primary measure of frontal input change in mice.",
    "check": "Keep the inference in mice. A circuit finding alone cannot explain a clinical response."
  },
  {
    "claim": "c-mouse-window",
    "id": "forecast-mouse-window",
    "title": "Social learning in mice",
    "question": "Will the social learning effect still be detectable at two weeks in mice?",
    "test": "Greater social reward learning versus control at two weeks in mice on the prespecified comparison.",
    "check": "Keep dose, task and time point separate from human imaging."
  },
  {
    "claim": "c-window-myth",
    "id": "forecast-window-myth",
    "title": "The four-week window",
    "question": "Will a human study detect a learning advantage four weeks later?",
    "test": "Higher scores than control on a prespecified learning test in healthy adults at four weeks after psilocybin.",
    "check": "Mouse learning, mouse anatomy and human scans answer different questions."
  },
  {
    "claim": "c-healthy-hippocampus",
    "id": "forecast-healthy-hippocampus",
    "title": "Hippocampal connectivity",
    "question": "Will hippocampal connectivity decrease at three weeks?",
    "test": "Lower hippocampal coupling to the default mode network versus control at three weeks in healthy adults.",
    "check": "Check whether the small exploratory follow-up became a primary test."
  },
  {
    "claim": "c-trd-single-dose",
    "id": "forecast-trd-single-dose",
    "title": "Treatment-resistant depression",
    "question": "Will a new trial find a larger improvement in depression scores at three weeks?",
    "test": "Greater improvement on the primary depression scale for 25 mg versus 1 mg at three weeks in treatment-resistant depression.",
    "check": "Compare the same primary outcome and visit."
  },
  {
    "claim": "c-rct-escitalopram",
    "id": "forecast-rct-escitalopram",
    "title": "The escitalopram comparison",
    "question": "Will a new trial show a difference favoring psilocybin over escitalopram?",
    "test": "Greater improvement versus escitalopram on the primary depression score at six weeks.",
    "check": "Check the primary endpoint before considering secondary measures."
  },
  {
    "claim": "c-mouse-spines-persist",
    "id": "forecast-mouse-spines-persist",
    "title": "Dendritic spines in mice",
    "question": "Will a new study find higher spine density a month later in mice?",
    "test": "Higher frontal dendritic spine density versus control at one month in mice.",
    "check": "Distinguish density from spine size and from human function."
  },
  {
    "claim": "c-same-program",
    "id": "forecast-same-program",
    "title": "Shared research cohorts",
    "question": "Will an independent audit document shared participants?",
    "test": "An independent published audit confirms overlapping participants in at least two of the six archived reports using enrollment records or dataset identifiers.",
    "check": "Map each paper to its underlying cohort. Shared authors alone cannot establish overlap."
  },
  {
    "claim": "c-psiconnect",
    "id": "forecast-psiconnect",
    "title": "The PsiConnect study",
    "question": "Will a journal publish one-year brain imaging results from PsiConnect?",
    "test": "A peer-reviewed PsiConnect paper reports one-year human imaging outcomes and the number retained. A protocol or preprint alone does not count.",
    "check": "Check publication status, scan dates and how many people had a scan at one year."
  },
  {
    "claim": "c-healthy-sv2a",
    "id": "forecasts",
    "title": "Synaptic density on PET",
    "question": "Will researchers detect an overall increase in synaptic density after one dose?",
    "test": "A PET study in healthy adults finds a statistically significant group-wide increase from baseline on the primary measure. A subgroup alone does not qualify.",
    "check": "Read the overall test before interpreting subgroup differences."
  },
  {
    "claim": "c-healthy-fst-dynamics",
    "id": "forecast-healthy-fst-dynamics",
    "title": "A second analysis of the Lyons group",
    "question": "Will the dynamics finding recur in a different group?",
    "test": "Increased fronto-striatal-thalamic dynamics from baseline after four weeks in a new healthy cohort.",
    "check": "A new analysis of the same scans cannot establish independent replication."
  },
  {
    "claim": "c-healthy-low-dose-week",
    "id": "forecast-healthy-low-dose-week",
    "title": "Low doses in healthy volunteers",
    "question": "Will an individual connection survive correction for multiple tests?",
    "test": "At least one dose-related change in an individual connection at one week survives the prespecified correction in healthy volunteers.",
    "check": "Distinguish network averages from tests of individual connections."
  },
  {
    "claim": "c-cluster-headache-week",
    "id": "forecast-cluster-headache-week",
    "title": "Chronic cluster headache",
    "question": "Will changes in connectivity track headache frequency?",
    "test": "A significant association between hypothalamic connectivity change and reduced attack frequency in chronic cluster headache.",
    "check": "The two reports reuse one trial and examine different measurements."
  },
  {
    "claim": "c-patients-music-fmri",
    "id": "forecast-patients-music-fmri",
    "title": "Music and brain activity",
    "question": "Will the music task show a difference between treatments?",
    "test": "A greater reduction in surprise-related prefrontal response versus escitalopram at three weeks in patients with depression.",
    "check": "Distinguish the between-treatment comparison from a change within one arm."
  },
  {
    "claim": "c-reviews-follow-up",
    "id": "forecast-reviews-follow-up",
    "title": "Follow-up imaging reviews",
    "question": "Will most studies in a new review include follow-up scans?",
    "test": "An independent systematic review reports post-acute scans in more than half of included human psilocybin fMRI studies.",
    "check": "Review overlap can hide shared studies. Check inclusion dates and definitions."
  },
  {
    "claim": "c-rat-months-function",
    "id": "forecast-rat-months-function",
    "title": "Long-term changes in rats",
    "question": "Will a prefrontal change persist for three months in rats?",
    "test": "A difference from control in the primary prefrontal activity measure at least three months later in the psilocybin arm alone.",
    "check": "Separate the substances and distinguish activity from structure."
  },
  {
    "claim": "c-rat-metabolism-week",
    "id": "forecast-rat-metabolism-week",
    "title": "Brain metabolism in rats",
    "question": "Will an insula signal recur after one week in rats?",
    "test": "Increased relative glucose uptake in the insula from baseline at one week in the psilocybin arm alone.",
    "check": "Separate the individual treatment result from the pooled estimate."
  },
  {
    "claim": "c-mouse-synapse-month-null",
    "id": "forecast-mouse-synapse-month-null",
    "title": "A null result in mice",
    "question": "Will a study detect a difference in synaptic markers after a month?",
    "test": "A difference from control on a prespecified prefrontal synaptic marker at 30 days in the same mouse population.",
    "check": "Check the uncertainty around the estimate. A null result alone cannot establish equivalence."
  },
  {
    "claim": "c-adolescent-repeated",
    "id": "forecast-adolescent-repeated",
    "title": "Adolescent rodent studies",
    "question": "Will regional brain volume differ in adult mice after adolescent exposure?",
    "test": "A corrected difference in adult regional brain volume versus controls after repeated adolescent exposure in mice.",
    "check": "Check species and age. A volume difference alone cannot establish benefit or harm."
  },
  {
    "claim": "c-clinical-follow-up",
    "id": "forecast-clinical-follow-up",
    "title": "Symptom and imaging follow-up",
    "question": "Will a controlled comparison find a difference at six months?",
    "test": "Greater improvement in depression symptoms versus control at six months on the prespecified primary comparison.",
    "check": "Check whether the comparison stayed randomized through follow-up."
  },
  {
    "claim": "psychdoc-primary",
    "id": "forecast-psychdoc-primary",
    "title": "Depression across 12 trials",
    "question": "Will an updated synthesis still favor psilocybin?",
    "test": "The first peer-reviewed update using the same eligibility criteria reports a pooled 95% interval wholly below zero on the same scale.",
    "check": "Check the populations and controls before interpreting a pooled mean."
  },
  {
    "claim": "psychdoc-subgroup",
    "id": "forecast-psychdoc-subgroup",
    "title": "Five-trial depression subgroup",
    "question": "Will the depression subgroup exclude zero?",
    "test": "A peer-reviewed update using the same MDD or TRD definition reports a 95% interval wholly below zero.",
    "check": "Check the open-label comparisons and reuse of trials in the primary analysis."
  },
  {
    "claim": "psychdoc-prediction",
    "id": "forecast-psychdoc-prediction",
    "title": "A future comparable trial",
    "question": "Will the next comparable trial fall within the saved prediction interval?",
    "test": "The first new peer-reviewed eligible trial reports an effect between −1.73 and −0.08 inclusive using the same coding.",
    "check": "Separate a future observation from uncertainty in a pooled mean."
  },
  {
    "claim": "fe4s4-protocol",
    "id": "forecast-fe4s4-protocol",
    "title": "The Fe₄S₄ benchmark",
    "question": "Will the proposed comparison be registered?",
    "test": "A public registry lists a timestamped Fe₄S₄ protocol with fixed problem, budget, classical comparison and decision rule by 31 Dec 2028. Check the linked record and registry. Score no if a documented search at the deadline finds none.",
    "check": "Check registration before looking for an outcome. A protocol cannot show quantum advantage."
  },
  {
    "claim": "music-transfer",
    "id": "forecast-music-transfer",
    "title": "The Mozart effect",
    "question": "Will a study find a lasting infant learning effect?",
    "test": "An independent preregistered study of infants finds a significant advantage over an active control on a prespecified learning measure at least one month after exposure.",
    "check": "An immediate spatial task in college students cannot establish lasting effects in infants."
  }
];

export const trialId = 'c-trd-single-dose';
export const byClaim = new Map(forecasts.map(q=>[q.claim,q]));

export function criterion(q) {
  if(q.claim==='fe4s4-protocol')return q.test;
  if(!q.claim.startsWith('c-'))return q.test+' Use the first eligible publication in 2027–28. If it misses, score no. If none qualifies, leave open.';
  const record = ['c-psiconnect','c-same-program','c-reviews-follow-up'].includes(q.claim);
  const eligibility = record ? 'Use the first eligible publication in 2027–28.' :
    'Use the first peer-reviewed, preregistered test by an independent team in a new sample in 2027–28. Require statistical significance for a difference.';
  return q.test+' '+eligibility+' Score no if an eligible test misses and leave open if none qualifies.';
}

// Each selected bibliography receives ONE reader-specified weight, regardless
// of paper count. Hypothetical signals precede the future resolving study.
export function project({prior, record, direction, factor}) {
  if (!(prior>=0 && prior<=100 && [1,1.5,2,3,5].includes(factor) &&
    [-1,0,1].includes(record) && [-1,0,1].includes(direction))) throw new RangeError('Invalid scenario');
  function percent(power) {
    const a=prior*factor**power;
    return Math.round(100*a/(100-prior+a));
  }
  return {start:prior, archive:percent(record), high:percent(record+1), low:percent(record-1), end:percent(record+direction)};
}

// Explain a missing source by its role. Different documents can describe
// one experiment, or answer entirely different questions.
function subsetCheck(id, ids) {
  const has=key=>ids.includes(key);
  if(id==='music-transfer'){
    if(ids.every(k=>['music-2','music-3','music-4'].includes(k)))
      return 'These reports and policy documents show how the claim spread. None tests learning in infants.';
    if(!has('music-1'))return 'The original experiment is missing. Later accounts cannot verify exactly who took part in that study.';
    if(!has('music-3')&&!has('music-4'))return 'The student experiment is visible, but neither policy document remains to trace the public response.';
    return 'The original study and a policy source remain. The policy response adds no new participants.';
  }
  if(id==='c-window-myth')return has('lyons-2026')?
    'The human scan study remains. It cannot establish the duration of a learning window in mice.':
    'Only mouse research remains. It cannot establish a four-week effect in humans.';
  if(id==='c-same-program')return has('lyons-2026')&&has('pasquini-2026')?
    'Lyons and Pasquini analyze the same volunteers. Counting both as independent would double count that group.':
    'The archived cohort total covers the full set. Check participant overlap again for this subset.';
  if(id==='c-cluster-headache-week')return has('madsen-2024')?
    'The connectivity analysis remains. It cannot answer the separate question about brain microstructure.':
    'The microstructure analysis remains. Restore the connectivity paper to inspect the association with attack frequency.';
  if(id==='c-clinical-follow-up')return has('raison-2023')?
    'The six-week comparison remains. It cannot establish an effect at six months.':
    'The six-month follow-up was observational. It cannot isolate the treatment effect.';
  if(id==='c-adolescent-repeated')return has('sahoo-2026')?
    'Only the mouse study remains. Check how often each imaging measure was repeated.':
    'The mouse volume finding is no longer in view. Check species and timing before drawing a comparison.';
  if(id==='c-reviews-follow-up')return has('farre-colomes-2026')?
    'This review covers 36 articles from 20 datasets. Its search ends in July 2024.':
    'Only the Sabbah review remains. The archive used its abstract, so check the full paper before relying on its scope.';
  if(id.startsWith('psychdoc-'))return !has('psychdoc-stage-b')?
    'The saved analysis is missing. The remaining sources alone do not show the reported model output.':
    !has('sypres-data')?'The output is visible without the underlying trial data. Restore the data to check the inputs.':
    'The data and saved result remain. A paper or code release explains the analysis without adding trials.';
}


export function readSelection(q, sources, total, direction) {
  const n=sources.length;
  const complete=n===total;
  const evidence=n===0?'Record excluded':complete?'Full citation set':'Partial citation set';
  const omission=n&&!complete?subsetCheck(q.claim,sources.map(s=>s.id)):null;
  const basis=n ? sources.map(s=>s.label).join(' · ')+'. Source count alone cannot establish independence.' : 'Removing a citation hides its evidence. It cannot disprove the claim.';
  const judgment=direction>0?'A signal for yes':direction<0?'A signal for no':!n?'No sources in view':complete?'Check the scope':'Evidence set narrowed';
  const limit=!n&&!direction?'No selected record supports a conclusion.':omission|| (direction?'The added signal is hypothetical. It cannot resolve the future question.':q.check);
  const action=!n?'Restore a source':!complete?'Check omitted papers':direction?'Check comparability':'Define the next test';
  const next=!n?'Start with the archived wording and its citations.':!complete?q.check:direction?q.check:'For yes, look for this result. '+q.test;
  return {reports:n,groups:n,unit:q.claim.startsWith('c-')?(n===1?'paper':'papers'):(n===1?'source':'sources'),hypothetical:!!direction,evidence,basis,judgment,limit,action,next};
}

export const storageKey = id => 'violema:journal:v1:'+id;
export function historyFor(id) {
  try {
    const rows=JSON.parse(localStorage.getItem(storageKey(id))||'[]');
    return rows.filter(row=>Number.isInteger(row.p) && row.p>=0 && row.p<=100 && Number.isFinite(Date.parse(row.date)));
  } catch { return []; }
}
export function saveRow(id,p,scenario,milestone) {
  const rows=historyFor(id);
  rows.push({p,date:new Date().toISOString(),scenario,milestone});
  localStorage.setItem(storageKey(id),JSON.stringify(rows));
  window.dispatchEvent(new CustomEvent('journalchange',{detail:id}));
}

// Resolve the same records in the static reader and interactive library.
export function collect(map,catalog) {
  const claims=[
    ...map.claims.map(c=>({...c,field:c.studyTypes.includes('patients')?'health':'life',topic:catalog.topics[c.id]})),
    ...catalog.records
  ];
  const papers=[...map.papers,...catalog.sources];
  return {claims,papers};
}
