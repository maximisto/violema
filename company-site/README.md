# Violema scientific company site

This isolated Node-built static bundle does not change the existing frontend, backend, scheduler, deployment script or provider configuration. It requires Node 20 or later and no package installation.

```sh
cd company-site
node scripts/export-corpora.mjs --check
node scripts/export-trials.mjs --check   # add --csv <pinned SYPRES CSV> to re-derive the records
npm run build
npm test
npm run preview
```

Open `http://127.0.0.1:4317/`, `/method/`, `/demo/`, `/review/`, `/about/`, `/fields/quantum-advantage/`, `/records/fe4s4-benchmark/`, `/films/zero-babies/`, `/legal/terms/` and `/legal/privacy/`. `PORT` can override the local preview port. The preview server binds to loopback, supports only GET/HEAD, and returns `X-Robots-Tag: noindex, nofollow`. Built homepage, method, demo, about, field, record, film and website policy HTML is indexable; robots.txt allows crawling and the sitemap lists those ten routes. The film page needs its video files to build (see "Films"). The physician review page uses `noindex,follow` and is excluded from the sitemap. This is discoverability control, not authentication. Missing static paths return 404 locally. The links `/login`, `/terms` and `/privacy` belong to the preserved production application and are not part of this bundle.

## Layout

- `lib/pages.mjs`: page shell (logo header, appearance control, footer, metadata), the protocol stations, and the six routes.
- `lib/experience.mjs`: the five homepage chapters, guided claim/source/limits interaction and six-part method explorer.
- `lib/legal.mjs`: public website terms and privacy copy; separate from legacy workspace policies. The privacy wording follows the visit-statistics switch.
- `lib/social.mjs`: the company's profiles (`profiles`: LinkedIn, Instagram, X, YouTube, Reddit, Facebook, GitHub, all Violema's own accounts) rendered as icon links in every footer. Max Markovtsev's existing ORCID is a separate, labelled footer link with his name and identifier in its accessible label. The founder profile data and card renderer remain available for restoring the archived biography. Brand glyphs are Simple Icons 13.21.0 (CC0; LinkedIn from purpleorange.ai). A company row whose URL is not yet confirmed has `href: null` and is not rendered; the footer shows only confirmed profiles, and a row appears in its place once its address is filled in. Never guess a handle.
- `lib/briefing.mjs` and `browser/briefing.mjs`: the briefing form (see "Briefing form" below).
- `lib/routes.mjs`: the field and record routes, and `PAGES`, the registry of every page the build writes: its route, its file, whether it is indexed, and for a record the field it sits under. The shell reads indexing, the 404 page's missing canonical and the header's Records link from it, and refuses an unregistered route; the build writes each page to its file and derives the sitemap from it. A new page needs an entry here, a renderer in `scripts/build.mjs`, a line in `llms.txt` if it is indexed, and its routes in `deploy/scientific-site/routing.mjs` and on the server. The build and tests catch a missing entry, renderer, `llms.txt` line or `routing.mjs` route; nothing offline checks the server, so its locations are verified at release.
- `lib/fields.mjs`: the Quantum advantage field page, which lists the field's records (see "Fields and hypothesis records" below).
- `lib/records.mjs`, `lib/fe4s4-figures.mjs`, `browser/fe4s4.mjs` and `browser/records.css`: the hypothesis records and the field page's styles (see "Fields and hypothesis records" below). `data/fe4s4-record.html` holds the Fe₄S₄ record's checked text.
- `lib/films.mjs`, `data/films.mjs`, `browser/film.mjs`, `browser/films.css` and `assets/films/`: the film pages, their checked text, the player, and the posters and share cards (see "Films" below).
- `scripts/film-media.mjs`: pins a film file and checks and stages the pinned files at build time (see "Films" below).
- `lib/analytics.mjs`: the visit-statistics switch (Umami website ID and policy date) and the tracker tag. See "Visit statistics" below.
- `lib/how-it-works.mjs`: the method page's "How it works" and "Where this is going" sections: two inline SVG diagrams of PsychDoc's evidence system, coloured only through tokens, with their figures read from `data/how-it-works.mjs`.
- `lib/render.mjs`: shared evidence renderer: escaped text, safe source links, bounded additive-shift arithmetic, the interval scale, the trace specimen (a claim joined to its cited source records), the bias control and the demo bench.
- `browser/site.mjs`: entry module on every page: appearance preference, header state, tabs and fragment navigation. It imports the lab only on review/demo, the map when expanded, and homepage playback only on home.
- `browser/analytics.mjs`: `track()` for the four counted reader actions; a no-op without the tracker.
- `browser/tabs.mjs`: ARIA tabs over plain anchor links (arrow, Home and End keys; links still jump without JavaScript).
- `browser/lab.mjs`: the assumed-bias replay (physician review and demo) and the bench: corpus switch, claim selection, reset and hash links.
- `browser/site.css`: base colour tokens, type scale and existing page layouts.
- `browser/appearance.css`: manual light/dark themes, theme-specific logos, shared header and focus treatment.
- `browser/experience.css` and `browser/experience.mjs`: homepage chapter layouts and bounded playback.
- `assets/`: self-hosted fonts with their licences (see below). The founder portrait and `assets/clients/` marks are retained for restoring the archived About section. The Unilever, Wrigley and Nestlé marks were copied unchanged from purpleorange.ai's founder strip (`assets/brand/founder/`, 2026-07-14); `site.css` retains their one-ink theme treatment, and P&G, Northwestern Mutual and the U.S. Marine Corps are set in type, as on purpleorange.ai.
- `archive/about-founder-20261102/`: the original founder section as rendered HTML and source declarations, with the source revision and restoration instructions. It is excluded from the public build. The current About page starts with the company and charter, followed by divisions and ways to work with Violema; the biography, portrait and former-client row are temporarily omitted.
- `brand/`: only the five current approved assets, listed in [the brand README](brand/README.md). Earlier concepts and prompts are in `archive/brand-concepts-20261010/`. The homepage product signature also serves the unchanged PsychDoc.AI two-leaf wordmark in light/dark SVG variants, verified against the current PsychDoc header on 2026-10-15.
- `docs/design-plan.md`: the design plan: tokens, type, layouts and the instrument's anatomy.
- `data/`: source packet contract, evidence records, provenance and execution receipts. See `data/provenance.md` for scope and scientific limitations.
- `scripts/export-trials.mjs`: exports and checks the 12 trial records of the saved primary analysis (`data/sypres-primary-trials.json`) against `stage-b-snapshot.json` and, given `--csv` or `SYPRES_CSV`, the pinned SYPRES CSV.
- `scripts/build.mjs`: validates exported packet and trial-record freshness, then builds only `company-site/dist`.
- `scripts/preview.mjs`: loopback-only preview server.
- `tests/`: source-contract, arithmetic, renderer, metadata and generated-output tests.

