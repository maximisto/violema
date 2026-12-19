import { racePortal, raceURL } from './editions.mjs';
import { readFileSync } from 'node:fs';
import { shell, longDate } from './pages.mjs';
import {
  DETERMINANT_TEXT, SINGLET_TEXT, SQD_SUBSPACE, DETERMINANTS, ACTIVE_SPACE, clusterSVG, ENERGIES, GAP, TRIMCI_GAIN,
  KCAL_PER_MILLIHARTREE, MATCH_DAYS, RACE_SCALES, raceSVG, evidenceSVG, evidenceDetail, futureSVG, CLOCK, OUTCOMES, EVIDENCE, outcomeList, verdict,
  ledgerSVG, LEDGER, LEDGER_EVENTS, RECORD_CHECKED, IBM_USD_PER_QPU_MINUTE, SQD_QPU_USD, BUDGET_USD, QUANTUM_GAP_BY_YEAR,
  RESPONSE_DAYS,
} from './fe4s4-figures.mjs';

import { FIELD, FE4S4_ROUTE, FE4S4_RECORD_ROUTE } from './routes.mjs';

// The record's question and its one judgment date, as its own page and the field page's card both show them.
export const FE4S4_TITLE = 'Can quantum assistance halve the time to a verified iron-sulfur result?';
export const FE4S4_JUDGED_ON = longDate(CLOCK.judged);

// The amendment the record's history dates, repeated where the record is first read.
export const AMENDMENT_NOTE = '2026-11-05 · Amendment 2: qualified classical contenders that all miss the target within the ceilings can decide the test, prices are frozen at registration, a failed test reads Not met, and the singlet check is stated.';

// Links into the homepage briefing form with its choices preset (browser/briefing.mjs reads them and keeps only
// values the form offers). One offers a review, the other challenges a rule, as a correction to this record.
const RECORD_TOPIC = 'Fe4S4%20benchmark%20record';
export const REVIEW_OFFER_HREF = `/?intent=expert-review&role=research&topic=${RECORD_TOPIC}#briefing`;
export const RULE_CHALLENGE_HREF = `/?intent=correction&topic=${RECORD_TOPIC}#briefing`;
const attr = href => href.replaceAll('&', '&amp;');

// The call for a domain reviewer, shown on all three quantum pages: the field's record card and both record pages.
export const reviewerSought = () => `<p class="caption record-status record-review"><strong>Reviewer sought.</strong> No domain expert has reviewed this record yet. We are looking for a reviewer who has run DMRG or SQD on iron-sulfur clusters, and anyone can challenge a rule. <a href="${attr(REVIEW_OFFER_HREF)}">Offer a review</a> or <a href="${attr(RULE_CHALLENGE_HREF)}">challenge a rule</a>.</p>`;

// The outside timestamp on the release that first published this record. Its SHA-256 manifest lists every file the
// release served, and the manifest's own hash went to OpenTimestamps. data/anchors keeps the manifest, its proof and
// the three Quantum advantage pages as that release served them, so their hashes stay checkable after the pages change.
// bitcoinBlock is set only after `ots upgrade` passes and the attestation is verified (see README, "Timestamp anchors").
export const ANCHOR = Object.freeze({
  release: '20261104-df24c20',
  files: 65,
  manifest: 'release-20261104-df24c20-quantum-advantage.SHA256SUMS',
  manifestSha256: '6fb0ba55bd4c84f54d18b996aaac1bc30b639260a6fe160a3f4ac1472aaf266b',
  submitted: '2026-11-05',
  bitcoinBlock: { height: 974660, date: '2026-11-05' },
  url: '/company-assets/data/anchors/20261104-df24c20/',
  pages: Object.freeze(['fields/quantum-advantage/index.html', 'records/fe4s4-benchmark/index.html', 'records/fe4s4-benchmark/record/index.html']),
});

// ISO dates stay whole on narrow screens: each one in running text, never inside a tag or an identifier such as a DOI, gets a no-wrap span.
export const keepDates = html => html.split(/(<[^>]*>)/).map(part => (part.startsWith('<') ? part : part.replace(/(?<![\w/-])\d{4}-\d{2}-\d{2}(?![\w-])/g, '<span class="date">$&</span>'))).join('');
const recordMarkup = keepDates(readFileSync(new URL('../data/fe4s4-record.html', import.meta.url), 'utf8'));
const eh = value => `−${Math.abs(value).toFixed(String(value).split('.')[1]?.length ?? 0)} Eh`;

