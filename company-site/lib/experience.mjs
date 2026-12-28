import { editions, raceURL, trialURL } from './editions.mjs';
import { introduction, presenterLink, heroGuide } from './meet.mjs';
import { observatory } from './observatory.mjs';
import { twoClasses } from './challenge.mjs';
import { experiments } from './experiments.mjs';
import { atlas } from './atlas.mjs';
import { briefingForm } from './briefing.mjs';
import { escapeHTML as e, sourceURL } from './render.mjs';
import { ZERO_BABIES } from '../data/films.mjs';
import { filmAssetBase, FIELD, FE4S4_ROUTE, ZERO_BABIES_ROUTE } from './routes.mjs';

const arrow = '<span aria-hidden="true">↗</span>';
const chapterLabel = (number, text) => `<p class="chapter-label"><span aria-hidden="true">${number}</span>${text}</p>`;

function guidedEvidence(corpus) {
  const claim = corpus.claims[0];
  const sources = claim.sourceIds.map(id => corpus.sources.find(source => source.id === id));
  return `<div class="evidence-guide" data-tabs>
    <div class="guide-topline"><span>PsychDoc.AI / saved primary analysis</span><span class="record-status">Prepared record</span></div>
    <nav class="guide-tabs" data-tablist aria-label="Follow one conclusion">
      <a href="#guide-claim"><span>01</span> The claim</a>
      <a href="#guide-sources"><span>02</span> The sources</a>
      <a href="#guide-limits"><span>03</span> The limits</a>
    </nav>
    <div class="guide-panels">
      <section id="guide-claim" aria-labelledby="guide-claim-heading"><p class="label">What the saved analysis reports</p><h3 id="guide-claim-heading">A result you can trace.</h3><p class="guide-claim">${e(claim.text)}</p><p class="guide-boundary">${e(claim.caveat)}</p><a class="text-link" href="/review/#review-specimen">Inspect the saved analysis ${arrow}</a></section>
      <section id="guide-sources" aria-labelledby="guide-sources-heading"><p class="label">The records behind this claim</p><h3 id="guide-sources-heading">Every link has a destination.</h3><ul class="guide-sources">${sources.map(source => `<li><details><summary>${e(source.title)}<span aria-hidden="true">+</span></summary><p>${e(source.locator)}</p><a href="${sourceURL(source.url)}">Open source ${arrow}</a></details></li>`).join('')}</ul><p class="caption">Recorded source membership, not a claim that these records are independent studies.</p></section>
      <section id="guide-limits" aria-labelledby="guide-limits-heading"><p class="label">Where interpretation stops</p><h3 id="guide-limits-heading">The boundary belongs beside the result.</h3><p class="guide-claim">${e(claim.caveat)}</p><div class="guide-boundary"><strong>What if an assumption changes?</strong><p>The review walkthrough lets you impose an additive shift on the saved estimate and interval. The shift is assumed, not measured; no model is refitted.</p></div><a class="text-link" href="/review/#review-specimen">Explore the assumption ${arrow}</a></section>
    </div>
    <div class="guide-foot"><span>${e(claim.status)}</span><a href="/company-assets/data/psychdoc.json" download>Download the record ${arrow}</a></div>
  </div>`;
}