The generated routes are `dist/index.html`, `dist/method/index.html`, `dist/demo/index.html`, `dist/review/index.html`, `dist/legal/terms/index.html`, and `dist/legal/privacy/index.html`. Every company browser asset and downloadable packet lives under `dist/company-assets/`; the legacy application's `/assets/` and `/brand/` paths remain available for migration compatibility. The build no longer reads anything from `frontend/`. Build output is ignored by Git.

## Design system

Colours are CSS custom properties on `:root`; components use only tokens. The site defaults to light. A sun/moon button with an accessible destination label and tooltip switches modes and remembers the choice in localStorage (`violema-theme`); the privacy page documents this local preference. OS appearance does not override a first visit. The original light logo and owner-supplied dark logo stay byte-identical and display only in their matching theme. The accent is the logo's violet `#6852A3`. The instrument (home illustration, review specimen, method examples, demo bench) is dark by design: `.instrument` re-points the shared tokens to the `--inst-*` values, so components inside it need no special cases. The source illustration adds a restrained copper `#CD936B` border and endpoint; shadows only on raised objects. Instrument Sans sets display, headings, navigation and buttons; Inter sets running text; the system monospace stack is reserved for identifiers (record ids, commits, hashes, versions). See `docs/design-plan.md` for values and contrast notes.

The home hero assembles the 12 named trial records from the pinned primary-analysis packet into one source-linked claim. It is visible at every screen width. The grouped curves mean inclusion in the saved analysis, never citation edges, causal relationships, statistical independence or effect magnitude. Each record retains its `data-trial` identity and the full packet is available through the review route. The hero and homepage method sequence each play once when sufficiently visible. Skip and Replay use the same button. Phone playback follows the parts as they enter view; reduced motion, a hidden tab or deliberate interaction settles the complete record. No numerical result is animated.