// A seeded configuration for the page at rest; the browser draws new ones while motion is allowed.
function seededOccupation(seed) {
  let s = seed >>> 0;
  const rand = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const order = Array.from({ length: ACTIVE_SPACE.orbitals }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const on = new Set(order.slice(0, ACTIVE_SPACE.alpha));
  return Array.from({ length: ACTIVE_SPACE.orbitals }, (_, i) => `<i${on.has(i) ? ' class="is-occupied"' : ''}></i>`).join('');
}

// Both record pages share one card and are typed as articles for link previews.
const recordHead = { ogType: 'article' };
// Home, the field, then the record's own pages; the last entry is the current page, so with no trail the field is.
export const breadcrumb = (...trail) => `<nav class="legal-breadcrumb record-breadcrumb" aria-label="Breadcrumb">${[['Home', '/'], [FIELD.name, FIELD.route], ...trail].map(([label, href], i, all) => (i === all.length - 1 ? `<span aria-current="page">${label}</span>` : `<a href="${href}">${label}</a><span aria-hidden="true">/</span>`)).join('')}</nav>`;

const instrument = (id, title, body, foot, control = '') => `<div class="instrument record-instrument" role="group" aria-labelledby="${id}-instrument"><div class="instrument-head"><p class="instrument-title" id="${id}-instrument">${title}</p>${control}</div>${body}<p class="instrument-foot record-foot">${foot}</p></div>`;
// Numbered like the homepage chapters: a violet numeral, the chapter's name, then the heading. The field page uses it too.
export const sectionHead = (id, number, label, title, lede) => `<div class="section-head record-section-head"><div><p class="record-chapter"><span aria-hidden="true">${number}</span>${label}</p><h2 id="${id}-title">${title}</h2><p class="lede">${lede}</p></div></div>`;

function problemSection() {
  const body = `<div class="cluster-grid"><div class="cluster-figure"><div class="cluster-stage" data-cluster>${clusterSVG()}<canvas class="cluster-canvas" aria-hidden="true" hidden></canvas></div><ul class="cluster-legend" aria-hidden="true"><li><i class="swatch swatch-fe"></i>Fe</li><li><i class="swatch swatch-s"></i>S</li><li><i class="swatch swatch-c"></i>C, methyl</li></ul></div><div class="cluster-readout"><div><p class="readout-label">Ms = 0 determinants, before spatial symmetry</p><p class="readout-value">${DETERMINANT_TEXT}</p><p class="caption">C(${ACTIVE_SPACE.orbitals}, ${ACTIVE_SPACE.alpha})²: every way to place ${ACTIVE_SPACE.alpha} spin-up and ${ACTIVE_SPACE.beta} spin-down electrons in ${ACTIVE_SPACE.orbitals} orbitals. The ground state is a weighted mix of a great many of them.</p></div><div><p class="readout-label">Singlet (S = 0) states among them</p><p class="readout-value">${SINGLET_TEXT}</p><p class="caption">C(36, 27)² − C(36, 28)·C(36, 26). The target is a singlet, so the space a spin-adapted solver works in is about 7.6 times smaller. No solver enumerates either space: DMRG, selected configuration interaction and SQD each restrict the search differently. The size of the space is not evidence that a quantum computer is faster.</p></div><div><p class="readout-label">Largest subspace diagonalized on this model</p><p class="readout-value">1.0 × 10¹⁰</p><p class="caption">determinants, about one in ${(Math.round(Number(DETERMINANTS) / SQD_SUBSPACE / 1e4) * 1e4).toLocaleString('en-US')} of the Ms = 0 space: the SQD run behind the tracker’s quantum entry (Shirakawa et al., 2025).</p></div></div></div><div class="determinants"><div class="determinant-rows" role="img" aria-label="One randomly drawn configuration: ${ACTIVE_SPACE.alpha} of ${ACTIVE_SPACE.orbitals} orbitals occupied in each spin row."><div class="determinant-row"><span>α</span><div class="cells" data-cells>${seededOccupation(20261024)}</div></div><div class="determinant-row"><span>β</span><div class="cells" data-cells>${seededOccupation(20261025)}</div></div></div><p class="caption">Twice a second, one configuration drawn at random: a lit cell is an occupied orbital, spin-up above, spin-down below.</p></div>`;
  return `<section class="section record-section" id="problem" aria-labelledby="problem-title"><div class="wrap">${sectionHead('problem', '01', 'The problem', `${ACTIVE_SPACE.electrons} electrons in ${ACTIVE_SPACE.orbitals} orbitals`, 'The singlet (S = 0) state of an iron-sulfur cluster whose four iron centres are open-shell. The benchmark fixes its electronic problem in one public file, and its target is a variational upper bound, not the exact energy.')}${instrument('problem', '[Fe₄S₄(SCH₃)₄]²⁻ · schematic, not the pinned geometry, hydrogens omitted', body, 'Schematic illustration. Idealized cubane geometry with methyl groups drawn as carbon only; not the benchmark’s coordinates. The count is the number of determinants with 27 spin-up and 27 spin-down electrons in 36 orbitals, C(36, 27)². Random configurations are drawn for illustration and are not a computed wavefunction.', '<button class="button button-secondary button-small record-motion" type="button" data-motion hidden aria-pressed="false">Pause motion</button>')}</div></section>`;
}

function raceSection() {
  const scales = `<div class="record-scale" role="group" aria-label="Vertical scale" data-race-scales hidden>${RACE_SCALES.map((scale, i) => `<button type="button" data-race-max="${scale.max}" aria-pressed="${i === 0}">${scale.label}</button>`).join('')}</div>`;
  const call = (when, value, cls, text) => `<div><p class="call-when">${when}</p><p class="call-value ${cls}">${value}</p><p class="caption">${text}</p></div>`;
  const body = `<div class="record-figure" data-scroller><svg class="record-chart race-chart" viewBox="0 0 760 400" role="img" aria-label="Posted energies in millihartree above the reference, the lowest published variational bound on the pinned file, November 2025 to April 2026. IBM and RIKEN SQD entry posted ${ENERGIES.quantum.date} at ${GAP.quantum}. TrimCI entries posted ${ENERGIES.trimciBest.date} at the same energy and at ${GAP.trimci}. The reference, Zhai et al., posted ${ENERGIES.reference.date} at zero. GPU DMRG posted ${ENERGIES.legeza.date} at ${GAP.legeza}. The pass line sits ${GAP.bar} above zero; anything at or below it passes." data-race>${raceSVG(RACE_SCALES[0].max)}</svg></div><div class="race-calls">${[
    call(`Posted ${ENERGIES.quantum.date} · quantum hardware`, eh(ENERGIES.quantum.eh), 'is-quantum', `IBM and RIKEN, sample-based quantum diagonalization on 77 qubits, first public as a preprint on 2025-10-31 (Shirakawa et al.), 278 mEh lower than the team’s 2024 result. As posted: 10 hours of quantum processor time and 10 hours on 76,032 Fugaku nodes; the submission and its preprint describe the two phases as overlapping. At IBM’s public pay-as-you-go rate, which starts at US$${IBM_USD_PER_QPU_MINUTE} a minute, the quantum time alone would cost US$${SQD_QPU_USD.toLocaleString('en-US')} or more, over half this test’s US$${BUDGET_USD.toLocaleString('en-US')} ceiling per run, before any Fugaku time.`),
    call(`Posted ${ENERGIES.trimciBest.date} · classical`, eh(ENERGIES.trimciBest.eh), 'is-classical', `TrimCI (University of Wisconsin–Madison), a random-determinant method. As posted: the SQD energy in 15 minutes on a 20-core Apple M1 Ultra, and this one, ${Math.round(TRIMCI_GAIN)} mEh lower, in 14 hours on 1,536 cores.`),
    call(`Posted ${ENERGIES.reference.date} · classical reference`, eh(ENERGIES.reference.eh), 'is-classical', `Spin-adapted DMRG with entanglement-minimized orbitals, Zhai et al., on the pinned file: the lowest published variational bound on it, and zero on this chart. Later, GPU-accelerated DMRG (Legeza et al., ${ENERGIES.legeza.date}) reached ${eh(ENERGIES.legeza.eh)}, ${GAP.legeza} mEh above it, in about 12.6 hours on one DGX B200 node.`),
    call('Pass line', `≤ ${eh(ENERGIES.bar.eh)}`, 'is-bar', `The reference plus ${GAP.bar} mEh (0.0016 Eh, about ${(GAP.bar * KCAL_PER_MILLIHARTREE).toFixed(3)} kcal/mol). Any verified energy at or below it passes. Violema chose this absolute tolerance on this file; it is not a claim of experimental accuracy.`),
  ].join('')}</div>`;
  return `<section class="section record-section" id="race" aria-labelledby="race-title"><div class="wrap">${sectionHead('race', '02', 'Where the field stands', 'Posted energies on one Hamiltonian', `Posted energies for this same Fe₄S₄ problem, measured above the reference: the lowest published variational bound on the pinned file. The 2017 model files list a DMRG value ${GAP.dmrg2017} mEh above it, and the tracker files this instance as a baseline benchmark with no advantage candidate. Lower is a tighter upper bound. The runs did not share a budget, and none is an attempt under this test. Choose Pass line to see the line up close.`)}${instrument('race', 'Posted energies, CAS(54, 36)', body, `As posted, not rerun here. The tracker stores the same Hamiltonian in a different orbital basis, which leaves the energies unchanged, so its entries compare directly; Zhai et al. name the pinned file. Legeza et al. do not name their integral file: that they used the same Hamiltonian is inferred from agreement with results on the pinned file. 1 mEh is a thousandth of a hartree. Marks are not joined: no line implies what was posted between them. Runtimes are as each group reported them, not rerun; none follows this test’s ten-run protocol or budget accounting. The reference is set by rule: the lowest published, non-extrapolated variational upper bound for the S = 0 state on the pinned file, frozen when the test is registered. Lower bounds published after that enter the comparison and do not move the target. It stays provisional until registration confirms the spin sector and the file’s hash. Later entries may exist; this is the record as checked on ${RECORD_CHECKED}. The test itself is about time to reach the pass line.`, scales)}</div></section>`;
}

function evidenceSection() {
  const body = `<div class="record-figure" data-scroller data-scroll-to="615"><svg class="record-chart evidence-chart" viewBox="0 0 1000 372" aria-label="Timeline of 21 results from 2016 to 2026 in five lanes: fault-tolerant estimates, hardware runs, classical results, analyses, and programs. Arcs mark classical answers 12 and 14 days after a hardware result in June 2023, and a matching classical entry 20 days after a quantum preprint in 2025. Select a mark to read it." data-evidence-chart>${evidenceSVG()}</svg></div><div class="evidence-detail" aria-live="polite" data-evidence-detail>${evidenceDetail()}</div>`;
  return `<section class="section record-section" id="evidence" aria-labelledby="evidence-title"><div class="wrap">${sectionHead('evidence', '03', 'How fast the field moves', 'Ten years, in the order results became public', 'Select any mark to read it. Two arcs show how soon classical work was posted after a hardware result: once for a spin model in 2023, once for this Hamiltonian in 2025. The 180-day window exists so a later classical answer still counts.')}${instrument('evidence', 'Evidence time, 2016 to 2026', body, 'Dates are first public versions (preprint or announcement), not journal years. The cost estimates measure different things under different hardware assumptions, so they are placed in time, not plotted against each other. The axis changes scale at 2023. Each mark is an observation; in a full map it would be a claim with its own tier.')}</div></section>`;
}

// Dated readings beside the outcome rule. Each comes from a source the record cites; none is a probability.
function futureReadings() {
  const [first, last] = QUANTUM_GAP_BY_YEAR;
  const cell = (label, value, note) => `<div><dt>${label}</dt><dd><span class="fact-value">${value}</span><span class="fact-note">${note}</span></dd></div>`;
  return `<dl class="record-facts future-readings">${[
    cell('SQD with quantum samples, above the reference', `${first.year}: ${Math.round(first.mEh)} mEh · ${last.year}: ${Math.round(last.mEh)} mEh`, `The lowest non-extrapolated SQD energy from quantum-hardware samples for this model among the record’s sources, against the reference in section 02: the ${first.year} value as Shirakawa et al. report it, the ${last.year} value as the tracker posts it. A smaller gap is closer to this reference. Between the two, hardware, algorithm and classical resources all changed. The pass line sits ${GAP.bar} mEh above the reference.`),
    cell('Classical answer to a hardware result', `2023: ${RESPONSE_DAYS.spin2023} days · 2025: ${RESPONSE_DAYS.fe4s4Preprint2025} days`, `From a hardware result to a classical preprint that answered it: a spin model in 2023, this model in 2025, so two different problems. The 2025 answer reached the tracker ${RESPONSE_DAYS.fe4s4Tracker2025} days after the quantum preprint, as section 03 shows.`),
  ].join('')}</dl><p class="caption future-readings-note">${keepDates('Paper dates and energies checked on 2026-11-05; tracker entries as checked on 2026-10-24. Two points are not a trend.')}</p>`;
}

function futureSection() {
  const { outcome, why } = verdict();
  const option = (name, value, label, checked = false) => `<label class="record-option"><input type="radio" name="${name}" value="${value}" id="${name}-${value}"${checked ? ' checked' : ''}><span>${label}</span></label>`;
  const body = `<div class="record-figure" data-scroller data-scroll-to="568"><svg class="record-chart future-chart" viewBox="0 0 1000 190" role="img" aria-label="Timeline from the record check on ${RECORD_CHECKED} to the judgment on ${CLOCK.judged}. A quantum dossier must be public by ${CLOCK.dossierBy}, then a ${CLOCK.windowDays}-day challenge window runs to the cutoff.">${futureSVG()}</svg></div><div class="outcome-builder"><form class="outcome-controls" data-outcome-form><fieldset disabled data-outcome-fieldset><legend>At the cutoff, taken across every bound dossier, the test</legend>${option('dossier', 'none', 'has no bound dossier: none was complete, eligible and public by the deadline')}${option('dossier', 'fails', 'has only failing bound dossiers: each speed score’s upper bound is below 2.0, or each misses the ten-run rule')}${option('dossier', 'inconclusive', 'has no positive dossier and at least one inconclusive one: bounds span 2.0, a comparator family is missing, or accounting is unresolved')}${option('dossier', 'positive', 'has a positive resolving dossier, selected by the binding rule: ten runs met, speed score’s lower bound at least 2.0', true)}</fieldset><fieldset disabled data-outcome-fieldset data-needs-positive><legend>Independent positive confirmations of the resolving dossier by the cutoff</legend><div class="record-options-inline">${option('confirmations', '0', 'none')}${option('confirmations', '1', 'one', true)}${option('confirmations', '2', 'two or more')}</div></fieldset><fieldset disabled data-outcome-fieldset data-needs-positive><legend>A decisive contradictory reproduction of the resolving dossier exists</legend><div class="record-options-inline">${option('contradiction', 'no', 'no', true)}${option('contradiction', 'yes', 'yes')}</div></fieldset><noscript><p class="caption">Without JavaScript the choices stay fixed; every outcome and its rule is listed beside them.</p></noscript></form><div class="outcome-results"><div class="outcome-verdict" aria-live="polite"><p class="readout-label">On ${CLOCK.judged} the draft rule gives</p><p class="outcome-tier-now" data-outcome-tier>${outcome.tier}</p><p class="caption" data-outcome-why>${why}</p></div><ol class="outcome-list" data-outcome-list>${outcomeList()}</ol></div></div>`;
  return `<section class="section record-section" id="future" aria-labelledby="future-title"><div class="wrap">${sectionHead('future', '04', 'How the future looks', 'The rule for every outcome is written now', 'Two dated readings, and no probabilities yet. A tier is the record’s grade for the claim: it starts at Speculation and moves only on results under this test. Choose what is true at the deadline, and the draft shows the tier its rule would assign. It becomes a commitment only when its final text is registered.')}${futureReadings()}${instrument('future', `Draft outcome rule, to be applied once on ${CLOCK.judged}`, body, 'Draft protocol, not yet registered. It becomes a commitment when its final text is registered; results before that cannot count. The energy margin, budget, run count, speed margin, 180-day window, deadline, independence rules, ceiling rule, price table, singlet tolerance and tier moves are Violema’s policy choices, not field consensus.')}</div></section>`;
}

function ledgerSection() {
  const body = `<div class="ledger-grid"><div class="record-figure" data-scroller data-scroll-end><svg class="record-chart ledger-chart" viewBox="0 0 640 190" role="img" aria-label="Dated events on PsychDoc’s psilocybin evidence map from 2026-07-19 to 2026-10-24, one dot per event, with conclusion changes marked on ${LEDGER.conclusionChanges.join(', ')}.">${ledgerSVG()}</svg></div><div class="ledger-facts"><ul class="ledger-tally"><li>${LEDGER_EVENTS} events</li><li>${LEDGER.revisions} revisions</li><li>${LEDGER.kinds.added} added</li><li>${LEDGER.kinds.restated} restated</li><li>${LEDGER.kinds['sources-changed']} sources changed</li></ul><p class="caption">${LEDGER_EVENTS - LEDGER.recordedAtTheTime} events were reconstructed from the map’s git history; the ${LEDGER.recordedAtTheTime} on 24 October were recorded at the time, for a correction found when two AI reviewers from other providers checked the map’s claims against the papers. The engine’s freeze rules stop a published entry from changing without an event that says so.</p></div></div>`;
  return `<section class="section record-section" id="ledger" aria-labelledby="ledger-title"><div class="wrap">${sectionHead('ledger', '05', 'The ledger behind it', 'The same engine already holds a real map’s history', 'Records like this one sit on a dated event ledger. Here it is on PsychDoc’s psilocybin evidence map: every claim and relation, when it entered, and when its meaning changed.')}${instrument('ledger', 'PsychDoc map events', body, keepDates('Live on psychdoc.ai since 2026-10-26. Counts are from the map’s exported ledger, which matched the live map on 2026-11-05.'))}</div></section>`;
}

// The record's five facts, shared by its own page and the field page's record list.
export function fe4s4Facts() {
  return [
    ['System', '[Fe₄S₄(SCH₃)₄]²⁻', 'CAS(54, 36), one pinned file'],
    ['Pass line', `≤ ${eh(ENERGIES.bar.eh)}`, 'a verified variational upper bound; provisional until registration', 'is-bar'],
    ['The test', 'Speed score ≥ 2', 'the slowest of ten quantum runs is at least twice as fast as the fastest classical run that reaches the line, or than the 168-hour ceiling if qualified classical contenders all miss it, with timing uncertainty counted against the claim'],
    ['The budget', 'US$100,000 and 168 hours', 'ceiling per run, at prices frozen at registration; donated access valued the same way'],
    ['The clock', `<span class="nobr">${CLOCK.dossierBy}</span> → <span class="nobr">${CLOCK.judged}</span>`, 'quantum dossier public by, then judged once'],
  ].map(([label, value, note, cls]) => `<div><dt>${label}</dt><dd><span class="fact-value${cls ? ` ${cls}` : ''}">${value}</span><span class="fact-note">${note}</span></dd></div>`).join('');
}

export const FE4S4_DATASET_URL = '/company-assets/data/fe4s4-benchmark.json';
const FE4S4_PUBLISHED = '2026-10-23';
const FE4S4_MODIFIED = '2026-11-05';
const organizationRef = { '@id': 'https://violema.com/#organization' };
const fe4s4DatasetId = `https://violema.com${FE4S4_RECORD_ROUTE}#dataset`;

export function fe4s4BenchmarkDataset() {
  return {
    schemaVersion: '1.0',
    canonicalUrl: `https://violema.com${FE4S4_RECORD_ROUTE}`,
    overviewUrl: `https://violema.com${FE4S4_ROUTE}`,
    title: FE4S4_TITLE,
    status: 'draft-protocol-not-yet-registered',
    publishedAt: FE4S4_PUBLISHED,
    modifiedAt: FE4S4_MODIFIED,
    checkedAt: RECORD_CHECKED,
    activeSpace: ACTIVE_SPACE,
    determinants: DETERMINANTS.toString(),
    clock: CLOCK,
    energiesHartree: ENERGIES,
    gapsMillihartree: GAP,
    budgetUsd: BUDGET_USD,
    ibmUsdPerQpuMinute: IBM_USD_PER_QPU_MINUTE,
    sqdQpuUsd: SQD_QPU_USD,
    outcomes: OUTCOMES,
    evidenceTimeline: EVIDENCE,
    anchor: ANCHOR,
  };
}

function fe4s4OverviewSchema() {
  const url = `https://violema.com${FE4S4_ROUTE}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ScholarlyArticle',
        '@id': `${url}#article`,
        headline: FE4S4_TITLE,
        description: 'Can a quantum computer beat classical methods on the Fe4S4 benchmark? Compare published energies, ten years of evidence and a proposed test.',
        mainEntityOfPage: url,
        url,
        datePublished: FE4S4_PUBLISHED,
        dateModified: FE4S4_MODIFIED,
        author: organizationRef,
        publisher: organizationRef,
        inLanguage: 'en',
        isBasedOn: fe4s4DatasetId,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://violema.com/' },
          { '@type': 'ListItem', position: 2, name: FIELD.name, item: `https://violema.com${FIELD.route}` },
          { '@type': 'ListItem', position: 3, name: 'Fe4S4 benchmark', item: url },
        ],
      },
    ],
  };
}

