import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { classify, backend, companyPages } from '../routing.mjs';
import { render } from '../render.mjs';
import { PAGES } from '../../../company-site/lib/routes.mjs';

const packet = fileURLToPath(new URL('../', import.meta.url));
const repo = resolve(packet, '../..');
const read = path => readFileSync(resolve(repo, path), 'utf8');
const oldHosts = ['violema.com', 'www.violema.com'];
const apiTargets = [
  '/api', '/api/health', '/api/auth/google/callback?code=secret&state=signed',
  '/api/auth/microsoft/callback?code=secret&state=signed', '/api/auth/admin/magic?token=secret',
  '/api/auth/magic-link/consume?token=secret', '/api/integrations/composio/connect',
  '/api/slack/events', '/api/slack/interactions', '/api/email/postmark/webhook?token=secret',
  '/api/billing/stripe/webhook', '/api/brief-charts/old-chart.svg',
  '/api/generated-screenshots/old-shot.png',
];

test('all API, provider deliveries, callbacks and historical generated links retain one upstream', () => {
  for (const host of [...oldHosts, 'agent.purpleorange.ai']) for (const method of ['GET', 'POST', 'OPTIONS', 'HEAD']) for (const target of apiTargets) {
    assert.deepEqual(classify({ host, method, target }), { kind: 'proxy', backend }, `${host} ${method} ${target}`);
  }
});

test('old workspace pages, old assets and unknown paths are the company 404 page, never a redirect', () => {
  const notFound = { kind: 'not-found', status: 404, page: '/404.html' };
  const oldPages = ['/login', '/signup', '/access-terms', '/dashboard', '/dashboard/agents', '/settings', '/settings/billing', '/plans', '/pricing', '/connect/slack', '/integrations', '/admin', '/runs/run_123', '/faq', '/terms', '/privacy'];
  const oldQueries = ['/plans?section=topups', '/pricing?plan=pro', '/dashboard?panel=schedules', '/login?next=%2Fdashboard', '/login?token=secret', '/pricing?checkout=success&session_id=cs_123'];
  const oldAssets = ['/assets/old-bundle.js', '/brand/violema-slack-avatar.png', '/fonts/geist/geist-sans-400.woff2', '/seo/seo.css', '/blog', '/blog/weekly-founder-update-ai-agent/index.html', '/ai-agents-for-founders', '/po-logo.png', '/violema-icon.svg'];
  const unknown = ['/nonexistent', '/Login', '/dashboard-other', '/runs/a/b', '/api-other', '/wp-login.php', '/login%3Ftoken=secret', '/404.html'];
  for (const host of oldHosts) for (const method of ['GET', 'HEAD', 'POST']) for (const target of [...oldPages, ...oldQueries, ...oldAssets, ...unknown]) {
    assert.deepEqual(classify({ host, method, target }), notFound, `${host} ${method} ${target}`);
  }
});

test('company pages and metadata use company HTML; non-read methods are refused', () => {
  const pages = ['/', '/index.html', '/method', '/method/', '/method/index.html', '/demo', '/demo/', '/demo/index.html', '/review', '/review/', '/review/index.html', '/about', '/about/', '/about/index.html', '/legal/terms', '/legal/terms/', '/legal/privacy/', '/legal/privacy/index.html', '/fields/quantum-advantage', '/fields/quantum-advantage/', '/fields/quantum-advantage/index.html', '/records/fe4s4-benchmark', '/records/fe4s4-benchmark/', '/records/fe4s4-benchmark/index.html', '/records/fe4s4-benchmark/record', '/records/fe4s4-benchmark/record/', '/records/fe4s4-benchmark/record/index.html', '/robots.txt', '/sitemap.xml', '/llms.txt', '/feed.xml', '/favicon.ico', '/company-assets/site.css', '/company-assets/data/psychdoc.json'];
  for (const host of oldHosts) for (const target of pages) {
    assert.equal(classify({ host, target }).kind, 'company', target);
    assert.equal(classify({ host, method: 'POST', target }).kind, 'method-not-allowed', target);
  }
});