The homepage follows five chapters: overview, guided evidence, method, applications and a briefing invitation. The complete evidence map sits in a native disclosure, retaining its filters, text alternative, export and direct `#evidence-map` link. Without JavaScript, guided panels and method explanations are all present in reading order.

`/review/` is a generic physician/researcher walkthrough: one primary claim, the four linked sources, an assumed-shift replay, the animal/human scope boundary and five focused questions. It makes no advisor appointment or affiliation claim, collects no submissions and asks for published sources without patient information. `/demo/` continues to hold both full packets and the fixed Claim 1 replay scope.

## Fields and hypothesis records

A field is a front door for committed-test records that share one kind of claim. `/fields/quantum-advantage/` holds claims that a quantum computer beats the best classical methods on a defined problem, chemistry first: what every record there fixes before any result counts, the records in the order they were opened (one so far), and what the field does not claim. Max chose the name and scope on 2026-11-04. The header's Records link, the footer, the evidence lab's closing row, the sitemap and `llms.txt` all point at it, and the header marks Records while a record is open. Both record pages carry a breadcrumb through the field.

`/records/fe4s4-benchmark/` shows one hypothesis record as four instruments, each a dark `.instrument` under a light section heading:
- the Fe₄S₄ cluster and the size of its determinant space;
- every energy posted on the benchmark's Hamiltonian, on three vertical scales down to the one-sided pass line;
- the evidence in the order it became public;
- the draft outcome rule, which the reader can apply to any outcome.

A strip at the end shows the event ledger on PsychDoc's map. `/records/fe4s4-benchmark/record/` is the full record: the v3 text in `data/fe4s4-record.html`, checked against primary sources on 2026-10-24, set at the site's type scale. Edit it only as a dated revision.

The figures are pure functions in `lib/fe4s4-figures.mjs`. The build renders every figure as SVG, so each page is complete without JavaScript. `browser/fe4s4.mjs`, which `site.mjs` loads only where `[data-fe4s4]` exists, re-renders through the same module (copied to `company-assets/browser/fe4s4-figures.mjs`). It adds the turning cluster, the random configurations, the scale control, the timeline selection and the outcome builder. Motion stops under reduced motion, in a hidden tab, off screen, and on Pause.

Every number on the page is a value from the record or is derived from one in the figures module, and `tests/records.test.mjs` pins the derivations. Its opening section repeats the record history's dated Amendment 1 line (`AMENDMENT_NOTE`) and links that history. The field and record pages are public: `index,follow`, in the sitemap and `llms.txt`, typed as articles (records) for link previews. `tests/fields.test.mjs` pins the field page, the links to it and the breadcrumbs. The violema.com vhost serves an allowlist of exact routes, so each new field or record route also needs its entry in `lib/routes.mjs`, its locations in `deploy/scientific-site/routing.mjs` and its locations on the server. Release `fe4s4-record-20261024` shows the record block and the guarded script that adds it; `deploy/scientific-site/fields.nginx.conf.snippet` is the field block, and a routing test keeps it equal to the model.

## Films

The homepage introduces *Every Claim Has a History* at `/#meet`. Its player selects a portrait or landscape cut at play time, keeps that cut through rotation and opens the two-report example when the film ends. Portrait has open captions. Landscape uses the English WebVTT track. The build needs both pinned history cuts in addition to both Zero Babies cuts. The poster, transition still and captions live in `assets/films/history/`. Keep the timed transcript in `data/films.mjs` aligned with the captions.


`/films/zero-babies/` is Violema film 01, Zero Babies. The page starts with the film in its wide (2.39:1) and vertical (9:16) cuts and says how it was made. Below the film is its record:
- the claim and the four dated entries the film ends on, each with what the sources say and its limits;
- every spoken and on-screen line, with its time, its kind (sourced, derived, argument, product) and its sources;
- the six numbered sources, as numbered in the film;
- what the film does not say.

`data/films.mjs` holds all of it as checked on 2026-11-15, and `lib/films.mjs` renders it. Without JavaScript the page is complete: the cut that fits the screen shows (`browser/films.css`), and each line's time jumps to the player. `browser/film.mjs`, which `site.mjs` loads only where `[data-film]` exists, adds the cut switch (keeping the time and whether it was playing), plays one cut at a time, and plays the film from a line's time. Nothing plays on its own. The page is public: `index,follow`, in the sitemap and `llms.txt`, with a still from the film as its share card.