function methodExplorer(corpus) {
  const steps = [
    ['Source', 'Start with a record.', 'Keep the publication, dataset or saved analysis attached to the claim. A source link gives the reader somewhere to check.', '/method/#trace', 'Inspect source tracing', 'Recorded in packet', '4 primary sources · DOI, dataset & author R code pinned by SHA-256'],
    ['Study', 'Keep the experiment in view.', 'Population, comparator, endpoint and time window determine what a result can support. Shared wording does not make two experiments equivalent.', '/demo/#corpus-psychdoc', 'Inspect the recorded conditions', 'Recorded in packet', '12 trials in the saved primary analysis · conditions recorded per study'],
    ['Claim', 'Say what the evidence supports.', 'Read the claim alongside its stated scope and supporting records. Separate an author-reported finding from a broader interpretation.', '/method/#trace', 'Follow a claim', 'Recorded in packet', 'Hedges’ g = −0.90 (−1.26 to −0.55) paired directly with its boundary caveat'],
    ['Assumption', 'Make the consequential choice visible.', 'Explore a declared assumption in the saved analysis. An assumed shift is not a measurement of bias or a new fitted result.', '/review/#review-specimen', 'Explore the assumption', 'Interactive control', 'Additive shift +0.00 to +0.60 g · tests exactly where the interval crosses 0.00'],
    ['Review', 'Show what still needs checking.', corpus.reviewStatus + '. A visible record invites scrutiny; it does not stand in for independent scientific validation.', '/review/', 'Open the reviewer walkthrough', 'Verification status', '15-minute walkthrough for trialists and methodologists'],
    ['Version', 'Keep a record of the record.', 'The downloadable packet preserves its sources, claims and version. Return to the same prepared evidence when a question or interpretation changes.', '/company-assets/data/psychdoc.json', 'Download this packet', 'Immutable snapshot', `psychdoc.json · ${corpus.sourceVersion}`],
  ];
  return `<div class="method-explorer" data-tabs data-method-explorer data-step-sequence data-stage="static"><div class="method-controls"><span>Select a step to inspect its part of the record.</span></div><nav class="method-stations" data-tablist aria-label="Explore the evidence method">${steps.map(([name], i) => `<a data-step href="#method-${name.toLowerCase()}"><span class="method-number">0${i + 1}</span><span class="method-dot" aria-hidden="true"></span><strong>${name}</strong></a>`).join('')}</nav><div class="method-panels">${steps.map(([name, title, body, href, label, tag, detail], i) => `<section id="method-${name.toLowerCase()}" aria-labelledby="method-${name.toLowerCase()}-heading"><div><p class="label">Step 0${i + 1} · ${name}</p><h3 id="method-${name.toLowerCase()}-heading">${title}</h3><div class="method-artifact"><span class="method-artifact-tag">${e(tag)}</span><code>${e(detail)}</code></div></div><div><p>${e(body)}</p><a class="text-link" href="${href}">${label} ${arrow}</a></div></section>`).join('')}</div></div>`;
}

function heroArtwork() {
  const base = '/company-assets/violema-hero/';
  return `<div class="violema-hero-art" aria-hidden="true" data-hero-art>
    <div class="vha-atmosphere"></div>
    <div class="vha-network"><img class="vha-theme-light" src="${base}evidence-network-light.svg" width="1200" height="900" alt="A network of connected evidence points"><img class="vha-theme-dark" src="${base}evidence-network-dark.svg" width="1200" height="900" alt="A network of connected evidence points"></div>
    <div class="vha-diagrams"><img class="vha-theme-light" src="${base}scientific-diagrams-light.svg" width="1200" height="900" alt="Geometric diagrams and scientific notation"><img class="vha-theme-dark" src="${base}scientific-diagrams-dark.svg" width="1200" height="900" alt="Geometric diagrams and scientific notation"></div>
    <div class="vha-earth"><img class="vha-theme-light" src="${base}earth-horizon-light.webp" fetchpriority="high" width="1600" height="900" alt="The curve of Earth seen from space"><img class="vha-theme-dark" src="${base}earth-horizon-dark.webp" fetchpriority="high" width="1600" height="900" alt="The curve of Earth seen from space"></div>
    <div class="vha-dna"><img src="${base}dna-glass.webp" width="1024" height="1536" alt="A translucent DNA double helix" decoding="async"></div>
    <div class="vha-handaxe"><img src="${base}handaxe-concept.webp" width="1024" height="1536" alt="A stone hand axe" decoding="async"></div>
    <svg class="vha-orbit" viewBox="0 0 500 650" fill="none" xmlns="http://www.w3.org/2000/svg"><g stroke="currentColor" stroke-width=".7"><ellipse cx="250" cy="310" rx="190" ry="255"/><ellipse cx="250" cy="310" rx="145" ry="255" transform="rotate(28 250 310)"/><path d="M250 25v580M35 310h430M80 100l340 420M60 470L420 130" stroke-dasharray="2 5"/><path d="M70 200l180-145 175 170-38 295-220 35L70 200Z"/></g><g fill="currentColor"><circle cx="250" cy="55" r="3"/><circle cx="70" cy="200" r="4"/><circle cx="425" cy="225" r="3"/><circle cx="167" cy="555" r="5"/></g></svg>
    <div class="vha-formula vha-formula-bayes"><span>P(H | E) =</span><span class="vha-fraction"><span>P(E | H) P(H)</span><span>P(E)</span></span></div>
    <div class="vha-formula vha-formula-interval">θ̂ ± 1.96 · SE(θ̂)</div>
    <svg class="vha-wave" viewBox="0 0 180 90" fill="none"><path d="M8 5v70h164M8 43h164" stroke="currentColor" stroke-width=".6"/><path d="M8 48l8-4 5 8 7-15 4 23 7-35 5 21 6-9 6 28 5-50 7 34 7-10 6 18 7-31 7 23 5-14 7 21 8-10 6 6 6-12 8 17 7-9 10 5" stroke="currentColor" stroke-width="1"/><path d="M30 72v6m25-6v6m25-6v6m25-6v6m25-6v6m25-6v6" stroke="currentColor"/></svg>
    <span class="vha-node vha-node-one"></span><span class="vha-node vha-node-two"></span><span class="vha-node vha-node-three"></span>
    <span class="vha-label vha-label-claim">Claim</span><span class="vha-label vha-label-source">Source</span><span class="vha-label vha-label-evidence">Evidence</span>
  </div>`;
}

