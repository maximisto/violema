import { escapeHTML as e } from './render.mjs';

const paper = 'https://www.nejm.org/doi/pdf/10.1056/NEJMoa2206443';
const plan = 'https://cdn.clinicaltrials.gov/large-docs/00/NCT03775200/SAP_001.pdf';
const trial = { doi: '10.1056/NEJMoa2206443', reference: 'N Engl J Med. 2022, 387(18), 1637–1648' };
const followUp = { doi: '10.1016/j.jad.2023.01.108', reference: 'J Affect Disord. 2023, 327, 120–127' };
const rows = [
  {
    id: 'visit', outcome: 'Response', window: 'At week 12', counts: [26, 13],
    meaning: 'At this visit, the MADRS depression score had fallen at least 50% from baseline.',
    estimate: 'Odds ratio 2.2 · 95% CI 1.0–5.0 · P = 0.052',
    label: '2022 · Supplemental Table 5, Wk 12',
    url: 'https://www.nejm.org/doi/suppl/10.1056/NEJMoa2206443/suppl_file/nejmoa2206443_appendix.pdf'
  },
  {
    id: 'sustained', outcome: 'Sustained response', window: 'Week 3 through 12', counts: [16, 8],
    meaning: 'Response had to be present at week 3 and at every scheduled visit through week 12. A response at the last visit alone was insufficient.',
    estimate: 'Odds ratio 2.2 · 95% CI 0.9–5.4',
    label: '2022 · Table 2, sustained response', url: paper + '#page=7'
  },
  {
    id: 'later', outcome: 'New depression treatment', window: 'After week 3 through 12', counts: [26, 16],
    meaning: 'These participants started another depression treatment after week 3 through week 12. The count tells us neither why they started nor how they responded.',
    label: '2022 · p. 1641, treatment starts', url: paper + '#page=5'
  },
  {
    id: 'total', outcome: 'New depression treatment', window: 'By week 12', counts: [30, 30],
    meaning: 'By week 3, 4 of 79 in the 25 mg group and 14 of 79 in the 1 mg group had started another treatment. The cumulative totals matched by week 12.',
    label: '2023 · Table S2, cumulative starts',
    report: followUp,
    url: 'https://kclpure.kcl.ac.uk/ws/portalfiles/portal/203257128/001_Exploratory_Endpoints_Manuscript_v5.4_Clean_20230121.pdf#page=37'
  }
];

function row(item) {
  const { doi, reference } = item.report || trial;
  return `<tr id="which-26-${item.id}" data-case="${item.id}" data-doi="${doi}" data-reference="${reference}" data-meaning="${e(item.meaning)}">
    <th scope="row">${item.outcome}<small>${item.window}</small></th>
    ${item.counts.map(n => `<td>${n}/79</td>`).join('')}
    <td><a href="${item.url}">${item.label} ↗</a><small>${item.estimate || 'Descriptive counts'}</small></td>
  </tr>`;
}