**Wording.** Spoken lines are script v1.4 and on-screen lines are the brand cut's graphics, word for word. Captions are the cut's word timing (`brand-film/captions.js`). These live in the film's own folder, outside this repository, and the film's claim ledger is the fact check that cleared them. Editing a line here does not change the film, and a changed or new line reopens the check for that line. `tests/films.test.mjs` holds what the repository can check:
- every source number resolves, and the end card's count matches the list;
- the ledger's never-say lines are absent, and the settled facts read as settled;
- captions are valid WebVTT and cover every spoken line but the end card, which shows its line on screen, as in the film;
- the served video files are the pinned ones.

**Media.** Video files are never committed. `data/films.mjs` pins each cut by name, size and SHA-256. The name carries the hash's first 8 hex digits, so a new file gets a new address and no cache serves an old cut. The build reads the cuts from `company-site/media/films/` (git-ignored) or from `VIOLEMA_MEDIA_DIR`, refuses a missing or mismatched file, and copies them to `dist/company-assets/films/<slug>/`. It also copies the posters and share card from `assets/films/<slug>/` and writes the WebVTT captions from the cues. `VIOLEMA_SKIP_FILM_MEDIA=1` builds without the video for local work: the player then has nothing to play, and the tests skip only the pin check and the page walk's links to the two video files. Build a release packet with the media present.

