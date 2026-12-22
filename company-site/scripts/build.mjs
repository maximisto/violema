import { mkdir, writeFile, copyFile, readFile, cp, rm, access, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { corpora, stressTest, packetRevision } from '../data/corpora.mjs';
import { forecasts } from '../lib/questions.mjs';
import { subject, recordDescriptions } from '../lib/library.mjs';
import { recordURL } from '../lib/routes.mjs';
import { galleryPages } from '../lib/gallery.mjs';
import { evidenceMap, presentedCorpora, homePage, methodPage, demoPage, reviewPage, aboutPage, legalPage, notFoundPage } from '../lib/pages.mjs';
import { fe4s4Page, fe4s4RecordPage, fe4s4BenchmarkDataset } from '../lib/records.mjs';
import { legalPolicies, legalUpdatedAt } from '../lib/legal.mjs';
import { revisions } from '../lib/evidence-map.mjs';
import { studyNotes } from '../lib/study-notes.mjs';
import { fieldPage } from '../lib/fields.mjs';
import { filmPage, filmCaptions, filmAssetBase } from '../lib/films.mjs';
import { ZERO_BABIES, HISTORY, FILMS } from '../data/films.mjs';
import { PAGES, FIELD, FE4S4_ROUTE, FE4S4_RECORD_ROUTE, ZERO_BABIES_ROUTE } from '../lib/routes.mjs';
import { exportCorpora } from './export-corpora.mjs';
import { checkTrials } from './export-trials.mjs';
import { checkFilmMedia, stageFilmMedia } from './film-media.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const assets = join(root, 'assets');

// Self-hosted fonts owned by company-site (see README "Fonts").
const fontFiles = [
  ['fonts/instrument-sans-latin-wght-normal.woff2', 'fonts/instrument-sans-latin-wght-normal.woff2'],
  ['fonts/inter-latin-wght-normal.woff2', 'fonts/inter-latin-wght-normal.woff2'],
  ['fonts/LICENSE-instrument-sans.txt', 'fonts/LICENSE-instrument-sans.txt'],
  ['fonts/LICENSE-inter.txt', 'fonts/LICENSE-inter.txt'],
];
// The owner-approved scientific logo and icon, copied unchanged from company-site/brand/.
const logoFiles = [
  ['violema-restored-type-20261010.png', 'violema-logo.png'],
  ['violema-dark-bk-logo-20261015.png', 'violema-logo-dark.png'],
  ['violema-fine-neck-icon-20261010.png', 'violema-icon.png'],
  // Small copies derived from the masters above (README, "Brand images"); pages load these, and the
  // three full-size files stay published for anything outside the site that points at them.
  ['violema-logo-744.webp', 'violema-logo-744.webp'],
  ['violema-logo-dark-744.webp', 'violema-logo-dark-744.webp'],
  ['violema-icon-96.png', 'violema-icon-96.png'],
  ['psychdoc-wordmark-light.svg', 'psychdoc-wordmark-light.svg'],
  ['psychdoc-wordmark-dark.svg', 'psychdoc-wordmark-dark.svg'],
];
// Former-client marks for the About page, copied unchanged from purpleorange.ai's founder strip (assets/brand/founder/).
const clientLogoFiles = ['unilever.svg', 'wrigley.svg', 'nestle.svg'];

await exportCorpora(undefined, { check: true });
// Trial records must match primary.studies; with SYPRES_CSV set they are also re-derived from the pinned CSV.
const trials = await checkTrials({ csv: process.env.SYPRES_CSV });
// Film media sit outside git, pinned in data/films.mjs (README, "Films"). Checked before the old dist is cleared:
// a file that differs from its pin always fails; a missing one fails unless VIOLEMA_SKIP_FILM_MEDIA=1.
const mediaChecks = await Promise.all(FILMS.map(film => checkFilmMedia(film)));
const skipFilmMedia = process.env.VIOLEMA_SKIP_FILM_MEDIA === '1';
for (const filmMedia of mediaChecks) if (filmMedia.missing.length && !skipFilmMedia) throw new Error(`Film media missing from ${filmMedia.from}: ${filmMedia.missing.join(', ')}. Put the pinned files there or set VIOLEMA_MEDIA_DIR (README, "Films"). VIOLEMA_SKIP_FILM_MEDIA=1 builds without them; the film page then has no video.`);
// Only the generated company-site directory is removed; application output is separate.
await rm(dist, { recursive: true, force: true });
for (const directory of ['company-assets/browser', 'company-assets/data', 'company-assets/fonts', 'company-assets/clients']) {
  await mkdir(join(dist, directory), { recursive: true });
}
// One renderer per registered page; the registry in lib/routes.mjs gives each page its file and whether it is indexed.
await cp(join(assets,'plates'),join(dist,'company-assets/plates'),{recursive:true});
const rendered = new Map([
  ['/', homePage(corpora, stressTest, trials)],
  ['/method/', methodPage(corpora, stressTest)],
  ['/demo/', demoPage(corpora, stressTest)],
  ['/review/', reviewPage(corpora, stressTest)],
  ['/about/', aboutPage()],
  ['/legal/terms/', legalPage('terms')],
  ['/legal/privacy/', legalPage('privacy')],
  ...galleryPages(evidenceMap,presentedCorpora(corpora)),
  ['/404', notFoundPage()],
  // The field and its hypothesis records: public, indexed and listed in the sitemap and llms.txt below.
  [FIELD.route, fieldPage()],
  [FE4S4_ROUTE, fe4s4Page()],
  [FE4S4_RECORD_ROUTE, fe4s4RecordPage()],
  // Film 01 and its record: public, indexed and listed in the sitemap and llms.txt below.
  [ZERO_BABIES_ROUTE, filmPage(ZERO_BABIES, ZERO_BABIES_ROUTE)],
]);
// The shell refuses an unregistered route, so the only gap left is a registered page with no renderer.
const unrendered = PAGES.filter(page => !rendered.has(page.route)).map(page => page.route);
if (unrendered.length) throw new Error(`Registered pages with no renderer: ${unrendered.join(', ')}`);
for (const { route, file } of PAGES) {
  await mkdir(dirname(join(dist, file)), { recursive: true });
  await writeFile(join(dist, file), rendered.get(route));
}
for (const [source, destination] of [
  ['browser/editions.css', 'company-assets/editions.css'],
  ['browser/press.css', 'company-assets/press.css'],
  ['browser/press.mjs', 'company-assets/browser/press.mjs'],
  ['browser/quantum.css', 'company-assets/quantum.css'],
  ['browser/quantum.mjs', 'company-assets/browser/quantum.mjs'],
  ['lib/quantum-score.mjs', 'company-assets/browser/quantum-score.mjs'],
  ['browser/orbit.mjs', 'company-assets/browser/orbit.mjs'],
  ['browser/spines.css', 'company-assets/spines.css'],
  ['browser/spines.mjs', 'company-assets/browser/spines.mjs'],
  ['browser/mozart.css', 'company-assets/mozart.css'],
  ['browser/mozart.mjs', 'company-assets/browser/mozart.mjs'],
  ['browser/film-claim.mjs', 'company-assets/browser/film-claim.mjs'],
  ['browser/gallery.mjs', 'company-assets/browser/gallery.mjs'],
  ['browser/gallery.css', 'company-assets/gallery.css'],
  ['browser/study-visits.css', 'company-assets/study-visits.css'],
  ['browser/study-visits.mjs', 'company-assets/browser/study-visits.mjs'],
  ['browser/portrait.mjs', 'company-assets/browser/portrait.mjs'],
  ['browser/observatory.mjs', 'company-assets/browser/observatory.mjs'],
  ['lib/storm.mjs', 'company-assets/browser/storm.mjs'],
  ['browser/experiments.css', 'company-assets/experiments.css'],
  ['browser/experiments.mjs', 'company-assets/browser/experiments.mjs'],
  ['browser/summary.mjs', 'company-assets/browser/summary.mjs'],
  ['browser/alerts.css', 'company-assets/alerts.css'],
  ['browser/alerts.mjs', 'company-assets/browser/alerts.mjs'],
  ['browser/comparisons.mjs', 'company-assets/browser/comparisons.mjs'],
  ['browser/source-check.css', 'company-assets/source-check.css'],
  ['browser/source-check.mjs', 'company-assets/browser/source-check.mjs'],
  ['browser/forecast-time.css', 'company-assets/forecast-time.css'],
  ['browser/forecast-time.mjs', 'company-assets/browser/forecast-time.mjs'],
  ['browser/walker.mjs', 'company-assets/browser/walker.mjs'],
  ['browser/overlap.css', 'company-assets/overlap.css'],
  ['browser/overlap.mjs', 'company-assets/browser/overlap.mjs'],
  ['browser/meet.css', 'company-assets/meet.css'],
  ['browser/light.mjs', 'company-assets/browser/light.mjs'],
  ['browser/meet.mjs', 'company-assets/browser/meet.mjs'],
  ['browser/observatory.css', 'company-assets/observatory.css'],
  ['lib/questions.mjs', 'company-assets/browser/questions.mjs'],
  ['lib/chain.mjs', 'company-assets/browser/chain.mjs'],
  ['browser/collections.mjs', 'company-assets/browser/collections.mjs'],
  ['browser/atlas.mjs', 'company-assets/browser/atlas.mjs'],
  ['browser/site.css', 'company-assets/site.css'],
  ['browser/appearance.css', 'company-assets/appearance.css'],
  ['browser/experience.css', 'company-assets/experience.css'],
  ['browser/experience.mjs', 'company-assets/browser/experience.mjs'],
  ['browser/playback.mjs', 'company-assets/browser/playback.mjs'],
  ['browser/diagrams.mjs', 'company-assets/browser/diagrams.mjs'],
  ['browser/diagrams.css', 'company-assets/diagrams.css'],
  ['browser/records.css', 'company-assets/records.css'],
  ['browser/films.css', 'company-assets/films.css'],
  ['browser/film.mjs', 'company-assets/browser/film.mjs'],
  ['browser/fe4s4.mjs', 'company-assets/browser/fe4s4.mjs'],
  ['lib/fe4s4-figures.mjs', 'company-assets/browser/fe4s4-figures.mjs'],
  ['browser/site.mjs', 'company-assets/browser/site.mjs'],
  ['browser/analytics.mjs', 'company-assets/browser/analytics.mjs'],
  ['browser/tabs.mjs', 'company-assets/browser/tabs.mjs'],
  ['browser/briefing.mjs', 'company-assets/browser/briefing.mjs'],
  ['browser/lab.mjs', 'company-assets/browser/lab.mjs'],
  ['browser/evidence-map.mjs', 'company-assets/browser/evidence-map.mjs'],
  ['lib/evidence-map.mjs', 'company-assets/browser/evidence-map-render.mjs'],
  ['lib/render.mjs', 'company-assets/browser/render.mjs'],
  ['data/corpora.mjs', 'company-assets/data/corpora.mjs'],
]) await copyFile(join(root, source), join(dist, destination));
for (const corpus of corpora) {
  const packet = join(root, 'data', `${corpus.id}.json`);
  // Missing exported provenance packets fail the build rather than create an unversioned fallback.
  await access(packet);
  await copyFile(packet, join(dist, 'company-assets/data', `${corpus.id}.json`));
}
for (const name of ['provenance.md', 'stage-b-snapshot.json', 'portability-receipt.json', 'sypres-primary-trials.json', 'evidence-map.json']) {
  await copyFile(join(root, 'data', name), join(dist, 'company-assets/data', name));
}
// Machine-readable Fe4S4 benchmark dataset derived from lib/fe4s4-figures.mjs and ANCHOR.
await writeFile(join(dist, 'company-assets/data/fe4s4-benchmark.json'), JSON.stringify(fe4s4BenchmarkDataset(), null, 2) + '\n');
// Earlier packet revisions stay downloadable byte for byte, so each one's receipt still verifies (see provenance.md).
for (const version of await readdir(join(root, 'data/archive'))) {
  if (version.startsWith('.')) continue;
  await mkdir(join(dist, 'company-assets/data/archive', version), { recursive: true });
  for (const name of await readdir(join(root, 'data/archive', version))) {
    if (!name.startsWith('.')) await copyFile(join(root, 'data/archive', version, name), join(dist, 'company-assets/data/archive', version, name));
  }
}
// Timestamp anchors: a release manifest, its OpenTimestamps proof and the stamped pages it names, byte for byte.
await cp(join(root, 'data/anchors'), join(dist, 'company-assets/data/anchors'), { recursive: true, filter: source => !source.split(/[\\/]/).pop().startsWith('.') });
for (const [source, destination] of fontFiles) await copyFile(join(assets, source), join(dist, 'company-assets', destination));
for (const [source, destination] of logoFiles) await copyFile(join(root, 'brand', source), join(dist, 'company-assets', destination));
for (const name of clientLogoFiles) await copyFile(join(assets, 'clients', name), join(dist, 'company-assets/clients', name));
await copyFile(join(assets, 'violema-social-hero.jpg'), join(dist, 'company-assets/violema-social-hero.jpg'));
await copyFile(join(assets, 'max-markovtsev.jpg'), join(dist, 'company-assets/max-markovtsev.jpg'));
// Film 01: posters and share card from assets/films/, captions from data/films.mjs, media from the pinned folder.
await cp(join(assets, 'spines'), join(dist, 'company-assets/spines'), { recursive: true });
await cp(join(assets, 'mozart'), join(dist, 'company-assets/mozart'), { recursive: true });
const filmDir = join(dist, filmAssetBase(ZERO_BABIES).slice(1));
await mkdir(filmDir, { recursive: true });
for (const name of [...ZERO_BABIES.media.cuts.map(cut => cut.poster), ZERO_BABIES.media.card.file]) await copyFile(join(assets, 'films', ZERO_BABIES.slug, name), join(filmDir, name));
await writeFile(join(filmDir, ZERO_BABIES.media.captions), filmCaptions(ZERO_BABIES));
const shortDir = join(dist, filmAssetBase(HISTORY).slice(1));
await cp(join(assets, 'films', HISTORY.slug), shortDir, { recursive: true });
if (!skipFilmMedia) {
  for (const film of FILMS) await stageFilmMedia(film, join(dist, filmAssetBase(film).slice(1)));
}
// Minimal PNG-in-ICO wrapper around the 96x96 PNG mark so /favicon.ico returns 200 without extra dependencies.
const iconPng = await readFile(join(root, 'brand', 'violema-icon-96.png'));
const icoHeader = Buffer.alloc(22);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(1, 4);
icoHeader.writeUInt8(96, 6);
icoHeader.writeUInt8(96, 7);
icoHeader.writeUInt8(0, 8);
icoHeader.writeUInt8(0, 9);
icoHeader.writeUInt16LE(1, 10);
icoHeader.writeUInt16LE(32, 12);
icoHeader.writeUInt32LE(iconPng.length, 14);
icoHeader.writeUInt32LE(22, 18);
await writeFile(join(dist, 'favicon.ico'), Buffer.concat([icoHeader, iconPng]));

const escapeXML = value => String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[ch]));
const siteReleaseDate = '2026-12-17';
const claimById = new Map(evidenceMap.claims.map(claim => [claim.id, claim]));
function lastModifiedFor(route) {
  if (route === '/legal/terms/') return legalUpdatedAt;
  if (route === '/legal/privacy/') return legalPolicies.find(policy => policy.slug === 'privacy')?.updatedAt || legalUpdatedAt;
  if (route === ZERO_BABIES_ROUTE) return ZERO_BABIES.published || '2026-12-14';
  if ([FIELD.route, FE4S4_ROUTE, FE4S4_RECORD_ROUTE].includes(route)) return '2026-11-05';
  if (route === '/demo/') return packetRevision.revisedAt;
  if (route.startsWith('/library/') && route !== '/library/') {
    const id = route.slice('/library/'.length, -1);
    if (studyNotes[id]) return studyNotes[id].updated;
    if (id === 'music-transfer') return ZERO_BABIES.checked || '2026-11-15';
    if (id === 'fe4s4-protocol') return '2026-11-05';
    if (claimById.get(id)?.number) return revisions[id] ? '2026-12-04' : evidenceMap.synthesis.updatedAt;
    return packetRevision.revisedAt;
  }
  return siteReleaseDate;
}

