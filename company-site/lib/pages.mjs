import { deskID } from './editions.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { evidenceMapSection } from './evidence-map.mjs';
import { homeExperience } from './experience.mjs';
import { howItWorksSection, crossFieldSection } from './how-it-works.mjs';
import { howItWorks } from '../data/how-it-works.mjs';
import { packetRevision } from '../data/corpora.mjs';
import { analyticsScript } from './analytics.mjs';
import { legalPolicies, legalUpdatedAt } from './legal.mjs';
import { founderOrcidLink, profileLinks, profiles } from './social.mjs';
import { FIELD, FE4S4_ROUTE, pageFor, recordURL } from './routes.mjs';
import { escapeHTML as e, sourceURL, corpusPanel, intervalFigure, calculateBiasScenario, chartLegend, biasControl, biasExplanation, referenceNote, scenarioSummary, traceSpecimen } from './render.mjs';

const psychdoc = 'https://psychdoc.ai';
const mapBytes = readFileSync(new URL('../data/evidence-map.json', import.meta.url));
export const evidenceMap = JSON.parse(mapBytes);
const evidenceMapHash = createHash('sha256').update(mapBytes).digest('hex');
// Records sit under their field, so the field's link stays marked while a record is open.
const navCurrent = (route, href) => (route === href ? ' aria-current="page"' : href === pageFor(route).field ? ' aria-current="true"' : '');
const nav = (route,href,label) => `<a href="${href}"${navCurrent(route, href)}>${label}</a>`;
const external = '<span class="external-glyph" aria-hidden="true">↗</span>';
const fontFiles = ['instrument-sans-latin-wght-normal.woff2', 'inter-latin-wght-normal.woff2'];

// Pages with evidence interactions preload the modules site.mjs imports, so the bench and the
// replay enhance without a second round trip.
const labModules = ['/company-assets/browser/tabs.mjs', '/company-assets/browser/lab.mjs', '/company-assets/browser/render.mjs', '/company-assets/data/corpora.mjs'];

// The 1200 × 630 share card every page uses (see docs/social-preview.md).
const shareCard = {
  image: '/company-assets/violema-social-hero.jpg',
  ogAlt: 'Violema: Know which conclusions hold. And why. A stone handaxe and glass DNA helix above Earth.',
  twitterAlt: 'Violema scientific evidence systems: a stone handaxe and glass DNA helix above Earth.',
};

// Dates in running text read as "31 December 2027".
export const longDate = iso => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));

function siteOrganizationSchema() {
  const sameAs = [...profiles.filter(p => p.href).map(p => p.href), `${psychdoc}/`];
  return {
    '@context': 'https://schema.org',
    '@type': 'Corporation',
    '@id': 'https://violema.com/#organization',
    name: 'Violema',
    legalName: 'Violema, Inc.',
    url: 'https://violema.com/',
    description: 'Violema is the scientific evidence engine and home of canonical, source-linked decision records for research funders, scientists, and clinical teams.',
    logo: { '@type': 'ImageObject', url: 'https://violema.com/company-assets/violema-icon-96.png', width: 96, height: 96 },
    contactPoint: { '@type': 'ContactPoint', email: 'accounts@violema.com', contactType: 'research inquiries' },
    sameAs,
  };
}

