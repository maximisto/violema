import { compareRuns } from './quantum-score.mjs';
import { FE4S4_RECORD_ROUTE } from './routes.mjs';

export function quantumRace() {
  const first = compareRuns();
  const clock = (id,name,description) => `<div class="qr-clock qr-${id}">
    <span>${name}</span><b><span data-clock="${id}">${first[id]}</span> h</b>
    <small>${description}</small>
  </div>`;
  const switcher = (id,label,title) => `<button type="button" data-condition="${id}" aria-label="${label}, ${title}" aria-pressed="false">
    <span>${label}<small>${title}</small></span><i aria-hidden="true"></i></button>`;
  return `<section id="race" class="qr" aria-labelledby="qr-title">
    <div class="qr-title">
      <div><h2 id="qr-title">The quantum race</h2>
        <p>One iron–sulfur cluster. Can quantum finish in half the time?</p>
      </div>
      <button type="button" class="qr-start" data-qr-control><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3L21 12 6 21Z"/></svg><span>Run race</span></button>
    </div>
    <div class="qr-stage">
      <div class="qr-space" aria-hidden="true"><canvas></canvas></div>
      <div class="qr-times">
        ${clock('quantum','Quantum','Slowest of 10')}
        ${clock('classical','Classical','Fastest eligible')}
      </div>
      <div class="qr-foot"><span>Fe₄S₄ <span>· Core model</span></span>
        <span data-countdown>Drag to rotate</span><span>Simulated times</span>
      </div>
    </div>
    <div class="qr-controls" data-qr-control role="group" aria-label="Change the race conditions">
      ${switcher('rival','Faster rival','Classical 18 h')}
      ${switcher('slow','Slow 10th run','Quantum 12 h')}
      ${switcher('uncertain','Clock error','±1 h per run')}
    </div>
    <div class="qr-score">
      <div class="qr-call" aria-live="polite" aria-atomic="true">
        <span data-ratio>${first.ratio}</span><div><h3 data-verdict>${first.verdict}</h3><p data-reason>${first.reason}</p></div>
      </div>
      <details>
        <summary>How it’s scored</summary>
        <div class="qr-rules">
          <div>
            <h3>Why the slowest run?</h3>
            <p>All ten quantum attempts must reach the same verified energy target within budget. A single timeout or overrun fails that requirement. These simulated times assume all runs meet the target, all required classical methods compete, and each run stays within budget.</p>
            <ol aria-label="Ten simulated quantum runs in hours">${first.runs.map(h=>`<li class="${h===first.quantum?'longest':''}">${h}</li>`).join('')}</ol>
            <p class="qr-note">Quantum times in hours. The longest run sets the pace.</p>
          </div>
          <div>
            <h3>The 2× rule</h3>
            <p>Divide the fastest successful classical time by the slowest quantum time. With clock error, the whole range must reach 2×. A range entirely below 2× misses. A range crossing 2× is inconclusive.</p>
            <p data-formula>${first.classical} h ÷ ${first.quantum} h = ${first.ratio}</p>
            <p class="qr-note">This is one part of an unregistered draft. Each lap represents one run. The final image shows where gold was when quantum finished. The rotating Fe₄S₄ core is a schematic. These are simulated times, separate from the record’s forecast.</p>
            <a href="${FE4S4_RECORD_ROUTE}#test-h">Read the draft protocol ↗</a>
          </div>
        </div>
      </details>
    </div>
    <noscript><p>These are simulated times. The draft compares ten successful quantum runs with the best classical time. Open the scoring notes to see the calculation.</p></noscript>
    <script type="module" src="/company-assets/browser/quantum.mjs"></script>
  </section>`;
}