**Dropping in the final film.**
1. Put the final cuts where the build reads them: `company-site/media/films/` or `VIOLEMA_MEDIA_DIR`.
2. Run `node scripts/film-media.mjs <final-wide.mp4> zero-babies-wide`, then the same for the vertical cut with `zero-babies-vertical`. Each prints the pinned entry: the hashed file name, size, SHA-256, width, height and duration. Save each file under its printed name and replace that cut's `file`, `sha256` and `bytes` in `data/films.mjs`. Set `media.duration` and `runtime` from the printed duration.
3. Copy the final cut's `captions.js` into `cues`, as `[start, end, text]`, and its beat start times into `lines[].at`.
4. If any spoken or on-screen line changed, change it here word for word and have it re-checked before release.
5. If the poster frame changed, replace the WebP posters (each at its cut's size) and the 1200 by 630 share card in `assets/films/zero-babies/`.
6. Set `status: 'final'` and `published` to the release date (YYYY-MM-DD). The draft note goes away, and the page gains a schema.org VideoObject for search engines.
7. Run `npm run build && npm test`, then check the page in the preview in light and dark, at phone and desktop widths.

**Server.** The vhost serves an allowlist, so a release with the film must install `deploy/scientific-site/films.nginx.conf.snippet`. It holds the page's three exact locations and a `^~ /company-assets/films/` location that types MP4, WebVTT, WebP and JPEG. The types matter because stock `mime.types` has no `text/vtt`, and with `nosniff` a browser drops a caption track served under the wrong type. A routing test keeps the snippet equal to the model. The preview server answers byte ranges, as nginx does, because Safari will not play video without them.

## Timestamp anchors

An anchor fixes what a release served without registering anything. `data/anchors/<release>/` holds the release's SHA-256 manifest (one `<sha256>  <path>` line per published file), the OpenTimestamps proof of the manifest's own hash, and `release/<path>` byte copies of the record pages it names, so their hashes stay checkable after the live pages change. The build copies the directory to `/company-assets/data/anchors/`, and `ANCHOR` in `lib/records.mjs` drives the full record's "Timestamped, not registered" line. The site test's page walk skips these copies: they are evidence, not pages.

The first anchor is release `20261104-df24c20` (65 files, manifest hash `6fb0ba55…aaf266b`), stamped on 2026-11-05. Building commit `df24c20` reproduces all 65 hashes: its `company-site` tree is identical to `4c3120f`, whose build matched the manifest on 2026-11-05. Its proof upgraded at 11:53 UTC the same day with one Bitcoin attestation, block 974,660, mined at 11:10:25 UTC. The proof's commitment at that block, `d3fbe88f…b5619` in display order, matched the block's Merkle root on both blockstream.info and mempool.space at six confirmations; no local Bitcoin node was available for `ots verify`.

A proof is pending until a calendar's Bitcoin transaction confirms, usually a few hours. Before publishing a new anchor:
1. `ots upgrade <manifest>.ots`, repeated until it reports success, then `ots verify <manifest>.ots` from the directory that holds the manifest. `ots verify` reads block headers from a local Bitcoin node. Without one, it stops at "Could not connect to Bitcoin node" and prints the attested height: then load the proof with the `opentimestamps` Python library, take the commitment at each `BitcoinBlockHeaderAttestation` (byte-reversed for display order), and check it against that block's Merkle root on two independent block explorers.
2. Set `bitcoinBlock` in `ANCHOR` to the earliest attested block, `{ height, date }` with the block's UTC date.
3. `npm run build && npm test`. `tests/anchors.test.mjs` fails while the proof is pending, reads the block heights out of the proof itself, and checks the manifest, the kept pages and the served copies byte for byte.

A reader checks a kept page with `shasum -a 256 --ignore-missing -c <manifest>` from a folder that holds `release/`'s paths.

## Briefing form

The homepage's closing chapter holds the site's one form, `id="briefing"`, and every "Request a briefing" link on the site (hero, footer, About) points at it. The markup is rendered at build time; `browser/briefing.mjs`, loaded by `site.mjs` only where the form exists, enables the button and posts the fields as JSON to `/api/briefing` on this host. Without JavaScript the button stays disabled and a `noscript` line names the same form on PsychDoc.AI, because a plain form post cannot reach the handler.

The handler is the one PsychDoc.AI already runs (`app/api/briefing/route.ts` in `maximisto/psychdoc-ai`): JSON only, rate limited, honeypot field `website`, the lead appended to its store and emailed to the owner. Its field contract is fixed in `lib/briefing.mjs` (`briefingIntents`, `briefingRoles`): labels are Violema's, values are the handler's. nginx hands the path over with `deploy/scientific-site/briefing-api.nginx.conf.snippet`, an exact-match location inside the company server block, placed before the legacy `/api/` prefix. That is a vhost change, so the release packet that ships the form must pin the new vhost hash and the form does not work until the location is live: check `curl -fsS -X POST https://violema.com/api/briefing -H 'content-type: application/json' -d '{}'` answers 400 with `"Check the highlighted fields."`, not 404.

A link can preset the form: `/?intent=correction&role=research&topic=Fe4S4%20benchmark%20record#briefing`. `briefingPresets()` in `browser/briefing.mjs` reads `intent`, `role` and `topic` from the query. `intent` and `role` are kept only when they are values the rendered form offers, which are the handler's contract above, so a link cannot send a value the handler refuses; anything else is ignored. `topic` is trimmed, loses control characters, is cut to the field's `maxlength` and fills the field only when it is empty. No other field can be preset. The role select starts on a disabled "Choose one" with no role chosen, and the form names a missing role before it sends. The reviewer line on the quantum pages (`reviewerSought()` in `lib/records.mjs`) uses two such links; a test checks their values against `briefingIntents` and `briefingRoles`. Presets fill the form once per visit. A field the visitor already changed keeps its value, including one changed while the form's module was still loading (`browser/site.mjs` notes those). A reload that restores anything keeps all of it; a reload that restores nothing is a fresh form and takes the presets again. The once-per-visit mark is kept on the page's history entry, never in the address or in browser storage.

The handler's answer is shown where the visitor is looking. An accepted send hides the fields and shows "Request received"; the form is far shorter by then, so it asks the browser to bring it back into view (`scrollIntoView` with `block: 'nearest'`, which leaves a card already in full view where it is, and the page's `scroll-padding-top` keeps it clear of the header). A failed send with no field to point at (no connection, a rate limit, a server error) brings the status line at the head of the form into view the same way. A refusal that names a field moves to that field, which shows its own error line, and the page stays there. On a phone the button is a screen below the head of the form, so check these at phone width when the form changes.

The Website Privacy Policy describes the form (section 2, "Briefing form") and the Terms name it as the one submission the site accepts.

## Visit statistics

The site can count visits with Umami, self-hosted on the same VPS as psychdoc.ai and shared with it (runbook in `maximisto/psychdoc-ai`, `docs/analytics.md`). It is **on** since 2026-10-16: `analytics.websiteId` in `lib/analytics.mjs` holds the violema.com website ID and `policyDate` the privacy page's effective date. Setting both back to `null` removes the tracker and restores the no-analytics privacy wording, byte for byte. The ID is committed rather than read from the environment so a release bundle stays reproducible from its commit.

