// Generate the exact nginx locations for the public library only. Writes to stdout.
import { pathToFileURL } from 'node:url';
import { companyPages } from './routing.mjs';

export function renderLibrary() {
  const locations=companyPages.filter(([route])=>/^\/(library|art)(\/|$)/.test(route));
  const blocks=locations.map(([route,file])=>{
    if(!/^\/(?:library|art)(?:\/[a-z0-9-]+)?(?:\/(?:index\.html)?)?$/.test(route)
      || !/^\/(?:library|art)(?:\/[a-z0-9-]+)?\/index\.html$/.test(file))throw Error('Unexpected library path');
    if (route === file.slice(0, -'/index.html'.length)) {
      return `    location = ${route} {
        if ($request_method !~ ^(GET|HEAD)$) { return 405; }
        return 301 https://$host${route}/;
    }`;
    }
    return `    location = ${route} {
        if ($request_method !~ ^(GET|HEAD)$) { return 405; }
        root /var/www/violema-science/current;
        try_files ${file} =404;
        add_header Cache-Control "no-cache" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header Referrer-Policy "strict-origin" always;
        add_header Strict-Transport-Security "max-age=300; includeSubDomains" always;
    }`;
  });
  return '    # BEGIN VIOLEMA LIBRARY\n'+blocks.join('\n')+'\n    # END VIOLEMA LIBRARY\n';
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)process.stdout.write(renderLibrary());