function fe4s4RecordSchema() {
  const url = `https://violema.com${FE4S4_RECORD_ROUTE}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ScholarlyArticle',
        '@id': `${url}#article`,
        headline: 'Can quantum assistance halve the time to a verified iron-sulfur benchmark result?',
        description: 'Read the full Fe4S4 iron-sulfur benchmark record, including the quantum advantage claim, draft protocol, outcome rules and evidence timeline.',
        mainEntityOfPage: url,
        url,
        datePublished: FE4S4_PUBLISHED,
        dateModified: FE4S4_MODIFIED,
        author: organizationRef,
        publisher: organizationRef,
        inLanguage: 'en',
        isBasedOn: { '@id': fe4s4DatasetId },
      },
      {
        '@type': 'Dataset',
        '@id': fe4s4DatasetId,
        name: 'Fe4S4 CAS(54,36) quantum advantage benchmark evidence record',
        description: 'Draft committed-test outcome rules, ten-year published energy timeline, active-space parameters, and OpenTimestamps verification manifest for [Fe4S4(SCH3)4]2- (54e, 36o).',
        url,
        datePublished: FE4S4_PUBLISHED,
        dateModified: FE4S4_MODIFIED,
        isAccessibleForFree: true,
        creator: organizationRef,
        publisher: organizationRef,
        keywords: ['Fe4S4', 'iron-sulfur cluster', 'quantum advantage benchmark', 'DMRG', 'TrimCI', 'SQD', 'CAS(54,36)'],
        distribution: [
          { '@type': 'DataDownload', name: 'Fe4S4 benchmark structured record (JSON)', contentUrl: `https://violema.com${FE4S4_DATASET_URL}`, encodingFormat: 'application/json' },
          { '@type': 'DataDownload', name: 'OpenTimestamps release SHA256SUMS manifest', contentUrl: `https://violema.com${ANCHOR.url}${ANCHOR.manifest}`, encodingFormat: 'text/plain' },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://violema.com/' },
          { '@type': 'ListItem', position: 2, name: FIELD.name, item: `https://violema.com${FIELD.route}` },
          { '@type': 'ListItem', position: 3, name: 'Fe4S4 benchmark', item: `https://violema.com${FE4S4_ROUTE}` },
          { '@type': 'ListItem', position: 4, name: 'Full record', item: url },
        ],
      },
    ],
  };
}