// Indexing and the 404 page's missing canonical come from the page registry; records are articles rather than site pages.
// A page may bring its own 1200 × 630 card (a film shows its still) and one extra JSON-LD object.
function head(route, title, description, { lab = false, ogType = 'website', card = shareCard, structuredData = null } = {}) {
  const { indexable, notFound } = pageFor(route);
  const homeGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': 'https://violema.com/#webpage',
        url: 'https://violema.com/',
        name: 'Scientific decision briefs for research funders | Violema',
        isPartOf: { '@id': 'https://violema.com/#website' },
        primaryImageOfPage: { '@type': 'ImageObject', url: 'https://violema.com/company-assets/violema-social-hero.jpg', width: 1200, height: 630 },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://violema.com/#website',
        url: 'https://violema.com/',
        name: 'Violema',
        inLanguage: 'en',
        publisher: { '@id': 'https://violema.com/#organization' },
      },
    ],
  };
  return [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${e(title)}</title>`,
    `<meta name="description" content="${e(description)}">`,
    `<meta name="robots" content="${indexable ? 'index,follow' : 'noindex,follow'}">`,
    '<meta name="color-scheme" content="light dark">',
    '<meta name="theme-color" content="#F5F6F8">',
    ...(notFound ? [] : [`<link rel="canonical" href="https://violema.com${route}">`]),
    `<script type="application/ld+json">${JSON.stringify(siteOrganizationSchema()).replaceAll('<', '\\u003c')}</script>`,
    `<meta property="og:type" content="${ogType}">`,
    '<meta property="og:site_name" content="Violema">',
    `<meta property="og:title" content="${e(title)}">`,
    `<meta property="og:description" content="${e(description)}">`,
    ...(notFound ? [] : [`<meta property="og:url" content="https://violema.com${route}">`]),
    `<meta property="og:image" content="https://violema.com${card.image}">`,
    `<meta property="og:image:type" content="${card.type || 'image/jpeg'}">`,
    `<meta property="og:image:width" content="${card.width || '1200'}">`,
    `<meta property="og:image:height" content="${card.height || '630'}">`,
    `<meta property="og:image:alt" content="${e(card.ogAlt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${e(title)}">`,
    `<meta name="twitter:description" content="${e(description)}">`,
    `<meta name="twitter:image" content="https://violema.com${card.image}">`,
    `<meta name="twitter:image:alt" content="${e(card.twitterAlt)}">`,
    ...(indexable ? ['<meta name="googlebot" content="max-image-preview:large">'] : []),
    ...(route === '/' ? [`<script type="application/ld+json">${JSON.stringify(homeGraph).replaceAll('<', '\\u003c')}</script>`] : []),
    // JSON-LD is script text, so "<" is escaped to keep it from closing the element.
    ...(structuredData ? [`<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>`] : []),
    '<link rel="alternate" type="application/atom+xml" title="Violema evidence records" href="https://violema.com/feed.xml">',
    '<link rel="icon" href="/favicon.ico" sizes="any">',
    '<link rel="icon" href="/company-assets/violema-icon-96.png" type="image/png" sizes="96x96">',
    ...fontFiles.map(file => `<link rel="preload" href="/company-assets/fonts/${file}" as="font" type="font/woff2" crossorigin>`),
    '<script>try{if(localStorage.getItem("violema-theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}</script>',
    '<link rel="stylesheet" href="/company-assets/site.css">',
    '<link rel="stylesheet" href="/company-assets/appearance.css">',
    ...(['/', '/about/'].includes(route) ? ['<link rel="stylesheet" href="/company-assets/experience.css">'] : []),
    ...(route === '/art/' || route.startsWith('/library/') ? ['<link rel="stylesheet" href="/company-assets/gallery.css">'] : []),
    ...(route === '/' ? ['<link rel="stylesheet" href="/company-assets/observatory.css"><link rel="stylesheet" href="/company-assets/meet.css"><link rel="stylesheet" href="/company-assets/experiments.css"><link rel="stylesheet" href="/company-assets/overlap.css"><link rel="stylesheet" href="/company-assets/alerts.css"><link rel="stylesheet" href="/company-assets/source-check.css"><link rel="stylesheet" href="/company-assets/forecast-time.css">'] : []),
    ...(route === recordURL('fe4s4-protocol') ? ['<link rel="stylesheet" href="/company-assets/quantum.css">'] : []),
    ...(route === recordURL('c-mouse-spines-persist') ? ['<link rel="stylesheet" href="/company-assets/spines.css">'] : []),
    ...(route === recordURL('music-transfer') ? ['<link rel="stylesheet" href="/company-assets/mozart.css">'] : []),
    ...(route === recordURL('c-psiconnect') ? ['<link rel="stylesheet" href="/company-assets/study-visits.css">'] : []),
    ...(route === '/method/' ? ['<link rel="stylesheet" href="/company-assets/diagrams.css">'] : []),
    ...(route.startsWith('/records/') || route.startsWith('/fields/') || route.startsWith('/films/') ? ['<link rel="stylesheet" href="/company-assets/records.css">'] : []),
    ...(route.startsWith('/films/') ? ['<link rel="stylesheet" href="/company-assets/films.css">'] : []),
    ...(['/',FIELD.route,FE4S4_ROUTE].includes(route) ? ['<link rel="stylesheet" href="/company-assets/editions.css">'] : []),
    ...(route === recordURL(deskID) ? ['<link rel="stylesheet" href="/company-assets/press.css">'] : []),
    ...(lab ? labModules : []).map(href => `<link rel="modulepreload" href="${href}">`),
  ].join('');
}

function siteHeader(route) {
  return `<header class="site-header" data-site-header><div class="wrap header-inner"><a class="brand" href="/" aria-label="Violema home"><img class="brand-light" src="/company-assets/violema-logo-744.webp" width="744" height="248" alt="Violema"><img class="brand-dark" src="/company-assets/violema-logo-dark-744.webp" width="744" height="248" alt="Violema" loading="lazy"></a><nav class="primary-nav" id="primary-navigation" aria-label="Main navigation">${nav(route, '/#atlas', 'Library')}${nav(route, '/#interactives', 'Explore cases')}${nav(route, '/#brief', 'Decision briefs')}${nav(route, '/#vision', 'Our vision')}${nav(route, '/method/', 'Method')}${nav(route, '/review/', 'For reviewers')}${nav(route, '/about/', 'About')}<a href="${psychdoc}">PsychDoc.AI ${external}</a></nav><button class="theme-control" type="button" aria-label="Switch to dark mode" title="Switch to dark mode" hidden data-theme-control><svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.9 13.1A9 9 0 0 1 10.9 3.1a9 9 0 1 0 10 10Z"/></svg><svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg></button><button class="mobile-menu-control" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="primary-navigation" hidden data-menu-control><svg class="menu-open-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="menu-close-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div></header>`;
}

function siteFooter() {
  return `<footer class="site-footer"><div class="wrap"><div class="footer-main"><a class="footer-wordmark" href="/">Violema</a><p class="footer-tagline">Scientific conclusions.<br>With their evidence attached.</p><nav class="footer-nav" aria-label="Footer navigation"><a href="/">Home</a><a href="/library/">Evidence library</a><a href="/#brief">Decision briefs</a><a href="/method/">Method</a><a href="/demo/">Evidence lab</a><a href="${FIELD.route}">${FIELD.name} records</a><a href="/review/">For scientific reviewers</a><a href="/about/">About Violema</a><a href="/#briefing">Request a briefing</a></nav></div><div class="footer-meta"><span>Prepared demonstration · independent scientific review pending</span>${founderOrcidLink()}</div><div class="footer-end"><p class="footer-copyright">Copyright 2026 Violema, Inc.</p><ul class="social-list footer-social" aria-label="Social profiles">${profileLinks()}</ul><nav class="footer-legal" aria-label="Legal"><a href="/legal/terms/">Terms of Use</a><a href="/legal/privacy/">Privacy Policy</a></nav></div></div></footer>`;
}

export function shell(route, title, description, content, options = {}) {
  return `<!doctype html><html lang="en"><head>${head(route, title, description, options)}</head><body><a class="skip-link" href="#main">Skip to content</a>${siteHeader(route)}<main id="main"${['/', '/about/'].includes(route) ? ' class="home-experience"' : ''}>${content}</main>${siteFooter()}<script type="module" src="/company-assets/browser/site.mjs"></script>${analyticsScript()}</body></html>`;
}

export function legalPage(slug) {
  const policy = legalPolicies.find(item => item.slug === slug);
  if (!policy) throw new Error(`Unknown website policy: ${slug}`);
  const updatedAt = policy.updatedAt || legalUpdatedAt;
  const effectiveDate = longDate(updatedAt);
  const sections = policy.sections.map(section => `<section id="${e(section.id)}" class="legal-section" aria-labelledby="${e(section.id)}-title"><h2 id="${e(section.id)}-title">${e(section.title)}</h2>${section.html}</section>`).join('');
  return shell(`/legal/${slug}/`, `${policy.title} | Violema`, policy.description, `<article class="wrap legal-document"><nav class="legal-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">${e(policy.title)}</span></nav><header class="legal-heading"><p class="label">Violema, Inc. · Delaware corporation</p><h1>${e(policy.title)}</h1><p class="lede">${e(policy.summary)}</p><p class="caption">Effective date: <time datetime="${e(updatedAt)}">${e(effectiveDate)}</time></p></header><nav class="legal-contents" aria-label="On this page"><p>On this page</p><ol>${policy.sections.map(section => `<li><a href="#${e(section.id)}">${e(section.title)}</a></li>`).join('')}</ol></nav><div class="legal-body">${sections}</div></article>`);
}

