// Run axe-core on a local HTML file and print its WCAG 2.1 A and AA violations as JSON, one entry per failing node.
//   node axe_run.js /path/to/index.html /path/to/axe.min.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const [file, axePath] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.resolve(file));
  await page.addScriptTag({ content: fs.readFileSync(axePath, 'utf8') });
  const out = await page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    const rows = [];
    for (const v of r.violations) {
      for (const n of v.nodes) {
        let el = null;
        try { el = document.querySelector(n.target[0]); } catch (e) {}
        const sec = el ? el.closest('section.page') : null;
        rows.push({ id: v.id, impact: v.impact, help: v.help, page: sec ? sec.id : '', html: n.html.slice(0, 200) });
      }
    }
    return rows;
  });
  console.log(JSON.stringify(out));
  await browser.close();
})().catch((e) => { console.log(JSON.stringify([{ id: 'axe-did-not-run', impact: 'serious', help: String(e).slice(0, 200), page: '', html: '' }])); });