test('agent.purpleorange.ai keeps the old app for reads', () => {
  for (const target of ['/', '/login', '/dashboard', '/assets/old-bundle.js']) assert.equal(classify({ host: 'agent.purpleorange.ai', target }).kind, 'legacy-app', target);
  assert.equal(classify({ host: 'agent.purpleorange.ai', method: 'POST', target: '/login' }).kind, 'method-not-allowed');
});

test('source and sensitive file paths are rejected before asset and API prefix handling', () => {
  for (const host of [...oldHosts, 'agent.purpleorange.ai']) for (const target of ['/.env', '/%2eenv', '/.git/config', '/backend/auth-users.json', '/frontend/src/App.tsx', '/docs/notes.md', '/assets/index.js.map', '/brand/file.bak', '/api/.env', '/CLAUDE.md']) assert.equal(classify({ host, target }).kind, 'reject', target);
});

test('rendered configs match committed inert templates and proxy all API locations unchanged', () => {
  for (const mode of ['preview', 'cutover']) {
    const output = render({ mode });
    assert.equal(output, readFileSync(resolve(packet, `${mode}.nginx.conf.template`), 'utf8'));
    const upstreams = [...output.matchAll(/proxy_pass\s+([^;]+);/g)].map(match => match[1]);
    assert.equal(upstreams.length, mode === 'preview' ? 4 : 6);
    assert.deepEqual([...new Set(upstreams)], [backend]);
    assert.equal((output.match(/location \^~ \/api\/ \{/g) || []).length, mode === 'preview' ? 2 : 3);
    assert.match(output, /location = \/api \{/);
    assert.match(output, mode === 'cutover'
      ? /location = \/method \{\n {8}if \(\$request_method !~ \^\(GET\|HEAD\)\$\) \{ return 405; \}\n {8}return 301 https:\/\/\$host\/method\/;\n {4}\}/
      : /location = \/method \{\n {8}if \(\$request_method !~ \^\(GET\|HEAD\)\$\) \{ return 405; \}\n {8}return 301 \/method\/;\n {4}\}/);
    assert.match(output, /location = \/method\/ \{[\s\S]*?try_files \/method\/index\.html =404;/);
    // Every company server types the film files: stock mime.types has no text/vtt, and nosniff drops a mistyped track.
    const films = output.match(/location \^~ \/company-assets\/films\/ \{[\s\S]*?types \{ video\/mp4 mp4; text\/vtt vtt; image\/webp webp; image\/jpeg jpg; \}[\s\S]*?Cache-Control "public, max-age=31536000, immutable" always;[\s\S]*?\n {4}\}/g) || [];
    assert.ok(films.length > 0 && films.length === (output.match(/location \^~ \/company-assets\/ \{/g) || []).length, mode);
    assert.match(output, /location \^~ \/company-assets\/fonts\/ \{[\s\S]*?Cache-Control "public, max-age=31536000, immutable" always;/);
    assert.match(output, /location \^~ \/company-assets\/ \{[\s\S]*?Cache-Control "public, max-age=3600, must-revalidate" always;/);
    assert.match(output, /location \/ \{ return 404; \}/);
    assert.match(output, /error_page 404 \/404\.html;\n    location = \/404\.html \{\n        internal;/);
    assert.doesNotMatch(output, /proxy_redirect|proxy_cookie_domain|rewrite\s|return 302|scientific_browser_redirect|\$request_uri#/);
    // HSTS: short max-age=300 and NO preload, only on HTTPS cutover blocks.
    assert.doesNotMatch(output, /preload/i);
    if (mode === 'preview') assert.doesNotMatch(output, /Strict-Transport-Security/);
    else {
      assert.match(output, /Strict-Transport-Security "max-age=300; includeSubDomains" always;/);
      const httpBlock = output.split('server {')[1];
      assert.doesNotMatch(httpBlock, /Strict-Transport-Security/);
    }
    // The company server never reads the old app's root or names the app host.
    const company = output.split('server {').find(block => /listen (?:127\.0\.0\.1:8088|443 ssl);\n    server_name (?:localhost|violema\.com)/.test(block));
    assert.ok(company, `${mode} company server`);
    assert.doesNotMatch(company.replace(/#.*$/gm, ''), /frontend\/dist|agent\.purpleorange\.ai/);
  }
});

test('preview binds only loopback; renderer defaults to preview and rejects injection or install flags', () => {
  const preview = render();
  assert.deepEqual([...preview.matchAll(/listen ([^;]+);/g)].map(match => match[1]), ['127.0.0.1:8088', '127.0.0.1:8089']);
  for (const companyRoot of ['/tmp/x; include /etc/passwd', '/tmp/../backend', '/tmp/path with spaces', 'relative']) assert.throws(() => render({ companyRoot }));
  assert.throws(() => render({ companyRoot: '/tmp/same', legacyRoot: '/tmp/same' }));
  const result = spawnSync(process.execPath, [resolve(packet, 'render.mjs'), '--install'], { encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, '');
});

test('fresh source inventory: app routes, callbacks, cookie and one-process assumptions remain visible', () => {
  const source = read('backend/src/server.ts');
  for (const route of ['/api/auth/:provider/callback', '/api/slack/events', '/api/slack/interactions', '/api/email/postmark/webhook', '/api/billing/stripe/webhook', '/api/brief-charts', '/api/generated-screenshots']) assert.ok(source.includes(`'${route}'`), route);
  for (const name of ['AUTH_PUBLIC_URL', 'AUTH_COOKIE_DOMAIN', 'PUBLIC_APP_URL', 'APP_BASE_URL']) assert.ok(source.includes(`process.env.${name}`), name);
  assert.match(source, /Date\.now\(\) - payload\.issuedAt > 1000 \* 60 \* 15/);
  assert.match(read('deploy/ecosystem.config.cjs'), /instances: 1/);
  assert.ok(read('frontend/src/lib/auth.ts').includes("fetch('/api/auth/session'"));
  for (const route of ['/login', '/signup', '/plans', '/pricing', '/settings/billing', '/connect/slack', '/integrations', '/settings', '/admin', '/dashboard', '/dashboard/agents']) assert.ok(read('frontend/src/App.tsx').includes(`path="${route}"`), route);
});

test('prepared runtime patch remains applicable without modifying its target files', () => {
  const result = spawnSync('git', ['apply', '--check', 'deploy/scientific-site/runtime-origin-changes.patch'], { cwd: repo, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
});

// routing.mjs keeps its own list in the order the committed templates were rendered, and each route also needs a
// location on the live vhost, so it is checked against the company site's page registry rather than derived from it.
test('the modelled company pages are exactly the pages the company site builds', () => {
  const modelled = [...new Set(companyPages.map(([, file]) => file).filter(file => file.endsWith('.html')))].sort();
  assert.deepEqual(modelled, PAGES.filter(page => !page.notFound).map(page => `/${page.file}`).sort());
});

test('the live-vhost fields snippet holds exactly the modelled field routes', () => {
  const snippet = readFileSync(resolve(packet, 'fields.nginx.conf.snippet'), 'utf8');
  const exact = [...snippet.matchAll(/location = (\S+) \{/g)].map(match => match[1]);
  assert.deepEqual(exact, companyPages.filter(([route]) => route.startsWith('/fields/')).map(([route]) => route));
  for (const block of snippet.split('location = ').slice(1)) {
    assert.match(block, /if \(\$request_method !~ \^\(GET\|HEAD\)\$\) \{ return 405; \}/);
    if (block.startsWith('/fields/quantum-advantage {')) assert.match(block, /return 301 https:\/\/\$host\/fields\/quantum-advantage\/;/);
    else assert.match(block, /try_files \/fields\/quantum-advantage\/index\.html =404;/);
  }
  assert.doesNotMatch(snippet, /preload/i);
  assert.match(snippet, /^    # BEGIN VIOLEMA FIELDS\n[\s\S]*\n    # END VIOLEMA FIELDS\n$/);
});

test('the live-vhost films snippet holds exactly the modelled film routes and types the film assets', () => {
  const snippet = readFileSync(resolve(packet, 'films.nginx.conf.snippet'), 'utf8');
  const exact = [...snippet.matchAll(/location = (\S+) \{/g)].map(match => match[1]);
  assert.deepEqual(exact, companyPages.filter(([route]) => route.startsWith('/films/')).map(([route]) => route));
  for (const route of exact) assert.equal(classify({ target: route }).kind, 'company', route);
  for (const block of snippet.split('location ').slice(1)) assert.match(block, /if \(\$request_method !~ \^\(GET\|HEAD\)\$\) \{ return 405; \}/);
  for (const block of snippet.split('location = ').slice(1)) {
    if (block.startsWith('/films/zero-babies {')) assert.match(block, /return 301 https:\/\/\$host\/films\/zero-babies\/;/);
    else assert.match(block, /try_files \/films\/zero-babies\/index\.html =404;/);
  }
  // Stock mime.types has no text/vtt, and with nosniff a mistyped caption track is dropped.
  const assets = snippet.match(/location \^~ \/company-assets\/films\/ \{[\s\S]*?\n    \}/)?.[0];
  assert.ok(assets, 'the film assets have their own location');
  assert.match(assets, /types \{ video\/mp4 mp4; text\/vtt vtt; image\/webp webp; image\/jpeg jpg; \}/);
  assert.match(assets, /Cache-Control "public, max-age=31536000, immutable" always;/);
  // A location's own add_header drops the server's, so each location that serves content repeats every server-level header.
  for (const block of snippet.split('location ').slice(1)) {
    if (block.includes('return 301 ')) continue;
    for (const header of ['X-Content-Type-Options "nosniff"', 'X-Frame-Options "SAMEORIGIN"', 'Referrer-Policy "strict-origin"', 'Strict-Transport-Security "max-age=300; includeSubDomains"']) assert.ok(block.includes(`add_header ${header} always;`), header);
  }
  assert.doesNotMatch(snippet, /preload/i);
  assert.match(snippet, /^    # BEGIN VIOLEMA FILMS\n[\s\S]*\n    # END VIOLEMA FILMS\n$/);
});

test('library overlay serves all and only registered reading routes with read-only headers',async()=>{
  const { renderLibrary }=await import('../library.mjs');
  const snippet=renderLibrary();
  const expected=PAGES.filter(p=>p.route.startsWith('/library/')||p.route==='/art/');
  const blocks=snippet.split('    location = ').slice(1);
  assert.equal(blocks.length,expected.length*3);
  for(const {route,file} of expected){
    for(const path of [route,route.slice(0,-1),'/'+file]){
      const block=blocks.find(b=>b.startsWith(path+' {'));
      assert.ok(block,path);
      assert.ok(block.includes('if ($request_method !~ ^(GET|HEAD)$) { return 405; }'));
      if(path===route.slice(0,-1)){
        assert.ok(block.includes(`return 301 https://$host${route};`),path);
      }else{
        assert.ok(block.includes('try_files /'+file+' =404;'),path);
        assert.ok(block.includes('add_header X-Frame-Options "SAMEORIGIN" always;'));
        assert.ok(block.includes('add_header Strict-Transport-Security "max-age=300; includeSubDomains" always;'));
      }
    }
  }
  assert.doesNotMatch(snippet, /preload/i);
});
