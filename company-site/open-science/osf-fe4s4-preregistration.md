# OSF Pre-Registration Draft: Fe4S4 CAS(54,36) Quantum Advantage Benchmark

> **Status:** Draft protocol, not yet registered on OSF. This document contains verified facts from `company-site/lib/fe4s4-figures.mjs` and `company-site/lib/records.mjs` (checked against primary sources 2026-10-24, amended 2026-10-31 and 2026-11-05).

## 1. Title
Can quantum assistance halve the time to a verified `[Fe4S4(SCH3)4]2-` CAS(54,36) ground-state energy result at a matched budget?

## 2. Canonical Record & Timestamp Anchor
- **Full record URL:** https://violema.com/records/fe4s4-benchmark/record/
- **Overview URL:** https://violema.com/records/fe4s4-benchmark/
- **Prior OpenTimestamps anchor:** Release `20261104-df24c20`, manifest SHA-256 `6fb0ba55bd4c84f54d18b996aaac1bc30b639260a6fe160a3f4ac1472aaf266b`, submitted `2026-11-05`, Bitcoin block `974660` (`2026-11-05`).
- **Creator:** Max Markovtsev, Violema, Inc. (ORCID: `0009-0009-9354-2207`).

## 3. Target Problem & Reference Energy
- **Active space:** 54 electrons in 36 spatial orbitals (`CAS(54,36)`, 27 alpha + 27 beta).
- **Determinant space:** `C(36, 27)^2 = 8,862,957,169,158,400` determinants (`1,171,176,483,067,360` singlet `S = 0` subspace).
- **Provisional reference energy (frozen at registration):** `-327.247036 Eh` (Zhai et al., arXiv `2601.04621`, `2026-01-08`, spin-adapted DMRG with entanglement-minimized orbitals, `D = 20,000`, spin isomer BS3).
- **Pass line:** Reference plus `1.6 mEh` (`-327.245436 Eh`, approximately `1.004 kcal/mol`). Any verified variational energy at or below this line passes. This tolerance is a Violema policy choice, not a claim of experimental accuracy.
- **Historical context (excluded from test):** IBM and RIKEN SQD posted `-326.913 Eh` (`334.04 mEh` above reference, `2025-11-11`), TrimCI posted `-327.175 Eh` (`72.04 mEh` above reference, `2025-11-20`), GPU DMRG (Legeza et al., `2026-03-30`) posted `-327.24466 Eh` (`2.38 mEh` above reference).

## 4. Test Window, Budget & Speed Threshold
- **Quantum dossier public deadline:** `2027-07-04` (`23:59 UTC`).
- **Challenge window:** `180` days following dossier publication.
- **Single judgment cutoff:** `2027-12-31`.
- **Budget ceiling per run:** `US$100,000` (for context, 36,000 s of QPU time at IBM's checked `2026-10-24` pay-as-you-go rate of `US$96/min` is `US$57,600` before classical supercomputer time).
- **Elapsed-time ceiling:** `168` hours (7 days).
- **Speed threshold:** `>= 2.0x` conservative lower bound on verified time-to-target (classical time / slowest quantum run across the required ten-run protocol).

## 5. Key Amendments Included Before Registration
- **Amendment 1 (`2026-10-31`):** Separate bound entries per team so an earlier failing dossier from one team cannot lock out a later positive dossier from another team. Each quantum submission must also report workflow performance without the quantum step. Positive dossiers are ranked by outcome tier, confirmation count, conservative speed lower bound, earliest RFC 3339 public timestamp, and ascending UTF-16 source identifier.
- **Amendment 2 (`2026-11-05`):** Ceiling rule applies when every required classical family qualifies and no public classical run reaches the target within both ceilings (a quantum submission meeting the ten-run rule then passes if `168 / slowestQuantumHours >= 2.0`). Prices are frozen at registration, failed tests read `Not met under this test (2027)`, and the singlet check is explicitly stated.

## 6. Non-Overlapping Outcome Tiers (Applied Once at Cutoff)
1. **Established (`o-established-benchmark`):** Positive, at least 2 independent positive confirmations, no decisive contradictory reproduction.
2. **Active debate (`o-contested`):** Positive, and at least 1 decisive contradictory reproduction exists.
3. **Speculation, awaiting confirmation (`o-positive-awaiting-confirmation`):** Positive, fewer than 2 independent positive confirmations, no decisive contradictory reproduction.
4. **Not met (2027) (`o-threshold-not-met`):** Every bound dossier fails (speed upper bound `< 2.0` or misses the ten-run rule).
5. **Speculation, inconclusive (`o-otherwise`):** No positive dossier, at least 1 eligible inconclusive dossier.
6. **Speculation, lapsed (`o-lapsed`):** No complete, eligible dossier public by `2027-07-04`.

## 7. Governance & Conflicts of Interest
Violema, Inc. builds scientific evidence records and has a commercial interest in this benchmark being read. No domain expert has reviewed this draft yet, and no hardware or software team named in the historical timeline has agreed to participate.
