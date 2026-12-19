import { pathToFileURL } from 'node:url';
import { backend, companyPages, notFoundPage, protectedPath } from './routing.mjs';

const banner = '# INERT PREPARATION ONLY. Do not include alongside the active vhost.\n# Rendered by deploy/scientific-site/render.mjs; see migration handoff.\n# One EXISTING backend/state/scheduler. No second process is created.\n';
const readOnly = '        if ($request_method !~ ^(GET|HEAD)$) { return 405; }\n';

function proxyLocations() {
  const body = `        proxy_pass ${backend};
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header Connection '';
        proxy_buffering off;
        proxy_cache off;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;`;
  return ['= /api', '^~ /api/'].map(location => `    location ${location} {\n${body}\n    }`).join('\n');
}

// Short initial HSTS (no preload) for HTTPS blocks only; extend after confirming HTTPS across subdomains.
const hstsHeader = '    add_header Strict-Transport-Security "max-age=300; includeSubDomains" always;\n';
const securityHeaders = (tls = false) => `        add_header X-Content-Type-Options nosniff always;
        add_header X-Frame-Options SAMEORIGIN always;
        add_header Referrer-Policy strict-origin always;${tls ? '\n        add_header Strict-Transport-Security "max-age=300; includeSubDomains" always;' : ''}`;

function common(tls = false) {
  return `    # Return-only if is intentional: protect source paths before ^~ locations.
    if ($scientific_protected_path) { return 404; }
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin always;
${tls ? hstsHeader : ''}${proxyLocations()}`;
}

function isSlashlessDirectoryRoute(route, file) {
  return file.endsWith('/index.html') && file !== '/index.html' && `${route}/index.html` === file;
}

function companyLocations(companyRoot, { tls = false } = {}) {
  const exact = companyPages.map(([route, file]) => {
    if (isSlashlessDirectoryRoute(route, file)) {
      const target = tls ? `https://$host${route}/` : `${route}/`;
      return `    location = ${route} {\n${readOnly}        return 301 ${target};\n    }`;
    }
    return `    location = ${route} {\n${readOnly}        try_files ${file} =404;\n    }`;
  }).join('\n');
  // A location-level add_header drops the server-level ones, so blocks that set Cache-Control repeat security headers.
  return `    root ${companyRoot};
    error_page 404 ${notFoundPage};
    location = ${notFoundPage} {
        internal;
        add_header Cache-Control no-cache always;
${securityHeaders(tls)}
    }
${exact}
    location ^~ /company-assets/fonts/ {
${readOnly}        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
${securityHeaders(tls)}
    }
    location ^~ /company-assets/ {
${readOnly}        try_files $uri =404;
        add_header Cache-Control "public, max-age=3600, must-revalidate" always;
${securityHeaders(tls)}
    }
    # Stock mime.types has no text/vtt, and with nosniff a browser drops a mistyped caption track.
    location ^~ /company-assets/films/ {
${readOnly}        types { video/mp4 mp4; text/vtt vtt; image/webp webp; image/jpeg jpg; }
        default_type application/octet-stream;
        try_files $uri =404;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
${securityHeaders(tls)}
    }
    # The old workspace app moved to agent.purpleorange.ai: its pages, assets and
    # unknown paths are the company 404 page, never a redirect or the legacy SPA.
    location / { return 404; }`;
}

function appLocations(legacyRoot) {
  return `    root ${legacyRoot};
    index index.html;
    location / {
${readOnly}        try_files $uri $uri/ /index.html;
    }`;
}

function pathArgument(value, name) {
  if (!/^\/(?:[A-Za-z0-9_.-]+\/)*[A-Za-z0-9_.-]+$/.test(value) || value.split('/').includes('..')) throw new Error(`${name} must be an absolute nginx-safe path without spaces or traversal`);
  return value;
}

export function render({ mode = 'preview', companyRoot = '/var/www/nexus/company-site/dist', legacyRoot = '/var/www/nexus/frontend/dist' } = {}) {
  if (!['preview', 'cutover'].includes(mode)) throw new Error('mode must be preview or cutover');
  pathArgument(companyRoot, 'companyRoot');
  pathArgument(legacyRoot, 'legacyRoot');
  if (companyRoot === legacyRoot) throw new Error('company and app roots must differ');
  const maps = `# Place this map directive in nginx http context, never inside server.
map $uri $scientific_protected_path {
    default 0;
    "~*${protectedPath}" 1;
}
`;
  const server = (listen, name, tls, content) => `server {
    listen ${listen};
    server_name ${name};
${tls}${common(Boolean(tls))}
${content}
}
`;
  if (mode === 'preview') return banner + '# LOOPBACK ONLY. Requires a separately approved local backend fixture on :3001.\n' + maps + server('127.0.0.1:8088', 'localhost', '', companyLocations(companyRoot, { tls: false })) + server('127.0.0.1:8089', 'localhost', '', appLocations(legacyRoot));
  const tls = name => `    ssl_certificate /etc/letsencrypt/live/${name}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${name}/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
`;
  const httpOnly = `    location / {
${readOnly}        return 308 https://$host$request_uri;
    }`;
  return banner + '# TLS paths are prerequisites, NOT evidence certificates exist.\n' + maps
    + server('80', 'violema.com www.violema.com agent.purpleorange.ai', '', httpOnly)
    + server('443 ssl', 'violema.com www.violema.com', tls('violema.com'), companyLocations(companyRoot, { tls: true }))
    + server('443 ssl', 'agent.purpleorange.ai', tls('agent.purpleorange.ai'), appLocations(legacyRoot));
}

// stdout only: this command cannot install config, reload services, edit env,
// mutate DNS/providers, start PM2, or read secrets. The caller chooses any file.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const options = {};
  const names = { '--mode': 'mode', '--company-root': 'companyRoot', '--legacy-root': 'legacyRoot' };
  for (let i = 0; i < args.length; i += 2) {
    if (!names[args[i]] || !args[i + 1]) throw new Error('Usage: node render.mjs [--mode preview|cutover] [--company-root /absolute/path] [--legacy-root /absolute/path]');
    options[names[args[i]]] = args[i + 1];
  }
  process.stdout.write(render(options));
}
