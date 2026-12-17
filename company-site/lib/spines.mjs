// Positions of the gold illustrations in each composition, not experimental observations.
// Each tuple is [last visible day, x%, y%] in the corresponding Day 1 plate.
const marks = {
  wide: [[1,6,80.9],[34,19.8,36.3],[7,26,80.9],[1,38.2,43.3],[1,51,29.5],
    [34,56.3,67.5],[7,66.5,19],[1,76.1,55.5],[34,85.9,18.3],[1,94.8,53.8]],
  narrow: [[7,6.8,80.8],[1,16.6,40],[1,38.2,80.9],[34,43.3,40.2],
    [7,59.9,59.3],[1,72.9,19.5],[34,85.1,51.9]],
};

function plate(day) {
  return `<picture data-day="${day}">
    <source media="(max-width: 680px)" srcset="/company-assets/spines/narrow${day}.webp">
    <img src="/company-assets/spines/wide${day}.webp" alt="Illustration of a mouse neuron on day ${day} with new dendritic spines marked in gold." decoding="async">
  </picture>`;
}

function traces() {
  return Object.entries(marks).map(([size, dots]) => `<div class="trace-${size}">
    ${dots.filter(([last])=>last<34).map(([last,x,y])=>
      `<i data-last="${last}" style="left:${x}%;top:${y}%"></i>`).join('')}
  </div>`).join('');
}

export function spineViewer() {
  return `<section id="spines" class="spines" aria-labelledby="spine-title" data-visit="34">
    <div class="spine-heading">
      <div><h2 id="spine-title">Which spines stayed?</h2>
        <p><noscript>Compare day 1 with day 34 on an illustrated mouse neuron.</noscript><span data-interactive>Drag the light to follow new spines on a mouse neuron after psilocybin.</span></p>
      </div>
      <div class="spine-switch" role="group" aria-label="Compare day 1 with" data-interactive>
        <button type="button" data-end="7" aria-pressed="false">Day 7</button>
        <button type="button" data-end="34" aria-pressed="true">Day 34</button>
      </div>
    </div>
    <div class="spine-field">
      <div class="spine-plates" aria-hidden="true">
        ${plate(1)}
        <div class="spine-later">${plate(7)}${plate(34)}${traces()}</div>
        <div class="spine-beam" data-interactive><span>
          <svg viewBox="0 0 32 24"><path d="M11 6l-6 6 6 6m10-12 6 6-6 6"/></svg>
        </span></div>
        <div class="spine-days"><b>Day 1</b><b data-later>Day 34</b></div>
      </div>
      <input data-interactive type="range" min="0" max="100" step="any" value="46" aria-label="Move the light to compare days" aria-describedby="spine-key">
      <div class="spine-caption" id="spine-key">
        <span class="spine-legend"><i></i>New on day 1</span>
        <span class="spine-legend"><i></i>No longer visible</span>
        <span>Illustration</span>
      </div>
    </div>
    <div class="spine-reading">
      <button class="spine-play" type="button" data-interactive>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg><span>Play sweep</span>
      </button>
      <div aria-live="polite" aria-atomic="true">
        <p data-answer="34"><strong>About a third remained.</strong> The team imaged just four mice on day 34.</p>
        <p data-answer="7"><strong>About half remained.</strong> On day 7, the team checked the spines first seen on day 1.</p>
      </div>
    </div>
    <details id="spine-study">
      <summary>Study details</summary>
      <div class="spine-notes">
        <div><h3>One branch, many visits</h3>
          <p>Shao and colleagues used two-photon microscopy to revisit the same branches of nerve cells in the mouse frontal cortex. They tracked tiny protrusions called spines that first appeared one day after psilocybin.</p>
          <p>The drawing shows how to track a spine. The table gives the study results. It counts the share of new spines that stayed, while total spine density counts all spines per length of branch.</p>
        </div>
        <div>
          <table><caption>Day 1 spines still visible after psilocybin</caption>
            <thead><tr><th scope="col">Visit</th><th scope="col">Female mice</th><th scope="col">Male mice</th></tr></thead>
            <tbody><tr><th scope="row">Day 7</th><td>49% ± 10%</td><td>52% ± 12%</td></tr>
            <tr><th scope="row">Day 34</th><td>34% ± 10%</td><td>37% ± 12%</td></tr></tbody>
          </table>
          <p>The researchers saw more new spines form after psilocybin. They found no significant difference in how long new spines lasted compared with saline (p = 0.9). The study did not measure lasting changes in human mood.</p>
          <a href="https://alexkwanlab.org/wp-content/uploads/2021/08/shaoNeuron2021.pdf#page=5">Shao et al. · Neuron, 2021 · Figure 2D ↗</a>
        </div>
      </div>
    </details>
    <script type="module" src="/company-assets/browser/spines.mjs"></script>
  </section>`;
}