When on, every page loads `/stats/script.js` (deferred, `data-domains` violema.com and www.violema.com, Do Not Track honoured, query and fragment dropped), and four reader actions are counted with fixed labels only: `evidence-map-opened`, `corpus-switched` (`corpus`), `trial-record-opened` (`trial`) and `shift-explored` (first slider move per replay, never the value). No element carries Umami's `data-umami-event` attributes: on the lab's hash links Umami would cancel the click and navigate only after its request settles.

To turn it on, in this order:

1. Umami runs and psychdoc.ai's runbook steps 1 to 5 are done.
2. In the Umami dashboard, add a website for `violema.com` and copy its ID.
3. In the violema.com TLS server block, inside the company overlay and before `location / { return 404; }`, add `include snippets/umami-locations.conf;`. That changes the vhost, so the release packet's pinned baseline and candidate hashes change with it. Check `curl -fsSI https://violema.com/stats/script.js` returns 200.
4. In one commit, set `websiteId` and `policyDate` (the day the release goes live). The build fails if only one is set. Tests show the privacy page switching to the statistics wording.
5. Prepare a release packet as usual. The bundle now includes `company-assets/browser/analytics.mjs`; extend the audited bundler's allowlist if it rejects the new file.

## Fonts

`assets/fonts/` holds the two variable fonts PsychDoc already self-hosts, copied byte for byte from PsychDoc's `app/fonts/` (brand-refresh branch, 2026-10-10) with no download:

| File | Origin package | Licence |
| --- | --- | --- |
| `instrument-sans-latin-wght-normal.woff2` | `@fontsource-variable/instrument-sans@5.3.0`, latin subset | SIL Open Font License 1.1, `LICENSE-instrument-sans.txt` |
| `inter-latin-wght-normal.woff2` | `@fontsource-variable/inter@5.3.0`, latin subset | SIL Open Font License 1.1, `LICENSE-inter.txt` |

`assets/fonts/SHA256SUMS` records all four files; a test checks the sums and that the build serves the files and licences unchanged under `/company-assets/fonts/`. Instrument Sans sets the wordmark, headings, navigation and buttons; Inter sets running text.

## Logo

The header shows the owner-approved scientific logos and the favicon uses the matching icon. All live in `brand/` and the build copies them unchanged: `brand/violema-restored-type-20261010.png` to `company-assets/violema-logo.png`, the October 15 supplied `brand/violema-dark-bk-logo-20261015.png` to `company-assets/violema-logo-dark.png`, and `brand/violema-fine-neck-icon-20261010.png` to `company-assets/violema-icon.png`. Do not edit, regenerate or recolour files under `brand/`; a test checks the served files are byte-identical to the approved ones. The logo is about 248 px wide on desktop and spans the available phone header width, with navigation below it on narrow screens.

### Brand images

Pages load small copies, not the masters: the header logos are `company-assets/violema-logo-744.webp` and `company-assets/violema-logo-dark-744.webp` (744x248, three times the 248 px display width, alpha kept), and the favicon is `company-assets/violema-icon-96.png` (96x96). The full-size files above stay published at their addresses for anything outside the site that points at them; no page or stylesheet loads them, and a test checks that and the byte budgets (60 kB per logo, 30 kB for the icon). The small files are derived from the masters, which stay unchanged, with tools that ship with macOS and Homebrew's `webp`. From `company-site/`:

```sh
tmp="$(mktemp -d)"
/usr/bin/sips -z 248 744 brand/violema-restored-type-20261010.png --out "$tmp/logo-744.png"
/usr/bin/sips -z 248 744 brand/violema-dark-bk-logo-20261015.png --out "$tmp/logo-dark-744.png"
/opt/homebrew/bin/cwebp -q 88 -alpha_q 100 -m 6 -sharp_yuv "$tmp/logo-744.png" -o brand/violema-logo-744.webp
/opt/homebrew/bin/cwebp -q 88 -alpha_q 100 -m 6 -sharp_yuv "$tmp/logo-dark-744.png" -o brand/violema-logo-dark-744.webp
/usr/bin/sips -z 96 96 brand/violema-fine-neck-icon-20261010.png --out brand/violema-icon-96.png
```

Alpha is encoded losslessly (`-alpha_q 100`) so the fine hair lines keep clean edges. Rerun these after any change to a master and commit the outputs with it.

## Updating a packet

Edit the owned source records, preserve source identities and review status, then run `node scripts/export-corpora.mjs`. Review the JSON packet diff. Build fails if a packet is stale or its contract fails. The optional source-engine portability check is documented in `data/provenance.md`; the normal build does not import or require the other application.