// Served by nginx (error_page 404) at any address that matches no page, so every link and asset is root-absolute.
export function notFoundPage() {
  return shell('/404', 'Page not found | Violema', 'This address does not match a page on the Violema scientific website. It may be mistyped, or the page may have moved.', `<article class="wrap legal-document"><header class="legal-heading"><p class="label">Error 404</p><h1>Page not found</h1><p class="lede">This address does not match a page on the Violema website. It may be mistyped, or the page may have moved.</p></header><div class="actions"><a class="button button-primary" href="/">Go to the homepage</a><a class="button button-secondary" href="/method/">Read the method</a></div></article>`);
}

// The six records of the method. Interactive on /method/ so each station inspects its concrete schema and jumps to the section below.
const protocolSteps = [
  ['Source', 'A stable record', 'Every publication, dataset, or analysis script gets a stable identifier, normalized DOI, and locator.', '4 sources in Claim 1 · DOIs normalized · dataset SHA-256 pinned', '#trace', 'Jump to source trace ↓'],
  ['Study', 'The underlying experiment', 'Multiple papers can report on one cohort or trial. Shared authors flag possible overlap. Check the enrollment and controls before counting independent samples.', '12 RCTs in SYPRES · 24 papers from 15 research programs in v2.2', '#how-it-works', 'Jump to independence check ↓'],
  ['Claim', 'What the source supports', 'A plain-language statement of one finding, with its evidence tier and the limit of what it supports.', '23 tiered claims · each linked to its sources', '#trace', 'Inspect a traced claim ↓'],
  ['Assumption', 'What analysis requires', 'When studies are pooled, the analytical choices and potential bias shifts are exposed as interactive controls beside the estimate.', 'Hedges’ g = −0.90 [−1.26, −0.55] · additive shift 0.00 to +0.60', '#assumptions', 'Jump to assumption replay ↓'],
  ['Review', 'What has been checked', 'Separates deterministic code checks and AI-assisted drafts from independent review by domain scientists.', 'Code checks and publisher approval in use · independent review pending', '/review/', 'Open reviewer walkthrough →'],
  ['Version', 'A replayable record', 'Every synthesis and source packet is downloadable as versioned JSON with a cryptographic receipt so changes are auditable.', `psychdoc.json · packet ${packetRevision.version} · SHA-256 pins`, '/demo/#corpus-psychdoc', 'Open the versioned packet →'],
];

export function protocol() {
  return `<div class="protocol-inspector" data-tabs><div class="protocol-inspector-head"><span>Select any station to inspect what it records in the packet</span><span class="caption">6-part evidence schema</span></div><ol class="protocol" data-tablist data-step-sequence data-stage="static" aria-label="Evidence workflow">${protocolSteps.map(([name, text], i) => `<li class="station" role="presentation" data-step><a class="station-tab" href="#protocol-station-${name.toLowerCase()}"><span class="station-number">${String(i + 1).padStart(2, '0')}</span><span class="station-node" aria-hidden="true"></span><strong class="station-name">${name}</strong><span class="station-text">${text}</span></a></li>`).join('')}</ol><div class="protocol-panels">${protocolSteps.map(([name, text, detail, artifact, href, linkLabel], i) => `<section class="protocol-panel" id="protocol-station-${name.toLowerCase()}" aria-labelledby="protocol-station-${name.toLowerCase()}-title"><div class="protocol-panel-main"><p class="label">Station 0${i + 1} · ${name}</p><h2 id="protocol-station-${name.toLowerCase()}-title">${text}.</h2><p>${e(detail)}</p></div><div class="protocol-panel-meta"><div class="method-artifact"><span class="method-artifact-tag">Recorded in the packet</span><code>${e(artifact)}</code></div><a class="text-link" href="${href}">${linkLabel}</a></div></section>`).join('')}</div></div>`;
}

// The review instrument: one packet claim traced to its sources, then the saved interval and bounded replay.
function specimen(corpus, stress) {
  const claim = corpus.claims[0];
  return `<section class="instrument specimen" aria-labelledby="specimen-title"><header class="instrument-head"><h2 id="specimen-title" class="instrument-title">PsychDoc specimen</h2><span class="pill">${e(claim.status)}</span></header>${traceSpecimen(corpus, claim)}<div class="replay" data-bias-root><div class="replay-head"><h3 class="replay-title">Saved estimate and interval</h3>${chartLegend(stress, { withUnit: false })}</div><p class="replay-unit">${e(stress.unit || 'Hedges’ g')}; ${e(stress.direction || 'Negative values favour psilocybin')}</p><div data-interval-chart>${intervalFigure(stress)}</div><div class="replay-grid"><div class="replay-controls">${biasControl(stress, 'review-')}<p class="scenario-result" data-scenario-result aria-live="polite" aria-atomic="true">${scenarioSummary(stress, calculateBiasScenario(stress, 0))}</p></div><div class="replay-notes">${biasExplanation('review-')}${referenceNote}</div></div></div><footer class="instrument-foot"><span>Prepared source packet <code>${e(corpus.sourceVersion)}</code></span><span class="instrument-foot-action">Open the record, inspect the limit <a href="/demo/#corpus-${e(corpus.id)}" aria-label="Inspect the PsychDoc evidence specimen">Inspect</a></span></footer></section>`;
}