function decisionBrief() {
  // The approved fee is supplied at build time. The scope page owns the commercial terms.
  const fee = process.env.VIOLEMA_BRIEF_FEE;
  return `<section class="experience-chapter decision-brief" id="brief" aria-labelledby="brief-title" data-chapter>
    <div class="wrap decision-grid">
      <div>
        ${chapterLabel('02', 'Decision briefs')}
        <h2 id="brief-title">One question for your next funding decision.</h2>
        <p class="lede">Bring a claim and the date your committee meets. We’ll discuss what the published evidence can resolve in time.</p>
        <p class="brief-price">${fee ? e(fee) + ' · ' : ''}One question</p>
        <p class="brief-disclosure">We publish the brief and audit file within six months of delivery, naming the funder. Sponsors choose the question. The scientist decides what the evidence supports.</p>
        <div class="actions"><a class="button button-primary" href="#briefing" data-discuss>Discuss a brief ↓</a><a class="text-link" href="https://psychdoc.ai/research-briefings#scoped-brief">Full scope and pricing ${arrow}</a></div>
      </div>
      <div class="brief-contents">
        <h3>What your committee receives</h3>
        <dl>
          <dt>A 150-word answer</dt><dd>Up to six pages explain the supporting studies, uncertainty and the finding that would change the answer.</dd>
          <dt>An audit spreadsheet</dt><dd>Trace the numbers to the sources, see which studies overlap and inspect exclusions and gaps.</dd>
          <dt>Independent scientific sign-off</dt><dd>Before you sign, we name the scientist and disclose conflicts. That scientist must approve the conclusions before delivery.</dd>
          <dt>A 45-minute briefing</dt><dd>Discuss the implications with your team. A new decision or later update requires separate scope.</dd>
        </dl>
      </div>
    </div>
  </section>`;
}