Once a packet is published, any change to it, wording included, is a new dated revision:

1. Copy the served `corpora.mjs`, both packet JSONs, `portability-receipt.json` and `provenance.md` unchanged into `data/archive/<current version>/`. The build serves them at `/company-assets/data/archive/<version>/`, and `tests/corpora.test.mjs` checks the archived module still matches its own receipt.
2. Set `packetRevision` in `data/corpora.mjs`: the new `version` and `revisedAt`, a `note` for the packet download saying exactly what changed and what did not, a shorter plain `summary` for the evidence lab page, and `previous`.
3. Make the change, run `node scripts/export-corpora.mjs`, and re-run the portability check (see `data/provenance.md`), which writes a new receipt naming the revision. Never edit the receipt by hand.
4. Add the revision to "Revisions" in `data/provenance.md`, and update the test that compares the current revision with the previous one.

The stable download URLs always serve the newest revision.

The JavaScript renderer reads the same frozen data module as the static build. Without JavaScript, the presented packet, all its claims, condition tables, source links and downloads remain available. The slider is hidden until enhancement initializes. Reset returns to the first claim and zero shift. Since 2026-11-08 the evidence lab presents the PsychDoc packet only: the materials packet (`perovskite-stability`) is still built, downloadable and covered by the check receipt, unchanged, but no page links it (`presentedCorpora` in `lib/pages.mjs`). With more than one presented packet the corpus switch returns, and selecting a non-clinical packet clears the clinical shift. Numbers shown in prose are rounded for reading; packet and calculation values retain full precision.

## Browser acceptance

Run against the built preview. Check all six routes by direct load and refresh at 1440, 1024, 768, 390 and 320 px widths in both light and selected dark themes. Confirm a first visit remains light, an explicit selection survives navigation/refresh, and blocked storage leaves the current-page toggle usable. Verify corpus and claim links with mouse and keyboard, the segmented controls' arrow keys, range changes including endpoints on the physician review page and the demo, reset, packet downloads, Skip/Replay, reduced motion (the complete source illustration stays visible), full-map disclosure and direct fragment links, a no-JavaScript load (drawn trace, static interval, every claim and table), focus rings on every control, 44 px targets on phones and text contrast of at least 4.5:1. Table overflow is intentionally contained inside the keyboard-focusable comparison region; the page itself must not overflow horizontally. Inspect console and network failures.

Automated Node checks cover arithmetic boundaries, packet identity, document IDs/anchors, local links, assets, source protocols, corpus isolation, static markup, appearance storage failure, theme contrast, visibility thresholds, playback interruption and reduced-motion behavior. Browser checks are separate because the package deliberately has no browser automation dependency.

This directory contains no deploy action. The adjacent migration preparation packet owns nginx cutover/rollback instructions. Production deployment remains a separate operation. The owner explicitly authorized the scientific site and physician review release on 2026-10-10; changing this bundle does not itself deploy it.

## Scientific logo preview

The October 10 circuit-hair and glasses concept replaces the operator lockup only in this local company-site bundle. After feedback that three thick strands looked jester-like, layered flowing hair and fine microchip traces were restored; research glasses and the Scientific Evidence descriptor reflect the new positioning. Max then approved this direction and requested an open eye; the current logo and icon use a calm, attentive open eye. The current wordmark restores lighter original-style geometric lettering, adds generous space beside the face, and integrates violet-to-copper color across the name. Both text lines render larger without increased boldness; the subtitle spans the name, and the increased header display sizes remain. The logo and matching icon now use a fine jaw/neck contour instead of the heavy dark band. The preferred pre-neck-edit lettering has been restored with an explicitly authorized direct pixel copy; the portrait and lettering regions are verified against their respective source images. `archive/brand-concepts-20261010/` preserves the retired alternatives and their generation records; only the approved files remain in `brand/`. The existing application brand assets remain intact. These raster concepts still need final vector/small-size refinement before a permanent brand release.

### Prepared evidence map