// The illustration shows inclusion in the saved primary analysis. Position is a layout choice;
// neither the lines nor their length encode citation, study independence or effect size.
function evidenceHero(corpus, trials) {
  if (!trials || trials.trials.length !== trials.analysis.k) throw new Error('Hero needs exactly primary.k trial records');
  const doiURL = doi => doi.startsWith('https://doi.org/') ? doi : `https://doi.org/${doi}`;
  const records = trials.trials.map((trial, index) => `<li data-trial="${e(trial.id)}" style="--seq:${index}"><a href="${e(trial.dois.length ? doiURL(trial.dois[0]) : '/company-assets/data/sypres-primary-trials.json')}" data-trial-choice="${e(trial.id)}"><span class="record-node" aria-hidden="true"></span><span>${e(trial.study)}</span><span class="record-open" aria-hidden="true">↗</span></a></li>`).join('');
  const trialPanels = trials.trials.map(trial => `<div data-trial-panel="${e(trial.id)}" hidden><p class="label">Included trial record</p><h2 id="trial-title-${e(trial.id)}">${e(trial.study)}</h2><p>One of the 12 trials in the saved primary analysis. The source CSV records ${trial.csvRows} rows for this trial; rows are not independent trials.</p><dl><dt>Registration, as recorded</dt><dd>${e(trial.registration || 'Not recorded')}</dd><dt>Publications recorded for this trial</dt><dd>${trial.dois.length ? `<ul>${trial.dois.map(doi => `<li><a href="${e(doiURL(doi))}">${e(doi)} ↗</a></li>`).join('')}</ul>` : 'None recorded'}</dd></dl><p class="caption">SYPRES depression-psiloctr, version 25.1.2. This panel identifies sources; it does not report a trial-specific effect.</p></div>`).join('');
  const trialDialog = `<dialog class="trial-dialog" data-trial-dialog><form method="dialog"><button type="submit" aria-label="Close trial record">Close <span aria-hidden="true">×</span></button></form>${trialPanels}<a class="text-link" href="/company-assets/data/sypres-primary-trials.json" download>Download all 12 trial records</a></dialog>`;
  const paths = Array.from({ length: trials.trials.length }, (_, i) => {
    const x = 20 + i * 560 / (trials.trials.length - 1);
    return `<path class="assembly-line" pathLength="1" style="--seq:${i}" d="M${x.toFixed(2)} 0 C${x.toFixed(2)} 60 300 42 300 108"/>`;
  }).join('');
  return `<figure class="evidence-hero instrument" aria-labelledby="evidence-hero-title" data-trace-story data-stage="static"><div class="evidence-hero-top"><div class="instrument-title-row"><p id="evidence-hero-title">Every conclusion has a history.</p><button class="trace-playback" type="button" data-playback hidden>Play trace</button></div><span class="caption">PsychDoc.AI / saved primary analysis</span></div><div class="source-assembly"><p class="assembly-label">The ${trials.trials.length} included trial records <span class="assembly-instruction">Select one to inspect ↗</span></p><ul class="trial-records" aria-label="Trials included in the saved primary analysis">${records}</ul><svg class="assembly-convergence" viewBox="0 0 600 112" aria-hidden="true" focusable="false">${paths}<circle cx="300" cy="108" r="4"/></svg><div class="assembly-claim"><p class="assembly-label">One inspectable claim</p><p class="assembly-claim-text">${e(corpus.claims[0].text)}</p><p class="assembly-limit">${e(corpus.claims[0].caveat)}</p></div></div><figcaption class="evidence-hero-caption"><span>SYPRES depression-psiloctr, version 25.1.2. Lines show inclusion in this saved analysis.</span><a href="/review/#review-specimen">Follow the evidence</a></figcaption>${trialDialog}</figure>`;
}

export function homePage(corpora, stress, trials) {
  const corpus = corpora.find(item => item.id === stress.corpusId);
  return shell('/', 'Scientific decision briefs for research funders | Violema', 'Do two papers represent independent studies? See how Violema traces the evidence behind a funding decision and what a scoped decision brief includes.', homeExperience({
    corpora: presentedCorpora(corpora),
    hero: evidenceHero(corpus, trials),
    map: evidenceMapSection(evidenceMap, evidenceMapHash),
    mapData: evidenceMap,
  }));
}

export function reviewPage(corpora, stress) {
  const corpus = corpora.find(c => c.id === stress.corpusId);
  return shell('/review/', 'Scientific review | Violema', 'Physicians and researchers can trace a PsychDoc claim to its sources, test an assumption and see where animal evidence stops short of human evidence.', [
    `<section class="page-head review-head"><div class="wrap"><p class="label">For physicians and researchers</p><h1>Help us find<br>where the reasoning breaks.</h1><p class="lede">A first look at Violema through PsychDoc, our first scientific application. Start with one claim, follow the evidence, and challenge the interpretation.</p><div class="review-intro"><p>Allow about 15 minutes. The goal is to identify corrections and useful next questions. Independent source and method review is still open.</p><a class="button button-primary" href="#review-specimen">Start with the claim</a></div></div></section>`,
    `<section class="section" id="review-specimen" aria-labelledby="review-walkthrough-title"><div class="wrap review-layout"><div class="review-guide"><h2 id="review-walkthrough-title">A short review path.</h2><ol class="review-steps"><li><h3>Read the claim and its limit</h3><p>The saved result pools mixed trial populations and controls. Read what it does and does not establish before considering its practical meaning.</p><a href="/demo/#claim-psychdoc-primary">Open Claim 1 in the evidence lab</a></li><li><h3>Check the source record</h3><p>Follow the dataset, saved analysis, published meta-analysis and author code. Check population, comparator, endpoint and time window against the original sources.</p><a href="/company-assets/data/sypres-primary-trials.json" download>Download the 12 trial records</a></li><li><h3>Challenge an assumption</h3><p>Move the assumed additive shift. The estimate and both interval endpoints move together; no model is refitted and no actual bias is estimated.</p><a href="${psychdoc}/#stress">Inspect the canonical analysis ${external}</a></li><li><h3>Check what transfers to humans</h3><p>Compare the scope of the mechanistic evidence with the clinical claims. Use the animal and human study labels, then inspect the original paper.</p><a href="#animal-human-scope">Review the animal / human boundary</a></li></ol></div>${specimen(corpus, stress)}</div></section>`,
    `<section class="section" id="animal-human-scope" aria-labelledby="scope-title"><div class="wrap review-scope"><div><p class="label">Scope matters</p><h2 id="scope-title">Animal findings.<br>Human conclusions.</h2></div><div><p class="lede">A finding outside one comparison is not absent from the literature.</p><p>PsychDoc’s “Where the evidence stops” comparison does not currently include animal findings. Its study-type controls highlight matching evidence in that comparison; they do not search the whole research record.</p><p>A separate PsychDoc evidence page includes a mouse finding from Shao et al. (2021). Review that claim in its own experimental context before connecting it to a human mechanism or clinical outcome.</p><div class="link-row"><a class="text-link" href="${psychdoc}/#chain">Inspect the comparison ${external}</a><a class="text-link" href="${psychdoc}/evidence/psilocybin-rewiring#c-mouse-spines-persist">Inspect the mouse finding ${external}</a></div></div></div></section>`,
    `<section class="section" aria-labelledby="review-questions-title"><div class="wrap split"><div><p class="label">What would improve this</p><h2 id="review-questions-title">Five questions<br>for your review.</h2><p class="lede">A specific correction is more useful than a general endorsement.</p></div><ol class="review-questions"><li><h3>Does the claim match its source?</h3><p>Flag the exact wording that overstates, omits or misrepresents a finding. Include the publication and passage when possible.</p></li><li><h3>Which differences should block a comparison?</h3><p>Identify populations, controls, endpoints, timing or repeated samples that need to be distinguished more clearly.</p></li><li><h3>Is the assumption replay easy to misread?</h3><p>Point out where an assumed shift might look like a measured bias, a newly fitted result or a clinical threshold.</p></li><li><h3>Where does the animal-to-human inference go too far?</h3><p>Name the missing evidence or experimental condition required to support that step.</p></li><li><h3>What real research decision would this help?</h3><p>Suggest one question you would use it for, the minimum evidence needed, and what would make you return to the record.</p></li></ol></div></section>`,
    `<section class="section" aria-labelledby="review-next-title"><div class="wrap review-next"><div><h2 id="review-next-title">Bring the correction.<br>We will keep the trail.</h2><p>Identify the claim, cite your source and tell us what you would change and why.</p><p><a class="text-link" href="/?intent=correction&amp;topic=PsychDoc%20review%20example#briefing">Suggest a correction →</a></p><p class="small">Please use published research and general workflow examples. Do not include patient information. The correction form is on the homepage.</p></div><div><p class="label">The broader method</p><h3>How the record is built.</h3><p>Sources, claims, assumptions and review status, step by step.</p><a class="text-link" href="/method/">Read the Violema method</a></div></div></section>`,
  ].join(''), { lab: true });
}