export function which26() {
  return `<section class="chapter counts" id="which-26" aria-labelledby="count-title">
    <div class="count-top"><span class="folio">Goodwin et al. &nbsp; / &nbsp; COMP001</span><a href="#which-26" aria-label="Permalink to Which 26?">Permalink</a></div>
    <h2 id="count-title">What does 26 of 79 count?</h2>
    <p>In the 25 mg group, 26 of 79 met the response criterion at week 12. Separately, 26 of 79 started another depression treatment after week 3 through week 12. The overlap is unknown.</p>
    <div class="count-tool" hidden>
      <div class="count-switches">
        <div role="group" aria-label="Outcome">
          <button type="button" data-outcome="response">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h5l3-8 4 16 3-8h5"/></svg>Response
          </button>
          <button type="button" data-outcome="treatment">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 12 4a5.66 5.66 0 0 1 8 8l-8 8a5.66 5.66 0 0 1-8-8Zm4-4 8 8"/></svg>New treatment
          </button>
        </div>
        <div role="group" aria-label="Time window">
          <button type="button" data-window="visit"></button>
          <button type="button" data-window="sustained"></button>
        </div>
      </div>
      <div class="count-readout" role="status" aria-live="polite" aria-atomic="true">
        <div class="count-arms">
          ${[25, 1].map(dose => `<div class="count-arm">
            <span class="count-track" aria-hidden="true"><i></i><span class="count-sheen"></span></span>
            <span class="count-dose">${dose} mg</span><strong></strong>
          </div>`).join('')}
        </div>
        <div class="count-reading">
          <h3></h3><p></p><strong></strong>
          <div class="count-actions"><a></a>
            <button hidden type="button" data-cite aria-haspopup="dialog">Cite result</button>
          </div>
        </div>
      </div>
      <div class="count-swap">
        <button type="button" data-swap>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h17l-4-4M21 17H4l4 4"/></svg>
          <span>Show the other 26</span>
        </button>
      </div>
      <div class="count-fix">
        <b>Does 26 of 79 fit sustained response?</b>
        <button type="button" data-repair="visit">Keep 26 of 79</button>
        <button type="button" data-repair="sustained">Keep sustained response</button>
      </div>
    </div>
    <p class="count-limit">Sustained response required more than a single visit. In the 25 mg group, 16 of 79 met that criterion. The denominators give group sizes in the analysis. Attendance could differ. The counts cannot tell us who relapsed.</p>
    <table>
      <caption>Goodwin et al. · COMP001 (NCT03775200)<small>Two reports from one trial of 233 people · 25 mg and 1 mg groups shown</small></caption>
      <thead><tr><th scope="col">Outcome and timing</th><th scope="col">25 mg</th><th scope="col">1 mg</th><th scope="col">Goodwin et al. · Source</th></tr></thead>
      <tbody>${rows.map(row).join('')}</tbody>
    </table>
    <div class="count-notes">
      <div><h3>At a visit or across visits?</h3>
        <p>Response means at least a 50% drop in MADRS depression score from baseline. Sustained response required that drop at week 3 and every later visit through week 12. Both reported odds ratios round to 2.2. Their confidence intervals differ. The rounded limit of 1.0 does not establish benefit.</p>
        <p>The primary result was a <a href="${paper}#page=7">week 3 score difference of −6.6 points</a> (25 mg vs 1 mg, 95% CI −10.2 to −2.9). The 10 mg comparison stopped the formal testing sequence before the secondary outcomes. Lasting benefit remains uncertain.</p>
      </div>
      <div><h3>When did treatment start?</h3>
        <p>By week 3, 4/79 in the 25 mg group and 14/79 in the 1 mg group had started another depression treatment. The <a href="https://ars.els-cdn.com/content/image/1-s2.0-S016503272300126X-mmc1.docx">2023 supplement, Table S2 (Word)</a> reports cumulative totals for the same trial.</p>
        <p>The <a href="${plan}#page=73">plan, pp. 73–74</a> generally counted new treatment as nonresponse. If medication began on an assessment day, that visit remained eligible and the rule began at the next assessment. Its actual impact is unknown. For <a href="${plan}#page=75">sustained response, p. 75</a>, starting another treatment counted against both definitions.</p>
      </div>
    </div>
    <p class="count-hold"><strong>Review pending.</strong> The week 12 visit counts come from the indexed text of Supplemental Table 5. Visual verification of that row and independent review of the treatment rules are pending. The sustained counts above come from the paper. The archived SYPRES comparator differs. Its estimate remains withheld pending reconciliation.</p>
    <dialog class="count-citation" aria-labelledby="citation-title">
      <form method="dialog"><span class="folio">COMP001 · NCT03775200</span><button aria-label="Close citation" type="submit">×</button></form>
      <h3 id="citation-title"></h3>
      <p data-result></p>
      <p data-citation></p>
      <a data-original>Read the source ↗</a>
      <div class="count-copy">
        <button type="button" data-copy="citation">Copy citation</button>
        <button type="button" data-copy="view">Copy view link</button>
      </div>
      <label hidden>Copy manually<textarea readonly rows="4"></textarea></label>
      <small role="status"></small>
    </dialog>
    <script type="module" src="/company-assets/browser/which-26.mjs"></script>
  </section>`;
}
