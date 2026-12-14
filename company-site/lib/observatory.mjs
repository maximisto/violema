import {base, interpret} from './chain.mjs';

export function observatory() {
  const r = interpret(base);
  return `<section class="experience-chapter observatory" id="example" data-chapter aria-labelledby="example-title">
  <div class="wrap">
    <div class="obs-bar"><span class="obs-key"><i></i>Evidence lab &nbsp; / &nbsp; 01</span>
      <div class="obs-tools" data-enhance hidden><button data-tour>▶ &nbsp;Play the story</button><button data-reset>↺ &nbsp;Reset</button></div>
    </div>
    <div class="case-switch" data-enhance hidden>
      <label><span data-position>08 / 28</span><select aria-label="Explore a library claim" data-choose></select></label>
      <button data-prev aria-label="Previous claim">←</button><button data-next aria-label="Next claim">→</button>
    </div>
    <h2 id="example-title">Two papers. <em>How many trials?</em></h2>
    <p class="obs-lead">Toggle each psilocybin report, then add a hypothetical visit or trial.</p>
    <details class="lab-citation" hidden><summary>Read the archived claim</summary><div></div></details>
    <div class="universe">
      <canvas aria-hidden="true"></canvas>
      <div class="source-stack" role="group" aria-label="Include or exclude sources">
        <button data-paper="primary" aria-pressed="true"><span class="source-icon">A</span><span>Primary report<small>2022</small></span><i></i></button>
        <button data-paper="outcomes" aria-pressed="true"><span class="source-icon">B</span><span>Patient outcomes<small>2023</small></span><i></i></button>
      </div>
      <div class="obs-tally"><strong data-total>01</strong><span data-unit>trial</span></div>
      <div class="obs-signal" data-signal hidden></div><div class="obs-flag" data-mode>Published evidence</div>
    </div>
    <p class="paper-key" data-paper-key></p>
    <div class="obs-input" data-trial data-enhance hidden>
      <span>What if we add…</span>
      <button data-add="visit" aria-pressed="false">A later visit</button>
      <button data-add="independent" aria-pressed="false">An independent trial</button>
      <label data-result-label hidden>Outcome <select aria-label="Hypothetical primary outcome" data-result><option value="pending">Unknown</option><option value="agrees">Agrees</option><option value="conflicts">Conflicts</option></select></label>
    </div>
    <div class="obs-input" data-signal-options hidden><span>Simulate new evidence</span>
      <button data-vote="1" aria-pressed="false">For yes</button>
      <button data-vote="-1" aria-pressed="false">For no</button>
      <button data-vote="0" aria-pressed="true">Clear</button>
    </div>
    <a class="forecast-jump" href="#projection" data-enhance hidden><span>Forecast sandbox ↓</span><b data-mini></b></a>
    <div class="chain-output" aria-live="polite" aria-atomic="true">
      ${[['Source check','evidence','basis'],['Conclusion','judgment','limit'],['Next decision','action','next']].map(([label,head,body],i)=>`<div><span>0${i+1} &nbsp; ${label}</span><h3 data-read="${head}">${r[head]}</h3><p data-read="${body}">${r[body]}</p></div>`).join('')}
    </div>
    <section class="projection" id="projection" data-enhance hidden aria-labelledby="future-title">
      <div class="forecast-intro">
        <span class="obs-key">Forecast sandbox &nbsp; / &nbsp; 2027–28</span>
        <h3 id="future-title"></h3>
        <p>Choose how the evidence changes your odds. The starting values are illustrative.</p>
        <details><summary>What would count as yes?</summary><p data-rule></p></details>
      </div>
      <div class="trajectory">
        <div class="estimate" aria-live="polite"><span data-before></span> <span>→</span> <strong data-after></strong> <small data-change></small></div>
        <svg viewBox="0 0 440 128" aria-hidden="true" preserveAspectRatio="none">
          <defs><linearGradient id="odds-ink" gradientUnits="userSpaceOnUse" x1="12" x2="428"><stop stop-color="#ae8bff"/><stop offset="1" stop-color="#ffb780"/></linearGradient></defs>
          <path stroke="#ffffff24" stroke-dasharray="2 6" d="M12 12H428M12 64H428M12 116H428"/>
          <path data-forks stroke="#c5afff88" stroke-dasharray="4 5" fill="none"/>
          <path data-curve stroke="url(#odds-ink)" stroke-width="3" fill="none"/>
          <circle cx="12" r="5" fill="#baa2fc"/><circle cx="220" r="5" fill="#ebd4ff"/><circle cx="428" r="6" fill="#ffca93"/>
        </svg>
        <div class="track-labels"><span>Start</span><span data-mid></span><span>Scenario</span></div>
      </div>
      <div class="levers">
        <label>Start at <b data-start></b><input type="range" data-prior min="1" max="99" value="50" aria-label="Starting probability"></label>
        <label>Selected sources<select data-weight><option value="0">No shift</option><option value="1">Favor yes</option><option value="-1">Favor no</option></select></label>
        <label>Simulated signal<select data-direction><option value="0">None</option><option value="1">Favors yes</option><option value="-1">Favors no</option></select></label>
        <label>Odds factor<select data-factor><option>1</option><option>1.5</option><option selected>2</option><option>3</option><option>5</option></select></label>
      </div>
      <div class="projection-note"><p data-explanation></p><details><summary>How the numbers work</summary>
      <p>Start with your probability before considering the selected sources. For each signal favoring yes, multiply the odds by the factor. For no, divide. Convert the final odds back to a percentage and round once. The dotted paths show both possible shifts.</p>
      <p>Weight the selected sources as one set. Each new subset starts neutral. A later visit alone adds no weight. Only count a simulated signal if it is independent of what you already considered. The example starts at 50% with a factor of 2. These are adjustable assumptions, not measured effects or Violema predictions.</p></details></div>
      <div class="forecast-actions"><button data-keep>Save scenario</button><a data-journal>My forecasts ↓</a><span role="status"></span></div>
    </section>
    <p class="review-flag">Illustrative reading · Independent review pending</p>
    <div class="obs-bottom">
      <a href="/#atlas">Browse industries ↓</a>
      <details data-original-links><summary>Inspect the sources</summary>
        <p>Both reports refer to <a href="https://clinicaltrials.gov/study/NCT03775200">NCT03775200 ↗</a>. This reading awaits independent review. Simulated additions never enter the record.</p>
        <a href="https://pubmed.ncbi.nlm.nih.gov/36322843/">A · Primary trial report ↗</a>
        <a href="https://pubmed.ncbi.nlm.nih.gov/36740140/">B · Patient-reported outcomes ↗</a>
        <a href="/?intent=correction&amp;topic=Goodwin%20trial%20example#briefing">Challenge this reading ↗</a>
      </details>
      <a data-open-claim href="/library/c-trd-single-dose/">Open scientific record ↗</a>
      <a href="#brief">What a decision brief includes ↓</a>
    </div>
    <noscript><p>The two reports cover a single trial. Enable JavaScript for hypothetical changes.</p></noscript>
  </div></section>`;
}