export function methodPage(corpora,stress) {
  const c=corpora.find(c=>c.id==='psychdoc');
  return shell('/method/','Scientific evidence method | Violema','See how a scientific evidence system links claims to source records, study conditions, assumptions, review status, and versioned packets.',[
    `<section class="page-head"><div class="wrap split"><div><p class="label">The method</p><h1>A conclusion should<br>show its working.</h1></div><p class="lede page-lede">Sources, studies, claims, and assumptions have different jobs. Keeping them distinct makes it possible to see where evidence ends and interpretation begins.</p></div></section>`,
    `<section class="protocol-band"><div class="wrap">${protocol()}<p class="small protocol-note">This is the organizing workflow. The prepared demonstration uses source records selected by hand; it does not automate every step.</p></div></section>`,
    `<section class="section" id="scientific-evidence-system" aria-labelledby="scientific-evidence-system-title"><div class="wrap split"><div><p class="label">Scientific evidence systems</p><h2 id="scientific-evidence-system-title">What is a scientific evidence system?</h2></div><div><p class="lede">It is a versioned record of how a scientific claim was assembled and what that claim can support.</p><p>For each conclusion, the record keeps its source material, study context, analytical choices, stated limits, and review status close enough to inspect. A reviewer can follow a claim back to its sources and see when an interpretation extends beyond them.</p><p>Violema’s prepared PsychDoc packet demonstrates parts of this approach with inputs selected by hand. It does not establish that every input has received independent scientific review or that the same analysis works across fields.</p><a class="text-link" href="/demo/">Inspect the prepared example <span aria-hidden="true">→</span></a></div></div></section>`,
    howItWorksSection(howItWorks),
    crossFieldSection(howItWorks),
    `<section class="method-row" id="trace" aria-labelledby="trace-title"><div class="wrap method-grid"><div class="method-copy"><p class="label">Trace</p><h2 id="trace-title">Count studies carefully.<br>Keep reports connected.</h2><p>A new publication may describe a new experiment, a follow-up, or an existing sample. These are different kinds of evidence.</p><p>The current packet preserves explicit source-to-claim links. Reviewed study and sample relationships are a development priority. Shared authors alone do not establish shared participants or independence.</p><a class="text-link" href="/demo/">Follow a source-linked claim</a></div><div class="instrument method-specimen"><div class="instrument-head"><p class="instrument-title">Example from the prepared packet</p><span class="pill">${e(c.claims[0].status)}</span></div>${traceSpecimen(c, c.claims[0], { limitLabel: 'Limit recorded beside the claim' })}</div></div></section>`,
    `<section class="method-row" id="assumptions" aria-labelledby="assumptions-title"><div class="wrap method-grid"><div class="method-copy"><p class="label">Challenge</p><h2 id="assumptions-title">Make the assumption<br>part of the result.</h2><p>A result can be precise under one set of choices and fragile under another. The interface should show which choice changed and which conclusion it affects.</p><p>In this preview, the PsychDoc control replays an assumed additive bias shift against a saved result. It does not estimate actual bias, refit a model, or assign a probability that a claim is true.</p><a class="text-link" href="/demo/#corpus-psychdoc">Replay the saved analysis</a></div><div class="instrument method-specimen"><div class="instrument-head"><p class="instrument-title">A bounded demonstration</p><span class="caption">${e(stress.unit || 'Hedges’ g')}</span></div><div class="replay" data-bias-root>${chartLegend(stress, { withUnit: false })}<div data-interval-chart>${intervalFigure(stress)}</div><p class="caption">${e(stress.direction)}. The original interval is retained and translated with the assumed shift.</p>${biasControl(stress, 'method-')}<p class="scenario-result" data-scenario-result aria-live="polite" aria-atomic="true">${scenarioSummary(stress, calculateBiasScenario(stress, 0))}</p>${biasExplanation('method-')}${referenceNote}</div><div class="instrument-foot"><span class="pill">${e(stress.reviewStatus)}</span></div></div></div></section>`,
    `<section class="section" aria-labelledby="capability-title"><div class="wrap split"><div><h2 id="capability-title">What exists.<br>What comes next.</h2><p class="lede">The interface is only useful if its status is as inspectable as its sources.</p></div><div class="capabilities"><div class="capability"><span class="pill pill-filled">In this preview</span><p>A manually prepared source packet, claim-source links, condition comparison, versioned downloads, and a bounded saved-analysis replay.</p></div><div class="capability"><span class="pill">Review pending</span><p>Independent verification of scientific inputs and methods. A clear presentation is not evidence that this review has happened.</p></div><div class="capability"><span class="pill">Development</span><p>Reviewed study/sample relationships, source-linked assumption boundaries, and evidence-change impact. These are directions, not shipped guarantees.</p></div></div></div></section>`,
    `<section class="section closing" aria-labelledby="closing-title"><div class="wrap split"><h2 id="closing-title">Inspect the record.</h2><div class="split-body"><p class="lede">Follow each claim to its sources and see where the evidence stops.</p><div class="actions"><a class="button button-primary" href="/demo/">Open the evidence lab</a></div></div></div></section>`,
  ].join(''), { lab: true });
}