export function fe4s4Page() {
  const head = `<section class="page-head record-head ed-field" data-fe4s4><div class="wrap">${breadcrumb(['Fe₄S₄ benchmark', FE4S4_ROUTE])}<div class="ed-split"><div><p class="label">Hypothesis record · Draft protocol, not yet registered</p><h1>${FE4S4_TITLE}</h1><p class="lede">Try the draft speed rule with simulated clocks. Then explore the published energies below. The draft requires registration before any run counts. Earlier results stay outside the test.</p></div>${racePortal()}</div><p class="caption record-status record-amendment">${keepDates(AMENDMENT_NOTE)} <a href="${FE4S4_RECORD_ROUTE}#map-h">Read the record’s history</a></p>${reviewerSought()}<div class="actions"><a class="button button-primary" href="${FE4S4_RECORD_ROUTE}">Read the full record</a><a class="button button-secondary" href="/method/">How the method works</a></div><dl class="instrument record-facts">${fe4s4Facts()}</dl></div></section>`;
  const close = `<section class="section record-close" aria-labelledby="close-title"><div class="wrap"><h2 id="close-title">Rules first, and no probabilities yet.</h2><p class="lede">The outcomes of this test map to tiers written in advance, the way a funder’s prize criteria already work. The historical marks are observations, not tiered claims. Facts are from the hypothesis record, checked against primary sources on ${RECORD_CHECKED}; no domain expert has reviewed it yet.</p><p class="caption record-coi">Cited work includes IBM, RIKEN, Algorithmiq and Cleveland Clinic. IBM and Algorithmiq also sell hardware and software used in that work. That is context, not grounds to exclude anything: the same eligibility and comparison rules apply to every team, and naming an institution is not a claim that anyone there has joined this test. Violema builds evidence records and has a commercial interest in this one being read.</p><div class="actions"><a class="button button-primary" href="${FE4S4_RECORD_ROUTE}">Read the full record</a><a class="button button-secondary" href="/library/fe4s4-protocol/">Protocol summary</a></div></div></section>`;
  return shell(FE4S4_ROUTE, 'Fe₄S₄ benchmark record | Violema', 'Can a quantum computer beat classical methods on the Fe₄S₄ benchmark? Compare published energies, ten years of evidence and a proposed test.', [head, problemSection(), raceSection(), evidenceSection(), futureSection(), ledgerSection(), close].join(''), { ...recordHead, structuredData: fe4s4OverviewSchema() });
}

