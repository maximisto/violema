import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';

const library = new URL('../dist/library/', import.meta.url);
const record = 'c-mouse-spines-persist';
const page = await readFile(new URL(record + '/index.html', library), 'utf8');

test('Only the mouse spine record loads the light sheet', async () => {
  const records = (await readdir(library, {withFileTypes:true})).filter(d => d.isDirectory());
  for (const {name} of records) {
    const html = await readFile(new URL(name + '/index.html', library), 'utf8');
    for (const part of ['href="#spines"', 'id="spines"', 'spines.css', 'spines.mjs', 'spines/wide1.webp']) {
      assert.equal(html.includes(part), name === record, name + ' ' + part);
    }
  }
  assert.ok(page.includes('/?claim=' + record + '#example'));
  assert.ok(page.includes('id="history"'));
});

test('Both responsive compositions include the same three visits', async () => {
  for (const size of ['wide','narrow']) {
    for (const day of [1,7,34]) {
      const path = 'company-assets/spines/' + size + day + '.webp';
      assert.ok(page.includes('/' + path));
      assert.ok((await stat(new URL('../' + path, library))).size > 1000);
    }
  }
});

test('The source and limits of the drawing are readable without JavaScript', () => {
  const viewer = page.split('id="spines"')[1].split('</section>')[0];
  for (const point of ['Illustration','four mice','49% ± 10%','52% ± 12%','34% ± 10%','37% ± 12%',
    'compared with saline','p = 0.9','total spine density','Figure 2D','shaoNeuron2021.pdf#page=5']) {
    assert.ok(viewer.includes(point),point);
  }
});