// The materials packet stopped being presented on 2026-11-08. It is still built, downloadable and covered by the check
// receipt, unchanged, as dated history; that receipt pins data/corpora.mjs by hash, so the choice is made here.
const unpresented = new Set(['perovskite-stability']);
export const presentedCorpora = corpora => corpora.filter(corpus => !unpresented.has(corpus.id));

export function demoPage(corpora,stress) {
  const shown = presentedCorpora(corpora);
  const segments = shown.map(c => `<a class="segment" href="#corpus-${e(c.id)}" data-corpus-choice="${e(c.id)}"><span class="segment-indicator" aria-hidden="true"></span><span class="segment-text"><span class="segment-domain">${e(c.domain)}</span><strong>${e(c.title)}</strong></span></a>`).join('');
  const datasetSchema = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': 'https://violema.com/demo/#dataset',
    name: 'Violema PsychDoc prepared scientific evidence corpus',
    description: 'Hand-selected source-linked evidence packet with claims, linked publications, study conditions, interpretation limits, and pinned SYPRES primary trial records.',
    url: 'https://violema.com/demo/',
    version: packetRevision.version,
    datePublished: packetRevision.selectedAt,
    dateModified: packetRevision.revisedAt,
    isAccessibleForFree: true,
    creator: { '@id': 'https://violema.com/#organization' },
    publisher: { '@id': 'https://violema.com/#organization' },
    isBasedOn: 'https://doi.org/10.5281/zenodo.17657950',
    keywords: ['psilocybin', 'depression trials', 'SYPRES', 'scientific evidence packet', 'meta-analysis'],
    distribution: [
      { '@type': 'DataDownload', name: 'PsychDoc prepared evidence packet', contentUrl: 'https://violema.com/company-assets/data/psychdoc.json', encodingFormat: 'application/json' },
      { '@type': 'DataDownload', name: 'SYPRES primary trial records', contentUrl: 'https://violema.com/company-assets/data/sypres-primary-trials.json', encodingFormat: 'application/json' },
      { '@type': 'DataDownload', name: 'Pinned Stage B analysis snapshot', contentUrl: 'https://violema.com/company-assets/data/stage-b-snapshot.json', encodingFormat: 'application/json' },
    ],
  };
  return shell('/demo/','Scientific evidence examples | Violema','Inspect a prepared scientific evidence packet: a source-linked PsychDoc analysis with visible limits and review status.',[
    `<section class="page-head demo-head"><div class="wrap split"><div><p class="label">Evidence lab</p><h1>Open the record.</h1><p class="lede">One research question. Inspect its sources, its claims, and the limits between them.</p></div><div class="prepared-note"><p class="status-line"><span><strong>Prepared source packets</strong> Sources and claims selected by hand. No live ingestion.<br>Scientific review remains pending.</span></p></div></div></section>`,
    `<div class="wrap lab-toolbar">${shown.length > 1 ? `<nav class="segmented corpus-switch" data-corpus-switch aria-label="Choose a research corpus">${segments}</nav>` : ''}<button class="button button-secondary reset-button" type="button" data-reset hidden>Reset demo <span aria-hidden="true">↺</span></button></div>`,
    '<div class="visually-hidden" data-announcement role="status" aria-live="polite"></div>',
    '<noscript><p class="wrap no-js-note">JavaScript is off. The prepared packet and all its claims are shown below; source links and packet downloads remain available. The bias control requires JavaScript.</p></noscript>',
    `<div class="wrap lab-content">${shown.map(c=>corpusPanel(c,stress,packetRevision)).join('')}</div>`,
    `<section class="wrap demo-closing" aria-label="Scope of this demonstration"><p>This demonstration supports inspection and expert criticism. It is not clinical guidance, a comprehensive literature review, or a claim of validated analysis across arbitrary corpora.</p><div class="demo-closing-links"><a class="text-link" href="/method/">Understand the method</a><a class="text-link" href="${FIELD.route}">See the committed-test records</a></div></section>`,
  ].join(''), { lab: true, structuredData: datasetSchema });
}

