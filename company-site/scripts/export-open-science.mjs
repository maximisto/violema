import { mkdir, copyFile, readFile, rm, access } from 'node:fs/promises';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const openScienceDir = join(root, 'open-science');
const distDataDir = join(root, 'dist/company-assets/data');
const stagingRoot = join(root, '.open-science-staging');

export const DEPOSITS = [
  {
    id: 'zenodo-fe4s4',
    metadataFile: 'zenodo-fe4s4/metadata.json',
    readmeFile: 'zenodo-fe4s4/README.md',
    files: [
      ['fe4s4-benchmark.json', join(distDataDir, 'fe4s4-benchmark.json')],
      [
        'release-20261104-df24c20-quantum-advantage.SHA256SUMS',
        join(root, 'data/anchors/20261104-df24c20/release-20261104-df24c20-quantum-advantage.SHA256SUMS'),
      ],
      [
        'release-20261104-df24c20-quantum-advantage.SHA256SUMS.ots',
        join(root, 'data/anchors/20261104-df24c20/release-20261104-df24c20-quantum-advantage.SHA256SUMS.ots'),
      ],
    ],
  },
  {
    id: 'zenodo-psilocybin-corpus',
    metadataFile: 'zenodo-psilocybin-corpus/metadata.json',
    readmeFile: 'zenodo-psilocybin-corpus/README.md',
    files: [
      ['psychdoc.json', join(root, 'data/psychdoc.json')],
      ['evidence-map.json', join(root, 'data/evidence-map.json')],
      ['sypres-primary-trials.json', join(root, 'data/sypres-primary-trials.json')],
      ['stage-b-snapshot.json', join(root, 'data/stage-b-snapshot.json')],
      ['portability-receipt.json', join(root, 'data/portability-receipt.json')],
      ['provenance.md', join(root, 'data/provenance.md')],
    ],
  },
];

export async function validateDeposits() {
  const results = [];
  for (const deposit of DEPOSITS) {
    const raw = await readFile(join(openScienceDir, deposit.metadataFile), 'utf8');
    const parsed = JSON.parse(raw);
    const meta = parsed.metadata;
    if (!meta?.title || !meta?.upload_type || !meta?.license || !Array.isArray(meta?.creators) || meta.creators.length === 0) {
      throw new Error(`Incomplete Zenodo metadata in ${deposit.metadataFile}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.publication_date)) {
      throw new Error(`Invalid publication_date in ${deposit.metadataFile}`);
    }
    for (const creator of meta.creators) {
      if (creator.orcid && !/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(creator.orcid)) {
        throw new Error(`Invalid ORCID ${creator.orcid} in ${deposit.metadataFile}`);
      }
    }
    results.push({ id: deposit.id, title: meta.title, fileCount: deposit.files.length });
  }
  return results;
}

export async function stageDeposits() {
  await validateDeposits();
  await rm(stagingRoot, { recursive: true, force: true });
  for (const deposit of DEPOSITS) {
    const target = join(stagingRoot, deposit.id);
    await mkdir(target, { recursive: true });
    await copyFile(join(openScienceDir, deposit.metadataFile), join(target, 'metadata.json'));
    await copyFile(join(openScienceDir, deposit.readmeFile), join(target, 'README.md'));
    for (const [destName, srcPath] of deposit.files) {
      await access(srcPath);
      await copyFile(srcPath, join(target, destName));
    }
  }
  return stagingRoot;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const doStage = process.argv.includes('--stage');
  if (doStage) {
    const out = await stageDeposits();
    console.log(`Staged ${DEPOSITS.length} Zenodo deposit bundles in ${out}`);
  } else {
    const summary = await validateDeposits();
    console.log(`Validated ${summary.length} Zenodo deposit definitions:`, summary);
  }
}
