import { order, observations } from './storm.mjs';
import { summary } from './summary.mjs';
import { overlap } from './overlap.mjs';
import { sourceCheck } from './source-check.mjs';
import { forecastTime } from './forecast-time.mjs';
import { alerts } from './alerts.mjs';

function sourceTable() {
  const rows = observations.map(([storm, date, ...winds]) =>
    `<tr><th scope="row">${storm}</th><td>${date.slice(4,6)}/${date.slice(6,8)} · ${date.slice(8)}h</td>${winds.map(w => `<td>${w}</td>`).join('')}</tr>`);
  return `<table><caption>2023 · Month/day and UTC hour · Winds in knots</caption>
    <thead><tr><th>File</th><th>Time</th><th>72 h</th><th>48 h</th><th>24 h</th><th>Ref.</th></tr></thead>
    <tbody>${rows.join('')}</tbody></table>`;
}

export function experiments() {
  return `<section id="experiments" data-chapter aria-labelledby="experiments-title"><div class="wrap">
    <span class="exp-anchor" id="summary-test"></span><span class="exp-anchor" id="storm-replay"></span><span class="exp-anchor" id="participant-overlap"></span>
    <span class="exp-anchor" id="unflagged"></span><span class="exp-anchor" id="forecast-timing"></span>
    <div class="exp-head"><h2 id="experiments-title">Field experiments</h2>
      <nav aria-label="Choose an experiment">
        <a href="#summary-test" aria-controls="exp-memory"><span class="exp-short">Summary</span><span class="exp-long">Summary test</span></a>
        <a href="#storm-replay" aria-controls="exp-storm"><span class="exp-short">Storms</span><span class="exp-long">Storm forecasts</span></a>
        <a href="#participant-overlap" aria-controls="exp-survey"><span class="exp-short">Participants</span><span class="exp-long">Shared participants</span></a>
        <a href="#unflagged" aria-controls="exp-alerts"><span class="exp-short">Alerts</span><span class="exp-long">Missed alerts</span></a>
        <a href="#forecast-timing" aria-controls="exp-timing"><span class="exp-short">Timing</span><span class="exp-long">Forecast timing</span></a>
      </nav>
    </div>
    ${summary()}
    <div id="exp-storm" class="exp-storm">
      <div class="exp-layout">
        <div class="exp-intro">
          <span class="exp-tag">Atlantic · 2023 &nbsp; / &nbsp; Historical replay</span>
          <h3>When can we<br><em>stop looking?</em></h3>
          <p>Would winds reach 64 knots? Compare forecasts made 72, 48 and 24 hours ahead. How many storm files do you need to show the later forecast was right more often?</p>
        </div>
        <div class="exp-input" hidden>
          <div class="exp-files" role="group" aria-label="Storm files">${order.map(k => `<button type="button" data-storm="${k}">${k}</button>`).join('')}</div>
          <div class="exp-controls"><button type="button" data-next-storm>Open next file</button><button type="button" data-all-storms>Open all seven</button><button type="button" data-reset-storms>Reset</button></div>
          <label><input type="checkbox" data-tolerance> Vary reference winds by ±5 knots</label>
        </div>
        <figure class="exp-figure" hidden><canvas width="600" height="480" aria-hidden="true"></canvas><figcaption>Each dot marks a disagreement. The rings follow the comparisons below, from the center out.</figcaption></figure>
      </div>
      <div class="exp-read" hidden>
        <div role="status" aria-atomic="true"><span class="exp-tag" data-progress></span><h4></h4><p></p></div>
        <div><div data-scores></div>
          <div class="exp-key"><span>Later wins</span><span>Earlier wins</span><span>Uncertain</span><span>Unopened</span></div>
        </div>
      </div>
      <details class="exp-notes"><summary>Why three files work · Sources and limits</summary>
        <p>Compare forecasts made 72 and 24 hours before the same moment. They fell on opposite sides of 64 knots 26 times. The largest two files contain seven and six of those cases. Even if the later forecast won every one, it would still need one more win for a majority.</p>
        <p>AL14, AL20 and AL08 together guarantee majorities for the later forecast in all three comparisons. The button sequence is a guided example. Open all seven and the later forecast wins 19 of 23, 5 of 9 and 21 of 26 disagreements, respectively.</p>
        <p>Allowing each reference wind to vary by five knots in either direction reopens all three comparisons with that trio. Even with all files open, the 48-to-24-hour result can flip. This exercise tests sensitivity to the reference winds. It assigns no probabilities.</p>
        <p>We matched 288 of 301 forecast times to post-season estimates by storm and UTC time. We used the National Hurricane Center’s OFCL forecasts at all three leads and included all storm stages. At 29 times the forecasts differed about whether sustained winds would reach 64 knots. Each time contributes to two rings. Agreement cannot change the difference in wins.</p>
        <p>This historical comparison uses a single threshold. It cannot establish overall forecast skill, future performance or savings from opening fewer files. The National Hurricane Center uses different verification rules.</p>
        <p><a href="https://ftp.nhc.noaa.gov/atcf/archive/2023/">2023 forecast archive</a> · <a href="https://www.nhc.noaa.gov/data/">Atlantic HURDAT2 reference winds</a> · <a href="https://www.nhc.noaa.gov/verification/verify2.shtml">Official verification methods</a></p>
        <details><summary>Inspect all 29 observations</summary>${sourceTable()}</details>
      </details>
    </div>
    <div id="exp-survey">${overlap()}</div>
    ${alerts()}
    <span class="exp-anchor" id="wrong-source"></span>
    ${sourceCheck()}
    ${forecastTime()}
    <a class="exp-forward" href="#atlas">Explore the evidence by field <span aria-hidden="true">↓</span></a>
    <script type="module" src="/company-assets/browser/experiments.mjs"></script>
    <script type="module" src="/company-assets/browser/summary.mjs"></script>
    <script type="module" src="/company-assets/browser/overlap.mjs"></script>
    <script type="module" src="/company-assets/browser/alerts.mjs"></script>
  </div></section>`;
}