export function aboutPage() {
  const accountabilityLayers = [
    ['layer-code', 'Layer 01 · Code', 'Deterministic trace', 'A weekly scan follows citations from seed papers. Shared authors flag possible overlap. Independence requires checking participants and controls. The published SYPRES analysis was re-run in R and matched to four decimals.', 'Counts on the trust panel are computed by code, not written by hand.', '/method/#how-it-works', 'Inspect the weekly pipeline'],
    ['layer-gate', 'Layer 02 · Gate', 'AI draft + human gate', 'AI models assist with candidate search, screening proposals against written rules, and drafting claims. Nothing is published until the publisher approves the change.', 'AI is never credited as an author or a reviewer. An automated stress test is not peer review.', 'https://psychdoc.ai/policies/ai-use', 'Read the AI use policy'],
    ['layer-review', 'Layer 03 · Review', 'Independent domain review', 'External clinical trialists, pharmacologists, and methodologists can inspect the downloadable packet and send specific corrections.', 'The scientific editor position is open. Until it is filled, no synthesis claims scientific sign-off.', '/review/', 'Open the reviewer walkthrough'],
  ];

  const accountabilityInstrument = `<figure class="instrument about-accountability-instrument" data-tabs aria-labelledby="about-dossier-title">
    <div class="evidence-hero-top">
      <div class="instrument-title-row">
        <p id="about-dossier-title">Three layers of scientific accountability.</p>
        <span class="pill">Violema, Inc.</span>
      </div>
      <span class="caption">Delaware C-Corporation · Headquartered in Chicago, Illinois</span>
    </div>
    <div class="source-assembly about-dossier-body">
      <div class="about-telemetry-grid" aria-label="Corpus counts">
        <div class="about-telemetry-cell">
          <span class="about-telemetry-value">01</span>
          <span class="about-telemetry-label">Prepared corpus</span>
          <small>Psychedelic medicine</small>
        </div>
        <div class="about-telemetry-cell">
          <span class="about-telemetry-value">24</span>
          <span class="about-telemetry-label">Source papers in the snapshot</span>
          <small>October 24, 2026 · version 2.2</small>
        </div>
        <div class="about-telemetry-cell">
          <span class="about-telemetry-value">23</span>
          <span class="about-telemetry-label">Tiered claims</span>
          <small>Each tiered and linked to its sources</small>
        </div>
        <div class="about-telemetry-cell">
          <span class="about-telemetry-value">15</span>
          <span class="about-telemetry-label">Research programs</span>
          <small>Grouped by shared authors</small>
        </div>
      </div>
      <p class="assembly-label">How each claim is checked · <span>Select a layer to read its rule</span></p>
      <nav class="about-layer-tabs" data-tablist aria-label="Select accountability layer">
        ${accountabilityLayers.map(([id, tag, title]) => `<a class="about-layer-tab" href="#${id}"><span class="about-layer-tag">${tag}</span><strong>${title}</strong></a>`).join('')}
      </nav>
      <div class="about-layer-panels">
        ${accountabilityLayers.map(([id, tag, title, body, invariant, href, linkLabel]) => `<section class="about-layer-panel" id="${id}" aria-labelledby="${id}-heading">
          <div class="about-layer-panel-head">
            <span class="about-layer-badge">${tag}</span>
            <h3 id="${id}-heading">${title}</h3>
          </div>
          <p class="about-layer-body">${e(body)}</p>
          <p class="about-layer-invariant"><strong>Verification rule:</strong> ${e(invariant)}</p>
          <a class="about-layer-link" href="${href}">${linkLabel}${href.startsWith('http') ? ` ${external}` : ''}</a>
        </section>`).join('')}
      </div>
    </div>
    <figcaption class="evidence-hero-caption">
      <span>Money buys speed and priority, never conclusions.</span>
      <a href="${psychdoc}/policies/editorial">Editorial firewall ${external}</a>
    </figcaption>
  </figure>`;

  const companyGuide = `<div class="evidence-guide" data-tabs>
    <div class="guide-topline"><span>Violema, Inc. · Corporate &amp; operating charter</span><span class="record-status">Current</span></div>
    <nav class="guide-tabs" data-tablist aria-label="Explore how Violema operates">
      <a href="#charter-problem"><span>01</span> The bottleneck</a>
      <a href="#charter-divisions"><span>02</span> Division model</a>
      <a href="#charter-firewall"><span>03</span> Editorial firewall</a>
    </nav>
    <div class="guide-panels">
      <section id="charter-problem" aria-labelledby="charter-problem-heading">
        <p class="label">Why traditional evidence reviews fall behind</p>
        <h3 id="charter-problem-heading">$141,195 and 67 weeks per systematic review.</h3>
        <p class="guide-claim">A drug developer, clinical trial team, research fund, or journal editor needs an answer this quarter. By the time a traditional review lands, new trials have changed the picture, so teams fall back on abstracts and press releases.</p>
        <div class="guide-boundary">
          <strong>What Violema replaces</strong>
          <p>Instead of a static PDF summary that hides disagreements, Violema builds a living, claim-by-claim record that shows which claims hold, why they hold that tier, and what new evidence would change them. Benchmarks: Michelson &amp; Reuter (Contemp Clin Trials Commun, 2019); Borah et al. (BMJ Open, 2017).</p>
        </div>
        <a class="text-link" href="/demo/">Open the evidence lab</a>
      </section>
      <section id="charter-divisions" aria-labelledby="charter-divisions-heading">
        <p class="label">One core engine · field-specific products</p>
        <h3 id="charter-divisions-heading">Violema is the engine. Each division serves one field.</h3>
        <ul class="guide-sources">
          <li><details open><summary><strong>PsychDoc.AI · Psychedelic medicine (Live)</strong><span aria-hidden="true">+</span></summary><p>Our first operating division. Tracks psychedelic neuroscience and clinical trials claim by claim, starting with psilocybin neuroplasticity and depression meta-analysis stress testing.</p><a href="${psychdoc}">Explore PsychDoc.AI ${external}</a></details></li>
          <li><details><summary><strong>${FIELD.name} · Committed-test records (Draft)</strong><span aria-hidden="true">+</span></summary><p>Records that set the problem, the budget and the rule for every outcome before any result counts, so quantum and classical methods are judged on the same terms. The first, an iron-sulfur chemistry benchmark, is a draft protocol, not yet registered.</p><a href="${FIELD.route}">Open the quantum advantage field</a></details></li>
          <li><details><summary><strong>Research integrity · Peer-review verification (Exploring)</strong><span aria-hidden="true">+</span></summary><p>Pre-publication claim and citation verification tools for academic peer reviewers, journals, and university research integrity offices.</p><a href="/method/#cross-field">See the cross-field plan</a></details></li>
        </ul>
        <p class="caption">Each product stays focused on its own field’s literature, while Violema, Inc. maintains the shared verification engine.</p>
      </section>
      <section id="charter-firewall" aria-labelledby="charter-firewall-heading">
        <p class="label">How Violema makes money without compromising conclusions</p>
        <h3 id="charter-firewall-heading">Free to read. Paid to commission.</h3>
        <p class="guide-claim">Public living syntheses are free for researchers, clinicians, and the press. Drug developers, R&amp;D teams, and university trial groups can commission a synthesis on their own question. Research funders can start with a <a href="/#brief">scoped decision brief</a>.</p>
        <div class="guide-boundary">
          <strong>Three firewall rules</strong>
          <p>1. Sponsors choose the research question, never the tier or the conclusion. 2. A sponsor never edits, approves or previews conclusions before the scientific editor signs them off. 3. Every commissioned review is published within six months of delivery, with its funder named.</p>
        </div>
        <a class="text-link" href="${psychdoc}/policies/editorial">Read the full editorial policy ${external}</a>
      </section>
    </div>
    <div class="guide-foot"><span>Violema, Inc. holds no equity, options, or advisory roles in any drug developer.</span><a href="/company-assets/data/psychdoc.json" download>Download sample packet</a></div>
  </div>`;

  const corporateDirectory = `<section class="experience-chapter about-directory-section" id="about-connect" aria-labelledby="about-closing-title">
    <div class="wrap">
      <div class="chapter-heading">
        <p class="chapter-label"><span aria-hidden="true">03</span>Work with Violema</p>
        <h2 id="about-closing-title">Direct paths into the record<span>.</span></h2>
        <p class="lede">Whether you are commissioning a custom synthesis for an R&amp;D program, auditing a claim as a domain specialist, or verifying corporate policies, start directly below.</p>
      </div>
      <div class="about-directory-grid">
        <article class="about-directory-card">
          <p class="label">For R&amp;D, Clinical &amp; Investment Teams</p>
          <h3>Commission a synthesis or briefing</h3>
          <p>Commission a synthesis on a target, indication, or compound, or request a briefing on our existing corpora.</p>
          <a class="button button-primary" href="/#briefing">Request a briefing</a>
        </article>
        <article class="about-directory-card">
          <p class="label">For Trialists, Physicians &amp; Methodologists</p>
          <h3>Check the science</h3>
          <p>Take the 15-minute walkthrough, inspect the primary sources and the saved replay, and send specific corrections.</p>
          <a class="button button-secondary" href="/review/">Open reviewer walkthrough</a>
        </article>
        <article class="about-directory-card">
          <p class="label">Corporate &amp; Legal Record</p>
          <h3>Violema, Inc.</h3>
          <dl class="about-corp-facts">
            <div><dt>Entity</dt><dd>Delaware C-Corporation</dd></div>
            <div><dt>Headquarters</dt><dd>Chicago, Illinois</dd></div>
            <div><dt>Clinical workspace</dt><dd><a href="${psychdoc}">PsychDoc.AI ${external}</a></dd></div><div><dt>Second field</dt><dd><a href="${FIELD.route}">${FIELD.name} records</a></dd></div>
            <div><dt>Canonical records</dt><dd><a href="/records/fe4s4-benchmark/record/">Fe₄S₄ full record</a> · <a href="/films/zero-babies/">Zero Babies film</a></dd></div>
            <div><dt>Accounts</dt><dd><a href="mailto:accounts@violema.com">accounts@violema.com</a></dd></div>
            <div><dt>Governance</dt><dd><a href="${psychdoc}/policies/editorial">Editorial Policy ${external}</a> · <a href="/legal/terms/">Terms</a> · <a href="/legal/privacy/">Privacy</a></dd></div>
          </dl>
        </article>
      </div>
    </div>
  </section>`;

  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': 'https://violema.com/about/#webpage',
    url: 'https://violema.com/about/',
    name: 'Company charter and scientific governance | Violema',
    mainEntity: { '@id': 'https://violema.com/#organization' },
    publisher: { '@id': 'https://violema.com/#organization' },
    inLanguage: 'en',
  };

  return shell('/about/', 'Company charter and scientific governance | Violema', 'The charter, governance, and open evidence engine behind Violema, Inc.: canonical research records powering PsychDoc.AI and quantum benchmarks.', [
    `<section class="experience-chapter chapter-method" id="company" aria-labelledby="company-title"><div class="wrap"><p class="chapter-label"><span aria-hidden="true">01</span>The company &amp; charter</p><div class="about-company-layout"><div class="about-company-left"><h1 id="company-title">One evidence engine.<br>Built for contested science.</h1><h2 class="visually-hidden">Charter and accountability layers</h2><p class="lede">When a scientific field moves fast and papers disagree, a paragraph summary hides the exact details a decision depends on. Violema is the evidence engine and home of canonical records, while PsychDoc.AI is its clinical workspace that links back to these records for its sources.</p>${companyGuide}</div><div class="about-company-right">${accountabilityInstrument}</div></div></div></section>`,
    `<section class="experience-chapter chapter-applications" id="about-applications" aria-labelledby="about-applications-title"><div class="wrap"><div class="chapter-heading"><p class="chapter-label"><span aria-hidden="true">02</span>Divisions &amp; roadmap</p><h2 id="about-applications-title">Focused products.<br>Shared verification.</h2><p class="lede">Each Violema division serves one scientific community, while canonical evidence records and governance stay on violema.com. PsychDoc.AI is the clinical workspace that links back to Violema for its sources.</p></div><article class="product-feature" aria-labelledby="about-psychdoc-title"><div class="product-identity"><p class="label">First division · Clinical workspace</p><h3 id="about-psychdoc-title" class="product-logo"><span class="visually-hidden">PsychDoc.AI</span><img class="psychdoc-logo-light" src="/company-assets/psychdoc-wordmark-light.svg" width="1774" height="372" alt="PsychDoc.AI"><img class="psychdoc-logo-dark" src="/company-assets/psychdoc-wordmark-dark.svg" width="1774" height="372" alt="PsychDoc.AI" loading="lazy" decoding="async"></h3><p class="product-tagline">Psychedelic research, claim by claim.</p><p>Living public syntheses, interactive bias stress tests, molecule-to-clinic evidence chains, and commissioned reviews for drug developers, investors, and academic trial teams.</p><a class="button button-primary" href="${psychdoc}">Open PsychDoc.AI ${external}</a><p class="caption">October 24, 2026 snapshot · 24 papers grouped into 15 research programs.</p></div><div class="product-paths"><p class="label">Live capabilities on PsychDoc.AI</p><a href="${psychdoc}/evidence/psilocybin-rewiring"><span><strong>Living synthesis dossier</strong><small>Does one dose of psilocybin rewire the brain? Read the current claims and their sources.</small></span>${external}</a><a href="${psychdoc}/#stress"><span><strong>Interactive bias stress test</strong><small>SYPRES 2026 meta-analysis reproduced to four decimals. Set an assumed bias and see where each claim stops holding.</small></span>${external}</a><a href="${psychdoc}/#chain"><span><strong>Molecule-to-clinic chain</strong><small>Psilocybin alongside GH001 and SPL026, showing every published link and every unstudied gap.</small></span>${external}</a></div></article><article class="materials-feature" aria-labelledby="about-quantum-title"><div><p class="label">Second field · draft records</p><h3 id="about-quantum-title">${FIELD.name}</h3><span class="example-label">Draft protocol, not yet registered</span></div><div><h4>An iron-sulfur benchmark with the goalposts set in advance</h4><p>One molecule, one fixed Hamiltonian, one budget and a rule for every outcome, written before any result counts. Classical methods compete for the same target under the same ceilings, and they can win.</p><p class="small">No domain expert has reviewed it yet. No team has agreed to take part.</p><a class="text-link" href="${FIELD.route}">Open the quantum advantage field</a> · <a class="text-link" href="/records/fe4s4-benchmark/record/">Read the full record</a></div></article></div></section>`,
    corporateDirectory,
  ].join(''), { lab: true, structuredData: aboutSchema });
}

