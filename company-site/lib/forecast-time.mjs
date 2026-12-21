// A counterfactual forecast. Publication timing and participant flow are
// separate checks. Never count the preprint and journal as two experiments.
const links = [
  ['Trial protocol', 'https://pubmed.ncbi.nlm.nih.gov/29793902/'],
  ['Registration numbers', 'https://www.medrxiv.org/content/10.1101/2020.01.17.20017897v1.full'],
  ['2019 preprint', 'https://www.medrxiv.org/content/10.1101/19008797v1'],
  ['Tables 1–2 and Fig. 2', 'https://www.medrxiv.org/content/10.1101/19008797v1.full.pdf#page=11'],
  ['2021 journal article', 'https://pubmed.ncbi.nlm.nih.gov/33482007/'],
];

export function forecastTime() {
  return `<article id="exp-timing" aria-labelledby="time-title">
    <div class="ft-layout">
      <div class="ft-top">
        <span class="exp-tag">Walking after stroke · Jie et al.</span>
        <h3 id="time-title">What was<br><em>already known?</em></h3>
      </div>
      <figure class="ft-scene" aria-label="Walking speed after training and trial headcounts">
        <div class="ft-time">
          <div class="ft-sky" aria-hidden="true"><canvas width="1200" height="640"></canvas></div>
          <div class="ft-marks">
            <div data-left><strong>2019</strong><span>Earlier record?</span></div>
            <div><strong>31 Dec 2020</strong><span>Forecast cutoff</span></div>
            <div data-right><strong>2021</strong><span>Journal</span></div>
          </div>
        </div>
        <figcaption class="ft-effect">
          <span data-source-label>Journal · 2021</span>
          <strong><span class="ft-status">Reported difference in walking speed change immediately after training, implicit minus explicit, </span>+0.02 <small>m/s</small></strong>
          <span>95% CI &nbsp;−0.04 to +0.08 m/s</span>
        </figcaption>
        <div class="ft-census" hidden>
          <div class="ft-counts" data-total></div>
          <div class="ft-people" aria-hidden="true">${Array.from({length:81},()=>'<i></i>').join('')}</div>
          <div class="ft-key"><span data-implicit></span><span>41 explicit</span><span data-disputed></span></div>
          <div class="ft-picker" role="group" aria-label="Select the source for the headcount">
            <button type="button" data-count="abstract">Abstract</button>
            <button type="button" data-count="table">Table 1</button>
            <button type="button" data-count="flow">Flowchart</button>
          </div>
        </div>
      </figure>
      <div class="ft-copy">
        <div data-ft-step="intro">
          <p>It’s 31 December 2020. You predict no clear difference in walking speed between people taught with analogies and those given step-by-step cues.</p>
          <p>A 2021 paper reports just that after training. <strong>Does your prediction count?</strong></p>
        </div>
        <div data-ft-step="reveal" hidden>
          <h4 tabindex="-1" data-verdict></h4>
          <p data-reason></p>
          <div class="ft-picker" role="group" aria-label="Compare reports of the same trial">
            <button type="button" data-ft-paper="preprint">2019 preprint</button>
            <button type="button" data-ft-paper="journal">2021 paper</button>
          </div>
        </div>
        <div data-ft-step="audit" hidden>
          <h4 tabindex="-1" data-audit-title>Do the groups add up?</h4>
          <p data-count-text></p>
        </div>
        <div class="ft-actions" hidden>
          <button type="button" data-move="count">Count it</button>
          <button type="button" data-move="check"><span aria-hidden="true">«</span> Check earlier reports</button>
          <button type="button" data-move="audit" hidden>Check the headcount <span aria-hidden="true">→</span></button>
          <button type="button" data-move="back" hidden>Back to the timeline</button>
          <button type="button" data-move="reset" hidden>Start over</button>
        </div>
        <div class="ft-status" role="status" aria-atomic="true"></div>
      </div>
    </div>
    <details class="exp-notes ft-notes">
      <summary>Trace the evidence and the trial IDs</summary>
      <p><strong>One trial, two identifiers.</strong> The protocol lists NTR6272. A process evaluation connects it to NL6133, the identifier on the walking-speed report. The researchers compared walking practice using analogies (implicit training) with step-by-step instructions (explicit training). The figure marks two reports of the same trial. The dates are spaced for clarity.</p>
      <p><strong>When could you know?</strong> The preprint appeared on 2 November 2019. The journal published the paper online on 22 January 2021. Both report the same difference in walking speed change on the 10-metre walk test immediately after three weeks of training. The estimate was +0.02 m/s (95% confidence interval −0.04 to +0.08). The interval includes zero. That does not prove the methods are equivalent. The one-month follow-up is a separate result.</p>
      <p><strong>Which people?</strong> The preprint abstract reports 79 but lists groups of 39 and 41. Figure 2 shows 81 randomized, 79 who started and 72 assessed immediately after training (34 and 38). Table 1 and the journal abstract agree on the starting groups of 38 and 41. The analysis included all 79 starters. The discrepancy in the abstract alone does not show that the estimate changed.</p>
      <p>This is a hypothetical forecast. For this exercise, a result already public by the cutoff cannot earn forecast credit. An earlier document about another trial, outcome or visit would leave the question open.</p>
      <div class="ft-links">${links.map(([text,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${text} <span aria-hidden="true">↗</span></a>`).join('')}</div>
    </details>
  </article>`;
}
