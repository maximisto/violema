# Violema Open-Science Deposits (Zenodo DOIs & OSF Pre-Registration)

This folder contains ready-to-upload deposit metadata and pre-registration text so Violema can establish lasting, citable, high-authority open-science links (`zenodo.org`, `osf.io`, OpenAlex, DataCite, and Google Scholar) **before** sending any outside outreach.

Nothing in this directory is published automatically, and nothing here is copied into `company-site/dist/`.

## Step-by-Step Publishing Guide (~10 minutes)

### 1. Zenodo Deposit A: Fe4S4 Quantum Advantage Benchmark Record
1. Sign in at `https://zenodo.org/` with your ORCID (`0009-0009-9354-2207`).
2. Run `node company-site/scripts/export-open-science.mjs --stage` (after `npm run build` inside `company-site/`).
3. Upload the files staged in `company-site/.open-science-staging/zenodo-fe4s4/`:
   - `fe4s4-benchmark.json`
   - `release-20261104-df24c20-quantum-advantage.SHA256SUMS`
   - `release-20261104-df24c20-quantum-advantage.SHA256SUMS.ots`
   - `README.md`
4. Copy metadata fields from `company-site/open-science/zenodo-fe4s4/metadata.json` (title, creators, license `CC-BY-4.0`, keywords, related identifiers linking `https://violema.com/records/fe4s4-benchmark/record/`).
5. Publish to mint the permanent DOI (and reserve/record the concept DOI so future amendments attach cleanly).

### 2. Zenodo Deposit B: PsychDoc Prepared Evidence Corpus
1. Create a second upload at `https://zenodo.org/`.
2. Upload the files staged in `company-site/.open-science-staging/zenodo-psilocybin-corpus/`:
   - `psychdoc.json`
   - `evidence-map.json`
   - `sypres-primary-trials.json`
   - `stage-b-snapshot.json`
   - `portability-receipt.json`
   - `provenance.md`
   - `README.md`
3. Copy metadata fields from `company-site/open-science/zenodo-psilocybin-corpus/metadata.json`, which explicitly credits upstream SYPRES (`10.5281/zenodo.17657950`, relation `isDerivedFrom`) and links `https://violema.com/demo/` and `https://violema.com/library/`.
4. Publish to mint the permanent DOI.

### 3. OSF Pre-Registration: Fe4S4 Benchmark Outcome Rules
1. Sign in at `https://osf.io/` with your ORCID (`0009-0009-9354-2207`).
2. Create a new public OSF project titled **Fe4S4 CAS(54,36) Quantum Advantage Benchmark Protocol (Violema)**.
3. Attach the files from `zenodo-fe4s4/` and paste the completed protocol text from `company-site/open-science/osf-fe4s4-preregistration.md` into a registration template (Open-Ended Registration or Prereg Challenge style).
4. Record the minted OSF registration URL / DOI.

## After Publishing
1. Add the minted Zenodo DOIs to your ORCID profile (`https://orcid.org/0009-0009-9354-2207`) under **Works**, and add `https://violema.com/` under **Websites & Social Links**.
2. Add `"sameAs": ["https://doi.org/<fe4s4-doi>", "<osf-url>"]` to the Fe4S4 `Dataset` JSON-LD in `company-site/lib/records.mjs` and `"sameAs": "https://doi.org/<corpus-doi>"` to `/demo/` in `company-site/lib/pages.mjs`.
3. Only after the DOIs and OSF URL are live, review `OUTREACH_APPROVAL_QUEUE.md` one item at a time.
