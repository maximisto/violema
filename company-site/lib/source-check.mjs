import comparisons from '../browser/comparisons.mjs';

// Matched review, comparison C2/09A. The three copies change only February
// for this comparison. Keep cents as integers, including the two-cent decline.
export const prices = [
  { id:'state', name:'Wrong state', origin:'Colorado, 2018', cents:667,
    verdict:'Right direction, wrong amount.',
    why:'California’s price fell by just two cents.' },
  { id:'year', name:'Wrong year', origin:'California, 2017', cents:1265,
    verdict:'It looks like a 52-cent rise.',
    why:'The 2017 price hides a two-cent drop.' },
  { id:'original', name:'Original', origin:'California, 2018', cents:1211,
    verdict:'Yes. The price fell by two cents.',
    why:'Both prices come from California in 2018.' },
];
export const january = 1213;
export const rows = ['source', 'row'].map(id => {
  const affected = comparisons.records.filter(([, kind]) => kind === id);
  const same = affected.filter(([, , copy, original]) => copy === original).length;
  return { id, label: 'Wrong ' + id, same, changed: affected.length - same };
});
const price = cents => '$' + (cents / 100).toFixed(2);
export function change(cents) {
  const difference = cents - january;
  return (difference < 0 ? '−' : difference > 0 ? '+' : '') + price(Math.abs(difference));
}

export function sourceCheck() {
  const total = rows.reduce((a, r) => ({same:a.same + r.same, changed:a.changed + r.changed}), {same:0, changed:0});
  const all = total.same + total.changed;
  const initial = prices[0];
  return `<article id="exp-source" aria-labelledby="source-title" data-price="state">
    <div class="sc-layout">
      <div class="sc-intro">
        <div class="sc-top"><a class="sc-back" href="#unflagged"><span aria-hidden="true">←</span> Missed alerts</a><span class="exp-tag">Lab simulation</span></div>
        <h3 id="source-title" tabindex="-1">Right answer,<br><em>wrong source.</em></h3>
        <p>Did California’s residential natural gas price fall from January to February 2018?</p>
      </div>
      <div class="sc-work">
        <fieldset class="sc-choices" hidden>
          <legend>Change the February source</legend>
          <div>${prices.map((row,i)=>`<button type="button" data-pick="${row.id}" aria-pressed="${!i}" data-origin="${row.origin}" data-value="${price(row.cents)}" data-delta="${change(row.cents)}" data-verdict="${row.verdict}" data-why="${row.why}">${row.name}</button>`).join('')}</div>
        </fieldset>
        <div class="sc-live" aria-live="polite" aria-atomic="true">
          <dl class="sc-math">
            <div><dt>January</dt><dd>${price(january)}</dd></div>
            <div><dt>February</dt><dd data-feb>${price(initial.cents)}</dd></div>
            <div><dt>Change</dt><dd data-delta-value>${change(initial.cents)}</dd></div>
          </dl>
          <p class="sc-units">Dollars per thousand cubic feet</p>
          <div class="sc-answer">
            <p class="sc-origin">February figure from <strong data-from>${initial.origin}</strong></p>
            <h4 data-answer>${initial.verdict}</h4>
            <p data-why-text>${initial.why}</p>
          </div>
        </div>
      </div>
      <figure class="sc-flow">
        <div class="sc-orbits">
          <canvas width="700" height="500" aria-hidden="true"></canvas>
          <div class="sc-label sc-start"><b>${all}</b>comparisons</div>
          <div class="sc-label sc-same"><b>${total.same}</b>unchanged</div>
          <div class="sc-label sc-changed"><b>${total.changed}</b>changed</div>
        </div>
        <figcaption><span>Each thread traces one comparison that used an altered value.</span></figcaption>
      </figure>
    </div>
    <details class="sc-notes">
      <summary>Explore all ${all} comparisons and sources</summary>
      <div class="sc-inspect" role="group" aria-label="Explore altered comparisons" hidden>
        <div class="sc-filters">
          <label>Dataset<select data-dataset><option value="">All datasets</option></select></label>
          <label>Result<select data-outcome><option value="">All results</option><option value="same">Unchanged</option><option value="changed">Changed</option><option value="tie">Tie changes</option></select></label>
        </div>
        <div class="sc-seek">
          <button type="button" data-sc-prev aria-label="Previous comparison">←</button>
          <input type="range" data-sc-seek aria-label="Comparison" min="1" max="${all}" value="1">
          <button type="button" data-sc-next aria-label="Next comparison">→</button>
        </div>
        <div data-audit>
          <div aria-live="polite" aria-atomic="true">
            <div class="sc-index"><span data-sc-position></span><span data-outcome-label></span></div>
            <h4 data-sc-subject></h4>
            <p data-relation></p>
          </div>
          <table><thead><tr><th>Input</th><th>Copy</th><th>Original</th><th>Copied from</th></tr></thead><tbody data-lines></tbody></table>
          <p data-sc-unit></p>
          <p class="sc-publisher" data-sc-publisher></p>
          <div class="sc-cites" data-links></div>
        </div>
      </div>
      <p class="sc-missing" hidden>The individual examples could not load. The source tables and totals are below.</p>
      <div class="sc-columns">
        <div><h4>Three February prices</h4>
          <p>California’s January 2018 price stays fixed at ${price(january)} per thousand cubic feet. We changed only the February figure in this example. The errors are in our copies of the U.S. Energy Information Administration tables.</p>
          <table><thead><tr><th>Source</th><th>February</th><th>Change</th></tr></thead>
            <tbody>${prices.map(p=>`<tr><th scope="row">${p.origin}</th><td>${price(p.cents)}</td><td>${change(p.cents)}</td></tr>`).join('')}</tbody>
          </table>
          <div class="sc-cites"><a href="https://www.eia.gov/dnav/ng/hist/n3010ca3m.htm" target="_blank" rel="noreferrer">EIA California ↗</a>
          <a href="https://www.eia.gov/dnav/ng/hist/n3010co3m.htm" target="_blank" rel="noreferrer">EIA Colorado ↗</a></div>
          <h4>Reading the comparisons</h4>
          <p>We compared individual values, sums and differences. <strong>Unchanged</strong> means the order stayed the same, even if the gap changed. These calculations test copying errors. They make no claims about the subjects of the tables.</p>
          <p>We checked the source values on December 20, 2026. Publishers may revise their tables. The census example uses separate data.</p>
        </div>
        <div><h4>How we counted</h4>
          <p>We paired eight public data series with alternatives. We made two copies of each original. In one copy, we filled six cells from the wrong rows. In the other, we filled the same six cells from the paired series.</p>
          <p>We ran 67 comparisons on each of the 16 altered copies. Of those 1,072 comparisons, ${all} used a value we changed. That’s ${all / 2} questions tested twice.</p>
          <table><thead><tr><th>Error</th><th>Unchanged</th><th>Changed</th></tr></thead>
          <tbody>${rows.map(r=>`<tr><th scope="row">${r.label}</th><td>${r.same}</td><td>${r.changed}</td></tr>`).join('')}</tbody>
          <tfoot><tr><th scope="row">Total</th><td>${total.same}</td><td>${total.changed}</td></tr></tfoot></table>
          <p>Of the ${total.changed} changes, 160 reversed the order, two broke a tie and one created a tie.</p>
          <p>We counted these outcomes after the simulation. Some comparisons share inputs. The counts cannot tell us how often people make mistakes.</p>
        </div>
      </div>
    </details>
  </article>`;
}
