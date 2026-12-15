// UCL COVID-19 survey user guide v4, BCS70 rows on printed pages 9–11.
const wave2 = 5320, wave3 = 5758, roster = 7168;
const minimum = wave2 + wave3 - roster;
const observed = 3025 + 1294;
const format = n => n.toLocaleString('en-US');

function ring(wave, radius, x) {
  return `<g transform="translate(${x} 0)" data-wave="${wave}" class="overlap-w${wave}">
    <circle r="${radius}" fill="url(#overlap-halo${wave})" stroke="currentColor" stroke-width="1.6"/>
    <circle r="${radius + 8}" stroke="currentColor" stroke-opacity=".55" stroke-dasharray="1 5"/>
    <circle r="${radius + 17}" stroke="currentColor" stroke-opacity=".24" stroke-width=".7"/>
    <g class="overlap-orbit">
      <circle r="${radius}" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 52 .1 96 .1 70 .1 34"/>
      <circle r="${radius - 7}" stroke="currentColor" stroke-opacity=".5" stroke-width="2" stroke-dasharray=".7 11 .5 5"/>
    </g>
  </g>`;
}

export function overlap() {
  return `<div class="overlap" data-overlap data-observed="${observed}" data-third="${wave3}">
    <div class="overlap-intro">
      <p class="overlap-kicker">1970 British Cohort Study</p>
      <h3>How many people <span>came back?</span></h3>
      <p>Across three survey waves, ${format(roster)} people took part at least once. Wave 2 had ${format(wave2)} responses. Wave 3 had ${format(wave3)}. Could the two groups be entirely different?</p>
    </div>
    <figure class="overlap-figure">
      <svg viewBox="0 0 470 310" aria-hidden="true" focusable="false" fill="none">
        <defs>
          ${[2,3].map(w=>`<radialGradient id="overlap-halo${w}" class="overlap-w${w}">
            <stop offset=".5" stop-color="currentColor" stop-opacity="0"/>
            <stop offset=".93" stop-color="currentColor" stop-opacity=".1"/>
            <stop offset="1" stop-color="currentColor" stop-opacity=".34"/>
          </radialGradient>`).join('')}
        </defs>
        <g transform="translate(235 155)">
          ${ring(2, 130*Math.sqrt(wave2/wave3), -29.615)}
          ${ring(3, 130, 29.615)}
          <text y="7" text-anchor="middle" fill="#a9f7dc" font-weight="600" font-size="52" letter-spacing="-2" data-shared>${format(minimum)}</text>
          <text y="39" text-anchor="middle" fill="#f6f3ff" font-size="21">In both</text>
        </g>
        <g font-size="21" font-weight="500" fill="currentColor">
          <text x="3" y="38" class="overlap-w2">Wave 2<tspan x="3" dy="26">${format(wave2)}</tspan></text>
          <text x="467" y="259" class="overlap-w3" text-anchor="end">Wave 3<tspan x="467" dy="26">${format(wave3)}</tspan></text>
        </g>
      </svg>
      <figcaption data-overlap-caption>At the minimum, <strong>${format(wave3-minimum)}</strong> people in wave 3 skipped wave 2.</figcaption>
    </figure>
    <div class="overlap-actions">
      <label hidden><span>Try a different overlap</span>
        <input type="range" min="${minimum}" max="${wave2}" value="${minimum}" step="1" aria-label="Try a different overlap in people who answered both waves" />
        <span class="overlap-limits" aria-hidden="true"><span>${format(minimum)} minimum</span><span>${format(wave2)} maximum</span></span>
      </label>
      <details>
        <summary><span>Reveal the survey count</span><span>Back to the minimum</span></summary>
        <p>UCL reports 3,025 people in all three waves and 1,294 in waves 2 and 3 alone. That puts <strong>${format(observed)} people</strong> in both groups. The remaining ${format(wave3-observed)} in wave 3 skipped wave 2.</p>
      </details>
    </div>
    <div class="overlap-proof">
      <h4>At least ${format(minimum)} people answered both waves.</h4>
      <div><p>The two waves add up to ${format(wave2+wave3)} responses from at most ${format(roster)} people. At most, everyone in the smaller group returned.</p>
        <p class="overlap-math">${format(wave2)} + ${format(wave3)} − ${format(roster)} = ${format(minimum)}</p>
        <p>These waves cannot count as two independent samples. Someone who skipped wave 2 may still have answered wave 1.</p>
        <a href="https://cls.ucl.ac.uk/wp-content/uploads/2017/02/UCL-Cohorts-COVID-19-Survey-user-guide.pdf#page=13" target="_blank" rel="noopener noreferrer">UCL survey guide · BCS70 tables, pp. 9–11 (PDF)</a>
      </div>
    </div>
  </div>`;
}