// What the outside timestamp shows and what it does not, with the files that let a reader check it.
function anchorNote() {
  const { release, files, manifest, manifestSha256, submitted, bitcoinBlock, url, pages } = ANCHOR;
  const recorded = bitcoinBlock ? `, and Bitcoin block ${bitcoinBlock.height.toLocaleString('en-US')} records it as of ${bitcoinBlock.date}` : '; its Bitcoin confirmation was pending when this page was built';
  const record = pages.find(page => page.startsWith('records/fe4s4-benchmark/record/'));
  const link = (href, label) => `<a href="${url}${href}" download>${label}</a>`;
  return `<p class="caption record-status record-anchor"><strong>Timestamped, not registered.</strong> ${keepDates(`This site’s release ${release}, live from 2026-11-05, served this record with Amendment 1. Its manifest lists the SHA-256 hash of each of the release’s ${files} files. On ${submitted} the manifest’s own hash`)}, <code>${manifestSha256}</code>, ${keepDates(`was submitted to OpenTimestamps${recorded}. That shows those files, this record’s text as it then read among them, existed by then. It is not a registration: it does not make the protocol binding, the draft can still change, and the record’s history lists each change.`)} ${link(manifest, 'Manifest')} · ${link(`${manifest}.ots`, 'Timestamp proof')} · ${link(`release/${record}`, 'This record as stamped')} · <a href="${FE4S4_DATASET_URL}" download>Structured data JSON</a></p>`;
}

export function fe4s4RecordPage() {
  const head = `${breadcrumb(['Fe₄S₄ benchmark', FE4S4_ROUTE], ['Full record', FE4S4_RECORD_ROUTE])}<p class="caption record-status">${keepDates('Demo record. Built 2026-10-23, load-bearing facts checked against primary sources 2026-10-24, amended 2026-10-31 and 2026-11-05. The record’s history lists every review and change. Draft protocol, not yet registered.')}</p>${reviewerSought()}<p><a href="${raceURL}">Try the speed rule with simulated clocks ↗</a></p>${anchorNote()}`;
  return shell(FE4S4_RECORD_ROUTE, 'Fe₄S₄ benchmark: full record | Violema', 'Read the full Fe₄S₄ iron–sulfur benchmark record, including the quantum advantage claim, draft protocol, outcome rules and evidence timeline.', `<div class="wrap record-doc-wrap">${head}<article class="record-doc">${recordMarkup}</article></div>`, { ...recordHead, structuredData: fe4s4RecordSchema() });
}