function visionChapter() {
  const film = ZERO_BABIES;
  const base = filmAssetBase(film);
  const cut = film.media.cuts.find(cut => cut.id === 'wide');
  // Use the checked script's start times for both playback and the accompanying source notes.
  const scenes = [
    ['Hook', 'Claim', 'The opening dramatizes a popular belief about Mozart. What did the original experiment actually test?', 'lines', 'Read the script'],
    ['The study', 'Study', 'The researchers tested 36 college students on spatial tasks. They ran no delayed retest.', 'source-1', '1993 paper'],
    ['The claim travels', 'Policy', 'Georgia’s governor requested funds. The report leaves open whether the state approved or spent the money.', 'source-3', '1998 report'],
    ['Callback', 'Scale', 'The study involved 36 students. The proposal covered about 100,000 new parents per year.', 'record', 'Compare the groups'],
    ['Why now', 'Why now', 'The closing argument is Violema’s. Follow the original claim through four dated entries and six sources.', 'sources', 'Check the sources'],
  ].map(([beat, label, note, anchor, link]) => ({
    at: film.lines.find(line => line.beat === beat).at, label, note, anchor, link,
  }));
  return `<section class="experience-chapter vision" id="vision" aria-labelledby="vision-title" data-chapter>
    <div class="wrap decision-grid">
      <div>
        ${chapterLabel('03', 'Our vision')}
        <h2 id="vision-title">What if every claim came with its history?</h2>
        <p class="lede">A study tested college students. Five years later, a governor proposed sending music to newborns. How did a finding travel that far?</p>
        <p>We’re building a shared record of scientific claims so the next reviewer can see the original evidence, where it applies and what has changed.</p>
        <a class="text-link" href="/library/music-transfer/">Explore the Mozart effect timeline ${arrow}</a>
      </div>
      <figure class="vision-film" data-vision-film>
        <figcaption><strong>${e(film.title)}</strong><span>${film.runtime} seconds${film.status === 'draft' ? ' · Screening mix' : ''}</span></figcaption>
        <video controls playsinline preload="none" width="${cut.width}" height="${cut.height}" poster="${base}${cut.poster}" aria-label="${e(film.title)}">
          <source src="${base}${cut.file}" type="video/mp4">
          <track kind="captions" src="${base}${film.media.captions}" srclang="en" label="English" default>
        </video>
        <div class="scene-list" role="group" aria-label="Play from a scene" hidden>
          ${scenes.map(({ at, label }) => `<button type="button" data-at="${at}"><span>0:${String(Math.round(at)).padStart(2, '0')}</span>${label}</button>`).join('')}
        </div>
        <div class="scene-notes" hidden>
          ${scenes.map(({ note, anchor, link }) => `<p>${note} <a href="${ZERO_BABIES_ROUTE}#${anchor}">${link} ${arrow}</a></p>`).join('')}
        </div>
        <a class="text-link" href="${ZERO_BABIES_ROUTE}">Open the film, transcript and sources ${arrow}</a>
        <small>Generated scenes · Original score and sound design</small>
      </figure>
    </div>
  </section>`;
}

