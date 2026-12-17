// Carhart-Harris et al., NEJM 2021, Table 2. Use reported differences,
// not subtraction of rounded percentages. Keep the trial's sign convention.
const results = [
  {
    name:'Score change', headline:'No clear difference on the main measure', groups:[-8,-6],
    measure:'Average change in depression score (QIDS-SR-16). A larger drop means more improvement.',
    difference:'−2.0 points', range:['−5.0','+0.9'], estimate:-2, domain:[-6,2],
    note:'The interval includes zero. This result (P = 0.17) establishes neither superiority nor equivalence.'
  },
  {
    name:'Response', headline:'The response difference remains uncertain', groups:['70%','48%'], counts:[21,14],
    measure:'Response meant a drop of at least 50% in the score.',
    difference:'+22 percentage points', range:['−3','+48'], estimate:22, domain:[-10,60],
    note:'The interval includes zero. This was a secondary comparison, with no adjustment for testing multiple outcomes.'
  },
  {
    name:'Remission', headline:'Remission differed on a secondary measure', groups:['57%','28%'], counts:[17,8],
    measure:'Remission meant a score of 0 to 5 at week six.',
    difference:'+28.1 percentage points', range:['+2.3','+53.8'], estimate:28.1, domain:[-10,60],
    note:'The interval excludes zero, with no adjustment for multiple testing. The primary outcome showed no clear difference.'
  }
];

function interval(row) {
  const [min,max] = row.domain;
  const position = n => 6 + 88*(Number(String(n).replace('−','-'))-min)/(max-min);
  const [lo,hi] = row.range.map(position);
  return `<div class="trial-plot" aria-hidden="true">
    <span style="left:${position(0)}%">0</span>
    <i style="left:${lo}%;width:${hi-lo}%"></i>
    <b style="left:${position(row.estimate)}%"></b>
  </div>`;
}

// Each light counts one participant, without suggesting a link between identities
// across outcomes. Mean scores instead use a shared 0–10 point ruler.
function arm(result, j) {
  const total = [30, 29][j];
  const count = result.counts?.[j];
  const drug = ['Psilocybin','Escitalopram'][j];
  const group = result.groups[j];
  const value = count === undefined ? group.toFixed(1).replace('-','−') : group;
  const graphic = count === undefined
    ? `<div class="trial-beam"><i style="width:${Math.abs(group)*10}%"></i></div>
       <div class="trial-scale"><span>0</span><span>5</span><span>10 points</span></div>`
    : `<div class="trial-stars">${Array.from({length:total},(_,k)=>
      `<i class="${k<count?'lit':''}" style="--k:${k}"></i>`).join('')}</div>`;
  return `<div class="trial-arm">
    <div class="trial-name">${drug} <span>${count === undefined ? 'n = '+total : count+' of '+total}</span></div>
    <strong>${value}</strong>
    <div aria-hidden="true">${graphic}</div>
  </div>`;
}

export function press() {
  return `<section class="press" id="press" aria-labelledby="press-title">
    <div class="trial-top">
      <div><div class="trial-kicker">Depression trial &nbsp; / &nbsp; 59 adults &nbsp; / &nbsp; Week 6</div>
        <h2 id="press-title">One trial. Three outcomes.</h2></div>
      <div class="ink-controls" role="group" aria-label="Select an outcome" hidden>
        ${results.map((r,i)=>`<button type="button" aria-pressed="${!i}" aria-controls="issue-${i}">${r.name}</button>`).join('')}
      </div>
    </div>
    ${results.map((r,i)=>`<div class="ink-issue" id="issue-${i}" data-issue>
      <div class="trial-data">
        <div class="trial-kind">${i?'Secondary':'Primary'} outcome &nbsp; / &nbsp; ${r.name}</div>
        <p>${r.measure}</p>
        ${arm(r,0)}${arm(r,1)}
        <div class="trial-key">${i?'Each dot is one person. Lit dots met the criterion.':'Line length shows the average drop in points.'}</div>
      </div>
      <div class="trial-reading">
        <h3>${r.headline}</h3>
        <div class="trial-difference">Difference <b>${r.difference}</b></div>
        ${interval(r)}
        <p class="trial-range">95% confidence interval &nbsp; ${r.range.join(' to ')}</p>
        <div class="trial-note">${r.note}</div>
        ${i?'<button type="button" class="ink-reset" hidden>Compare with the primary outcome ↶</button>':''}
      </div>
    </div>`).join('')}
    <div class="trial-source"><a href="https://www.nejm.org/doi/full/10.1056/NEJMoa2032994#t2">Carhart-Harris et al. · NEJM 2021 · Table 2 ↗</a>
      <details><summary>About the comparison</summary>
        <p>Both groups received psychological support. The escitalopram group also received low-dose psilocybin. All three results use the QIDS-SR-16 scale. Differences are psilocybin minus escitalopram, as reported before rounding the group percentages. Zero means no difference. The primary comparison found no significant difference. These results do not guide individual treatment.</p>
      </details>
      <a href="https://psychdoc.ai/evidence/psilocybin-rewiring#source-carhart-harris-2021">View the paper in PsychDoc.AI ↗</a>
      <a href="/#interactives">Explore other cases ↗</a>
    </div>
    <span class="trial-reader" role="status"></span>
    <script type="module" src="/company-assets/browser/press.mjs"></script>
  </section>`;
}