await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://violema.com/sitemap.xml\n');
// Every indexable page in registry order; the physician walkthrough and the 404 page stay out.
const sitemapRoutes = PAGES.filter(page => page.indexable).map(page => page.route);
await writeFile(join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + sitemapRoutes.map(path => `<url><loc>https://violema.com${path}</loc><lastmod>${lastModifiedFor(path)}</lastmod></url>`).join('') + '</urlset>\n');

const feedEntries = [
  { route: FE4S4_ROUTE, title: 'Fe₄S₄ benchmark record', summary: 'Draft committed test of one narrow quantum-advantage claim on an iron-sulfur benchmark, with outcome rules written in advance.' },
  { route: ZERO_BABIES_ROUTE, title: 'Zero Babies, film 01', summary: ZERO_BABIES.description },
  { route: '/demo/', title: 'PsychDoc prepared evidence packet', summary: 'Downloadable, source-linked scientific evidence packet with visible limits and pinned SYPRES primary trial records.' },
  ...forecasts.map(q => ({
    route: recordURL(q.claim),
    title: subject(q),
    summary: studyNotes[q.claim]?.summary || recordDescriptions[q.claim] || q.question,
  })),
].sort((a, b) => lastModifiedFor(b.route).localeCompare(lastModifiedFor(a.route)) || a.route.localeCompare(b.route));
const feedUpdated = `${lastModifiedFor(feedEntries[0].route)}T00:00:00Z`;
await writeFile(join(dist, 'feed.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<feed xmlns="http://www.w3.org/2005/Atom">\n'
  + '  <id>https://violema.com/feed.xml</id>\n'
  + '  <title>Violema canonical evidence records</title>\n'
  + '  <subtitle>Source-linked scientific decision briefs, benchmark protocols, and evidence library updates.</subtitle>\n'
  + `  <updated>${feedUpdated}</updated>\n`
  + '  <link rel="self" type="application/atom+xml" href="https://violema.com/feed.xml"/>\n'
  + '  <link rel="alternate" type="text/html" href="https://violema.com/"/>\n'
  + '  <author><name>Violema, Inc.</name><uri>https://violema.com/</uri></author>\n'
  + feedEntries.map(entry => {
    const url = `https://violema.com${entry.route}`;
    return `  <entry>\n    <id>${escapeXML(url)}</id>\n    <title>${escapeXML(entry.title)}</title>\n    <link rel="alternate" type="text/html" href="${escapeXML(url)}"/>\n    <updated>${lastModifiedFor(entry.route)}T00:00:00Z</updated>\n    <summary>${escapeXML(entry.summary)}</summary>\n  </entry>`;
  }).join('\n')
  + '\n</feed>\n'
);

const libraryLinks=forecasts.map(q=>`
- [${subject(q)}](https://violema.com${recordURL(q.claim)})`).join('');
await writeFile(join(dist, 'llms.txt'), '# Violema\n\nViolema is the scientific evidence engine and home of canonical decision records for research funders. PsychDoc.AI is its clinical workspace that links back to these records for its sources. Prepared demonstrations remain subject to independent scientific review.\n\n- [Method](https://violema.com/method/): source, claim, assumption, review and version records.\n- [Evidence lab](https://violema.com/demo/): one manually prepared PsychDoc packet; a demonstration, not universal scientific validity.\n- [About Violema](https://violema.com/about/): company charter, scientific governance, and divisions.\n- [Quantum advantage records](https://violema.com/fields/quantum-advantage/): draft protocols for committed tests of claims that a quantum-assisted workflow beats the strongest publicly tested classical methods on a defined problem, chemistry first.\n- [Fe₄S₄ benchmark record](https://violema.com/records/fe4s4-benchmark/): a draft committed test of one narrow quantum-advantage claim on an iron-sulfur benchmark, with its outcome rule written before any result counts.\n- [Fe₄S₄ full record](https://violema.com/records/fe4s4-benchmark/record/): the claim, the test and its outcome rule, and the evidence in the order it became public.\n- [Zero Babies, film 01](https://violema.com/films/zero-babies/): a 52-second film on how a 1993 study of 36 college students became a claim about babies, with each claim\'s sources, limits and date.\n- [PsychDoc](https://psychdoc.ai/): clinical workspace linking back to Violema canonical records.\n- [Website Terms of Use](https://violema.com/legal/terms/): public scientific website terms.\n- [Website Privacy Policy](https://violema.com/legal/privacy/): public scientific website information practices.\n\n## Evidence library\n\n- [Browse by field](https://violema.com/library/)\n- [The art of evidence](https://violema.com/art/)'+libraryLinks+'\n');
console.log(`Built ${rendered.size} pages including the film${skipFilmMedia ? ' (no film media)' : ''}, and ${corpora.length} source packets in company-site/dist.`);

const heroAssets = join(assets, 'violema-hero');
await mkdir(join(dist, 'company-assets/violema-hero'), { recursive: true });
// Only the layers used by the light and dark compositions are shipped.
for (const name of ['evidence-network-light.svg', 'evidence-network-dark.svg', 'scientific-diagrams-light.svg', 'scientific-diagrams-dark.svg', 'earth-horizon-light.webp', 'earth-horizon-dark.webp', 'dna-glass.webp', 'handaxe-concept.webp', 'observe-microscope.webp', 'record-document.webp', 'revisit-network.webp']) {
  await copyFile(join(heroAssets, name), join(dist, 'company-assets/violema-hero', name));
}
