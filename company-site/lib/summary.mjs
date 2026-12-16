import { readFileSync } from 'node:fs';

// NOAA GHCN-Daily, USW00094846.dly retrieved 2026-12-16. Keep the original
// tenths of °C / mm. All three 2002 readings were present and unflagged each day.
const csv = readFileSync(new URL('../data/ohare-2002.csv', import.meta.url), 'utf8');
const days = csv.trim().split(/\r?\n/).slice(1).map((line, index) => {
  const [date, ...fields] = line.split(',');
  const expected = new Date(Date.UTC(2002, 0, index + 1)).toISOString().slice(0, 10);
  if (date !== expected || fields.length !== 3 || fields.some(x => !/^-?\d+$/.test(x) || x === '-9999')) {
    throw new Error(`Invalid O’Hare observation for ${expected}`);
  }
  return [date, ...fields.map(Number)];
});
if (days.length !== 365) throw new Error('Incomplete O’Hare year');
const eligible = days.filter(([, low]) => low >= 0);

export function countDays(mm) {
  const hot = eligible.filter(([, , high]) => high >= 250);
  const wet = eligible.filter(([, , , rain]) => rain >= mm * 10);
  const both = hot.filter(([, , , rain]) => rain >= mm * 10);
  return { total: eligible.length, hot: hot.length, wet: wet.length, both: both.length };
}

export function summary() {
  const first = countDays(1), second = countDays(2);
  const hotOnly = first.hot - first.both;
  const either = hotOnly + first.wet;
  return `<div id="exp-memory" data-counts='${JSON.stringify([first, second])}'>
    <div class="exp-layout">
      <div class="exp-intro">
        <div class="exp-tag">Chicago O’Hare &nbsp; / &nbsp; 2002 <span data-phase hidden></span></div>
        <h3>What the summary <em>forgot.</em></h3>
        <p>Of ${first.total} eligible days, ${hotOnly} were hot with less than 1 mm of precipitation. Another ${first.wet} had at least 1 mm. How many were hot or wet?</p>
      </div>
      <figure class="exp-figure" hidden>
        <div class="memory-orbit">
          <svg viewBox="-230 -230 460 460" fill="none" aria-hidden="true">
            <defs><radialGradient id="memory-glow"><stop stop-color="#392054"/><stop offset=".84" stop-color="#221133"/><stop offset="1" stop-color="#140d23" stop-opacity=".15"/></radialGradient></defs>
            <circle r="210" fill="url(#memory-glow)"/>
            <g stroke="#cc9fff" stroke-opacity=".2" stroke-width=".8">
              <circle r="147"/><circle r="154" stroke-dasharray="1 5"/><circle r="205"/><circle r="215" stroke-dasharray="1 9"/>
            </g>
            <g data-ticks stroke-width="2.7" stroke-linecap="round"></g>
          </svg>
          <div class="memory-total"><span data-measure></span><strong data-total></strong><span data-unit></span></div>
        </div>
        <figcaption><span>Hot only</span><span>Wet</span><span>Both</span><span>Neither</span></figcaption>
      </figure>
      <div class="memory-controls">
        <p class="memory-formula">${hotOnly} + ${first.wet} = ${either}</p>
        <p data-hint>The total is right. Can it answer the next question?</p>
        <div data-scenario hidden>
          <label for="memory-range">Try a possible overlap <span data-amount></span></label>
          <input type="range" autocomplete="off" id="memory-range" min="0" max="${first.wet}" value="${first.wet/2}">
          <div class="memory-scale" aria-hidden="true"><span>0 days</span><span>${first.wet} days</span></div>
        </div>
        <div data-threshold hidden>
          <div role="group" aria-label="Wet day threshold" class="exp-controls">
            <span>Wet day threshold</span>
            <button type="button" data-mm="1">1 mm</button><button type="button" data-mm="2">2 mm</button>
          </div>
          <p data-lesson></p>
        </div>
        <button type="button" data-summary-next hidden>Change the question</button>
        <span class="visually-hidden" role="status" aria-atomic="true" data-announcement></span>
      </div>
    </div>
    <div class="memory-sources">
      <p>Each stroke represents one eligible day, grouped by category. We count days when the low stayed at or above 0°C. A hot day reaches 25°C. A wet day starts at 1 mm of precipitation unless you change the threshold.</p>
      <details class="exp-notes">
        <summary>Sources, rules and limitations</summary>
        <p>We used <a href="https://www.ncei.noaa.gov/pub/data/ghcn/daily/all/USW00094846.dly">NOAA’s Chicago O’Hare station file</a> and the <a href="https://www.ncei.noaa.gov/pub/data/ghcn/daily/readme.txt">GHCN-Daily format guide</a>. Our snapshot dates to December 16, 2026. All 365 dates had a minimum, maximum and precipitation reading with no quality flag.</p>
        <p>The observations are real. We chose which details to omit from the summary. It allows any overlap from zero to ${first.wet}. Counting the actual dates gives ${first.both} hot and wet days at 1 mm and ${second.both} at 2 mm. This example tests arithmetic and says nothing about climate trends.</p>
        <details data-dates hidden>
          <summary>Check all ${first.total} eligible dates</summary>
          <table><caption>O’Hare · 2002 · Daily readings</caption>
            <thead><tr><th scope="col">Date</th><th scope="col">Low °C</th><th scope="col">High °C</th><th scope="col">Precip. mm</th></tr></thead>
            <tbody></tbody>
          </table>
          <script type="application/json">${JSON.stringify(eligible)}</script>
        </details>
      </details>
    </div>
  </div>`;
}
