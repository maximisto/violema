// F1835, December 20. One marker per wrong decision with no matching input alert.
// Keep the paired observations together so a combined view never adds overlapping repairs.
const cases = [
  'A4-02A','A4-02C','A4-02E','A4-05A','A4-05C','A4-11B','A4-12A',
  'B2-01A','B2-01C','B2-01E','B2-02A','B2-02C',
  'B4-07A','B4-07C','B4-07D','B4-07E','B4-08C','B4-10A','B4-10C',
  'C2-10E','C2-11A','C2-11C','C3-11D','C3-11E','C3-12A',
  'C4-02A','C4-02B','C4-02E','C4-03A','C4-03B','C4-03E','C4-11E','C4-12A','C4-12C',
];
const methods = [
  { id:'ordinary', name:'Ordinary', repaired:['A4-02A','A4-11B','A4-12A','B2-01A'] },
  { id:'sheet', name:'Spreadsheet', repaired:['A4-02A','A4-11B','A4-12A'] },
  { id:'linked', name:'Violema', repaired:['A4-02A','A4-11B','A4-12A'] },
];

function iris() {
  // A shared set of curves converges on each decision. Leave the marks fixed when switching methods.
  const strokes = Array.from({length:12}, (_, i) => {
    const d = `M ${-54-i} -114 C ${-65-i} ${-155-i*2} -24 ${-222+i*4} 0 -188 Q 18 -215 ${46+i*4} ${-216+i}`;
    return `<path d="${d}" opacity="${(.09+i*.02).toFixed(2)}" stroke-width="${(.38+i*.05).toFixed(2)}"/>`;
  });
  const angle = i => (360*i/cases.length).toFixed(2);
  const plumes = cases.map((_,i) => `<use href="#iris-strand" transform="rotate(${angle(i)})"/>`);
  const dots = cases.map((id,i) => {
    const hits = methods.filter(m => m.repaired.includes(id)).map(m => m.id);
    return `<g class="iris-dot${hits.length ? ' caught' : ''}" data-case="${id}" data-hits="${hits.join(' ')}"
      transform="rotate(${angle(i)}) translate(0 -188) rotate(-${angle(i)})"><circle r="9"/><path d="${hits.length ? 'M-4 0L-1 3 4-3' : 'M-3 -3L3 3M-3 3L3 -3'}"/></g>`;
  });
  return `<svg viewBox="-245 -235 490 470" aria-hidden="true" id="iris">
    <defs>
      <radialGradient id="iris-halo"><stop offset="35%" stop-color="#090415" stop-opacity="0"/><stop offset="67%" stop-color="#9447ff" stop-opacity=".21"/><stop offset="100%" stop-color="#723ac2" stop-opacity="0"/></radialGradient>
      <linearGradient id="iris-light" x1="0" y1=".6" x2="1" y2=".2"><stop stop-color="#50c8fc" stop-opacity=".2"/><stop offset=".47" stop-color="#b78bff"/><stop offset="1" stop-color="#f8d3ff" stop-opacity=".3"/></linearGradient>
      <g id="iris-strand" stroke="url(#iris-light)" fill="none">${strokes.join('')}</g>
    </defs>
    <circle r="235" fill="url(#iris-halo)"/>
    <g data-plume>${plumes.join('')}</g>
    <circle r="124" fill="#110b20" stroke="#d3aaee" stroke-width=".8" stroke-opacity=".3"/>
    ${dots.join('')}
    <text y="-44" class="iris-small">NO ALERT</text>
    <text y="38" class="iris-number" id="iris-count">30</text>
    <text y="75" class="iris-desc">still wrong</text>
  </svg>`;
}

export function alerts() {
  return `<article id="exp-alerts" aria-labelledby="alerts-title">
    <div class="iris-wrap">
      <div class="iris-text">
        <span class="exp-tag">Violema Lab · Simulated errors</span>
        <h3 id="alerts-title">What did the <em>alerts miss?</em></h3>
        <p>We planted mistakes in copies of public tables. Of 198 wrong conclusions, <strong>34 had no alert.</strong> Could AI reviewers still find them?</p>
      </div>
      <figure class="iris-art">
        ${iris()}
        <figcaption>Each mark represents one error without an alert.</figcaption>
      </figure>
      <div class="iris-steps">
        <div role="group" aria-label="Choose a review method" class="iris-method" hidden>
          <button type="button" data-review="all" aria-pressed="true">Combined</button>
          ${methods.map(m => `<button type="button" data-review="${m.id}" aria-pressed="false">${m.name}</button>`).join('')}
        </div>
        <div role="status" aria-atomic="true">
          <p class="iris-key"><span><b id="iris-repaired">4</b> corrected</span> <span><b id="iris-missed">30</b> missed</span></p>
          <p id="iris-judgment">All three methods caught the same three errors. Ordinary review caught a fourth. We count each correction once.</p>
        </div>
        <div class="sc-paths"><button type="button" id="iris-example" aria-expanded="false" aria-controls="iris-case" hidden>Inspect one error <span aria-hidden="true">↘</span></button>
        <a href="#wrong-source">Right answer, wrong source <span aria-hidden="true">→</span></a></div>
      </div>
    </div>
    <div id="iris-case" hidden>
      <div>
        <p class="exp-tag">Newfoundland and Labrador · Census</p>
        <h4>Did the population grow?</h4>
        <p>Check the 2016 count against the census table. Could a single swap reverse the trend?</p>
      </div>
      <div>
        <div class="iris-table" aria-live="polite" aria-atomic="true">
          <div>2016<b data-census>142,907</b></div><div>2021<b>510,550</b></div><div>Change<b data-difference>+367,643</b></div>
        </div>
        <p class="iris-unit">Population · <span data-version>Altered copy</span></p>
        <button type="button" id="iris-flip">Check the source row →</button>
        <p data-resolution role="status"></p>
        <a href="https://www150.statcan.gc.ca/n1/pub/12-581-x/2022001/sec1-eng.htm" target="_blank" rel="noopener noreferrer">Statistics Canada · Census counts, Table 1 ↗</a>
      </div>
    </div>
    <details class="iris-notes">
      <summary>How we counted the errors</summary>
      <p>December 20, 2026 · We built 60 comparisons for each of 12 public tables. We swapped numbers in our copies and supplied incomplete or misleading corrections. Of 720 comparisons, 198 gave the wrong answer. In 34 cases, the alert list left out both inputs.</p>
      <p>Each AI reviewer could choose eight comparisons per table. Ordinary review used the working table and proposed edits. The spreadsheet recalculated the answers. Violema traced the affected inputs and suggested checks the reviewer could override.</p>
      <table>
        <caption>Errors corrected among the 34 without alerts</caption>
        <thead><tr><th>Review</th><th>Corrected</th><th>Missed</th></tr></thead>
        <tbody>${methods.map(m => `<tr><th scope="row">${m.name}</th><td>${m.repaired.length}</td><td>${cases.length-m.repaired.length}</td></tr>`).join('')}</tbody>
      </table>
      <p>A correction required the right conclusion and both source values. The combined view counts each error once, even if several reviewers caught it.</p>
      <p>The published census counts were correct. Our copy used Prince Edward Island’s 2016 count (142,907) for Newfoundland and Labrador, where the population fell from 519,716 to 510,550.</p>
      <p>Several comparisons use the same numbers. This pilot met neither its accuracy nor its efficiency target. It cannot tell us how often people miss errors or how much time a review team might save.</p>
    </details>
  </article>`;
}