The homepage map uses the canonical PsychDoc export copied unchanged to `data/evidence-map.json`.
Its SHA-256 is embedded in `data-map-sha256`; the exact JSON is also served as a download.
The source synthesis was updated on 2026-10-24 (version 2.2, with the Jiang 2026 correction from pull request 66).
The current copy is the export at PsychDoc commit `fa12129` (the pull request 78 merge on main),
SHA-256 `6f1e647ed491c63451db1a6a2cc50eb31f2f32342b525c113cd6eccbd0c2b05f`.
The page inlines only the fields it renders; the ledger fields (events, revisions, tests and the rest) are in the download.
From the PsychDoc checkout, run
`npx tsx scripts/export-evidence-map.ts`, verify the export there, then copy
that file here before building. The company-site build intentionally fails if this input is absent.

Paper-to-claim edges are recorded source memberships. Claim-to-claim edges are authored relationships;
posed questions use dashed strokes. There is no citation-network or embedding layer in this version.
Positions are stable layout choices and do not encode causality, similarity or effect size. Nodes sit at a
percentage of the field height and the lines stretch with it; below 1200 px and again below 480 px the field is
lengthened so paper names that wrap keep their own row. Study/method
filters use explicit registry metadata. All papers, claims and relationships remain available in the
HTML text alternative without JavaScript. The existing 12-trial saved-analysis hero is separate.

### How it works (method page)

`/method/#how-it-works` shows the evidence system as PsychDoc, the first application, runs it: eight steps and the seed loop, then the planned cross-field question with its contribution record (`/method/#cross-field`). Every number comes from `data/how-it-works.mjs`, a dated snapshot of PsychDoc's psilocybin synthesis version 2.2 as updated 2026-10-24 (commit `fa12129`; the date moved with the Jiang 2026 correction of pull request 66). The figures were first read on 2026-10-11 at `ec08ae5` (pull request 15, since merged) and re-read unchanged on 2026-11-08. The file names the PsychDoc file behind each value; `data/provenance.md` lists them. The page calls the figures a dated snapshot of a provisional synthesis without signed expert review, which stays true after PsychDoc publishes the version. Planned parts are dashed and labelled. No expert review is claimed; the section refuses to build if the facts record one, so the copy has to change first. The "See each step in detail" link goes to `https://psychdoc.ai/how-it-works`, added by PsychDoc pull request 15.

Each diagram keeps a minimum width at which its smallest text renders at 12 px or more. Narrower than that, it scrolls inside its own focusable region; the page itself does not scroll sideways. `tests/how-it-works.test.mjs` checks the figures add up, the accessible figure markup, the house voice, token-only colours and the 12 px floor.

### Website legal pages

The public company policies identify Violema, Inc., a Delaware corporation, as directed by the owner. They describe the scientific pages separately from the existing workspace and PsychDoc, a division of Violema, Inc. with its own terms and privacy policy. Privacy copy reflects static, self-hosted assets and local controls, while allowing for ordinary hosting requests and voluntary correspondence. No arbitrary numeric retention promise, reviewer endorsement, or compliance certification is added.

The existing publicly listed `legal@violema.com` and `privacy@violema.com` addresses are used in the drafts. Confirm monitoring before publication. The policy text has not been reviewed by counsel. Guidance consulted: [Delaware Online Privacy and Protection Act, §1205C](https://delcode.delaware.gov/title6/c012c/index.html) and [FTC data-handling guidance](https://www.ftc.gov/business-guidance/resources/protecting-personal-information-guide-business).

`release/legal-pages-20261011/` prepares a local release packet for these exact new routes and preserves `/terms` and `/privacy` for the workspace. Its README documents baseline guards and owner-authorized deployment steps. Preparing a packet does not deploy it.

### October 15 interaction refinement

The homepage fills the desktop viewport and expands to a 1480 px frame on wide screens. Numbered chapter labels are stronger; all 12 trial labels open their actual source metadata. The Method page now has selectable SVG nodes, detail panels and bounded playback, adapted from PsychDoc's `diagram-motion` worktree at `78e41e4`. Its interval chart uses the existing assumed-shift slider. `browser/playback.mjs` shares motion handling without adding a dependency; `lib/diagram-details.mjs` explains the same frozen version 2.2 facts as the diagrams. Planned edges remain dashed.

Build and 70 tests pass. Updated responsive/keyboard checks are in `docs/experience-progress.md`; native Safari checks pass for the hero, themes, motion, diagram panels, dialog focus return and chart endpoints. A faint masked light pass moves through the logo hair in both themes and is excluded under reduced motion. The owner authorized push and deployment on October 15; `release/experience-20261015/` prepares the guarded successor. The vault runbook records the activated revision and recovery receipts.