export function homeExperience({ corpora, hero, map, mapData }) {
  const corpus = corpora.find(item => item.id === 'psychdoc');
  return [
    `<section class="hero experience-hero" id="overview" aria-labelledby="hero-title" data-chapter><div class="wrap hero-grid"><div class="hero-scene"><div class="hero-copy"><p class="label hero-category"><span class="category-dot" aria-hidden="true"></span>Scientific evidence systems</p><h1 id="hero-title"><span class="hero-headline-line">Know which</span> <span class="hero-headline-line">conclusions hold.</span><span class="hero-headline-line hero-headline-accent">And why.</span></h1><p class="lede">Violema connects scientific claims to their sources, makes consequential assumptions visible, and keeps the record open to review.</p><div class="actions"><a class="button button-primary" href="#example">Follow the evidence <span aria-hidden="true">↓</span></a><a class="button button-secondary" href="#briefing">Request a briefing <span aria-hidden="true">↓</span></a></div></div>${heroArtwork()}${heroGuide()}<div class="hero-family"><p>One method. Many applications.</p><a class="hero-product-link" href="https://psychdoc.ai" aria-label="Explore PsychDoc.AI, our first application"><span class="hero-product-identity"><img class="psychdoc-logo-light" src="/company-assets/psychdoc-wordmark-light.svg" width="1774" height="372" alt="PsychDoc.AI"><img class="psychdoc-logo-dark" src="/company-assets/psychdoc-wordmark-dark.svg" width="1774" height="372" alt="PsychDoc.AI"><span class="hero-product-caption">Our first application.</span></span>${arrow}</a><a class="hero-product-link hero-field-link" href="${FIELD.route}"><span class="hero-product-identity"><span class="hero-field-name">${FIELD.name} records</span><span class="hero-product-caption">Draft protocol, not yet registered.<br>Fe₄S₄ benchmark.</span></span>${arrow}</a></div></div>${hero}</div><div class="wrap hero-endnote"><span>Scientific conclusions. With their evidence attached.</span><a href="#example">Take a closer look <span aria-hidden="true">↓</span></a></div></section>`,
    `<nav class="chapter-nav" id="start" aria-label="On this page"><div class="wrap">
      ${presenterLink()}
      <a href="#example"><span class="case-icon" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 28 28" fill="none"><path d="M5 8Q12 8 14 14T23 20M5 20Q12 20 14 14T23 8" stroke="currentColor"/><circle cx="5" cy="8" r="2" fill="#e4c4ff"/><circle cx="5" cy="20" r="2" fill="#ffba7e"/><circle cx="14" cy="14" r="2.5" fill="white"/><circle cx="23" cy="8" r="2" fill="#ffba7e"/><circle cx="23" cy="20" r="2" fill="#e4c4ff"/></svg></span>Evidence Lab</a>
      <a href="${raceURL}"><img width="40" height="40" alt="Iron–sulfur cluster" aria-hidden="true" src="/company-assets/plates/computing-small.webp">Quantum race</a>
      <a href="${trialURL}"><img width="40" height="40" alt="A face made of violet beads" aria-hidden="true" src="/company-assets/plates/health-small.webp">Trial outcomes</a>
      <a class="two-link" href="#challenge"><img width="40" height="40" loading="lazy" alt="Footprint cast" aria-hidden="true" src="/company-assets/bisti-thumb.webp">Two classes</a>
      <details><summary>All sections</summary><div>
        <a href="#interactives">Explore cases</a><a href="#brief">Decision brief</a><a href="#vision">Vision</a>
        <a href="#experiments">Experiments</a><a href="#atlas">Industries</a><a href="#evidence">Evidence</a>
        <a href="#method">Method</a><a href="#applications">Fields</a><a href="#connect">Contact</a>
      </div></details>
    </div></nav>`,
    introduction(),
    observatory(),
    editions(),
    decisionBrief(),
    visionChapter(),
    twoClasses(),
    experiments(),
    atlas(mapData,corpora),
    `<section class="experience-chapter chapter-evidence" id="evidence" aria-labelledby="evidence-title" data-chapter><div class="wrap"><div class="chapter-grid"><div class="chapter-intro">${chapterLabel('04', 'Evidence in action')}<h2 id="evidence-title">What did the pooled analysis find?</h2><p class="lede">This separate PsychDoc example combines 12 trials. Explore the saved estimate, its sources and its limits.</p><p class="chapter-aside"><a href="/demo/">Compare research packets ${arrow}</a></p><a class="text-link map-jump" href="#evidence-map">Explore the evidence map <span aria-hidden="true">↓</span></a><a class="text-link map-jump skip-map" href="#method">Skip to the method ↓</a></div>${guidedEvidence(corpus)}</div><div class="full-map" id="full-map">${map}</div></div></section>`,
    `<section class="experience-chapter chapter-method" id="method" aria-labelledby="protocol-title" data-chapter><div class="wrap"><div class="chapter-heading">${chapterLabel('05', 'The method')}<h2 id="protocol-title">Keep the reasoning<br>close to the evidence.</h2><p class="lede">From the original source to the version you can revisit. Each part stays open to inspection.</p></div>${methodExplorer(corpus)}<div class="chapter-bottomline"><span>A paper is a source. A conclusion is a chain of reasoning.</span><a class="text-link" href="/method/#scientific-evidence-system">How a scientific evidence system works ${arrow}</a></div></div></section>`,
    `<section class="experience-chapter chapter-applications" id="applications" aria-labelledby="applications-title" data-chapter><div class="wrap"><div class="chapter-heading">${chapterLabel('06', 'Fields')}<h2 id="applications-title">Different fields. Different tests.</h2><p class="lede">In psychedelic research, the question is who took part. In quantum chemistry, it’s which classical method sets the bar. Each field needs its own standard of evidence.</p></div><article class="product-feature" aria-labelledby="application-title"><div class="product-identity"><p class="label">First application</p><h3 id="application-title" class="product-logo"><img class="psychdoc-logo-light" src="/company-assets/psychdoc-wordmark-light.svg" width="1774" height="372" alt="PsychDoc.AI"><img class="psychdoc-logo-dark" src="/company-assets/psychdoc-wordmark-dark.svg" width="1774" height="372" alt="PsychDoc.AI"></h3><p class="product-tagline">From molecule to clinic.</p><p>Explore a source-linked map of psychedelic research and a saved statistical analysis.</p><a class="button button-primary" href="https://psychdoc.ai">Explore PsychDoc.AI ${arrow}</a><p class="caption">Prepared evidence, open to independent scientific review.</p></div><div class="product-paths"><p class="label">Inside PsychDoc.AI</p><a href="https://psychdoc.ai/evidence/psilocybin-rewiring/map"><span><strong>Follow the connections</strong><small>Move between papers, claims and authored relationships.</small></span>${arrow}</a><a href="https://psychdoc.ai/#chain"><span><strong>Keep populations distinct</strong><small>Inspect what was studied, and where the evidence stops.</small></span>${arrow}</a><a href="https://psychdoc.ai/#stress"><span><strong>Challenge an assumption</strong><small>Explore the sensitivity of a saved result.</small></span>${arrow}</a></div></article><article class="materials-feature" aria-labelledby="quantum-title"><div><p class="label">Quantum chemistry</p><h3 id="quantum-title">${FIELD.name}</h3><span class="example-label">Draft protocol, not yet registered</span></div><div><h4>Does a quantum computer beat the best classical methods on a fixed problem?</h4><p>Records in this field set the problem, the budget and the rule for every outcome before any result counts. The first is an iron-sulfur chemistry benchmark, and classical methods compete for the same target.</p><p class="small">No domain expert has reviewed it yet. No team has agreed to take part.</p><div class="example-links"><a class="text-link" href="${raceURL}">Run the quantum race ${arrow}</a><a class="text-link" href="${FIELD.route}">Explore the quantum advantage records ${arrow}</a><a class="text-link" href="${FE4S4_ROUTE}">Open the Fe₄S₄ record ${arrow}</a></div></div></article></div></section>`,
    `<section class="experience-chapter chapter-connect" id="connect" aria-labelledby="closing-title" data-chapter><div class="wrap"><div class="connect-heading">${chapterLabel('07', 'Start a conversation')}<h2 id="closing-title">What decision are you facing<span>?</span></h2><p class="lede">Tell us the claim and your decision date. We’ll use them to discuss scope, review and timing.</p></div>${briefingForm()}<p class="connect-review"><a class="text-link" href="/review/">Here to review the science? ${arrow}</a></p><figure class="closing-evidence"><div class="closing-evidence-art" aria-hidden="true"><svg viewBox="0 0 360 190" fill="none"><path class="closing-path" d="M60 96C105 96 105 76 155 76S239 108 292 86"/><path class="closing-signal" d="M60 96C105 96 105 76 155 76S239 108 292 86"/></svg><img class="closing-observe" src="/company-assets/violema-hero/observe-microscope.webp" width="1254" height="1254" alt="Microscope" loading="lazy"><img class="closing-record" src="/company-assets/violema-hero/record-document.webp" width="1254" height="1254" alt="Research document" loading="lazy"><img class="closing-revisit" src="/company-assets/violema-hero/revisit-network.webp" width="1254" height="1254" alt="Connected research findings" loading="lazy"><div class="closing-stages"><span>Observe</span><span>Record</span><span>Revisit</span></div></div><figcaption>From observation to a traceable record.</figcaption></figure></div></section>`,
  ].join('');
}
