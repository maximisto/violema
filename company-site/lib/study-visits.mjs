// Novelli et al. (2026), Study design and Table 2. Visits describe the
// reported schedule, never a count of respondents or a treatment effect.
const paper='https://pmc.ncbi.nlm.nih.gov/articles/PMC13658821/';
export const visits=[
  {
    id:'baseline', label:'Baseline', tick:'Base', when:'at baseline', scan:true,
    answer:'The team asked about mood, personality and music preferences, among other topics. This gave them a starting point.',
    evidence:'Table 2 groups several surveys under the first session. Participants answered some questions at home before coming in for the scan.'
  },{
    id:'dose', label:'Dosing day', tick:'Dose', when:'on dosing day', scan:true,
    answer:'Participants rated music and answered questions about their perceptions during the session.',
    evidence:'The methods describe ratings after listening to music and questionnaires at the end of the session. Self-reports and brain scans were both part of this visit.'
  },{
    id:'day', label:'1 day', tick:'1d', when:'the next day', scan:false,
    answer:'The team asked open-ended questions and collected ratings of intensity and personal meaning.',
    evidence:'The team combined open questions with ratings. The methods also describe extra questions for the meditation group.'
  },{
    id:'week', label:'1 week', tick:'1w', when:'one week later', scan:false,
    answer:'Questions included life changes, emotional breakthroughs, mindfulness and self-compassion.',
    evidence:'The one-week row includes the Life Changes Inventory and the Emotional Breakthrough Inventory. Listing those measures tells us what was asked, without giving anyone’s scores.'
  },{
    id:'month', label:'1 month', tick:'1m', when:'one month later', scan:false,
    answer:'Questions covered perceived lasting effects, mood, personality and connection to nature, among other topics.',
    evidence:'The Persisting Effects Questionnaire appears in the one-month row. It asks people about their experience. It cannot measure a lasting change on a brain scan.'
  },{
    id:'three', label:'3 months', tick:'3m', when:'three months later', scan:false,
    answer:'Questions covered mindfulness, self-compassion and how much control people felt over events in their lives.',
    evidence:'The three-month row lists measures of mindfulness, locus of control and self-compassion. The schedule alone cannot tell us how the answers changed.'
  },{
    id:'six', label:'6 months', tick:'6m', when:'six months later', scan:false,
    answer:'The team asked about mindfulness, attitudes toward life, sense of control and self-compassion.',
    evidence:'The six-month row includes a measure of attitudes toward life that does not appear in the three-month row. The questions themselves varied over time.'
  },{
    id:'year', label:'1 year', tick:'1y', when:'one year later', scan:false,
    answer:'Table 2 lists five scales covering mindfulness, attitudes toward life, connection to nature, political views and self-compassion.',
    evidence:'The 12-month row lists FFMQ, LAPR, NR, PPQ and SCS. It tells us what the team asked, but gives no completion counts or scores.'
  }
];

const icons=[
  'M4 4h16v12H10l-5 4v-4H4z M8 8h8 M8 12h5',
  'M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5 M2 12h20 M8 9a4 4 0 0 1 8 0m-8 6a4 4 0 0 0 8 0'
];
const modes=['Self-reports','Brain scans'];

export function studyVisits(){
  const last=visits.at(-1);
  return `<section id="questions" class="visits" aria-label="Explore the PsiConnect study visits">
    <div class="visit-stage" hidden>
      <div class="visit-prompt">
        <p class="folio"><span>PsiConnect</span> / Change the question</p>
        <div class="visit-modes" role="group" aria-label="Evidence to examine">
          ${modes.map((name,i)=>`<button type="button" data-mode="${i}" aria-pressed="${!i}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg>${name}</button>`).join('')}
        </div>
        <h2>What did they ask <em>${last.when}?</em></h2>
      </div>
      <div class="visit-map">
        <div class="visit-top">
          <span>Study visits <small>Tap or drag</small></span>
          <div><button type="button" aria-label="Previous visit">←</button><strong>${last.label}</strong><button type="button" aria-label="Next visit">→</button></div>
        </div>
        <div class="visit-plot" role="group" aria-label="Choose a measure and visit. Use arrow keys to explore.">
          <canvas aria-hidden="true"></canvas><span class="visit-flare" aria-hidden="true"></span>
          ${modes.map((name,i)=>`<div class="visit-row" data-lane="${i}">
            <span aria-hidden="true">${name}</span>
            ${visits.map(v=>`<button type="button" aria-label="${name}, ${v.label}, ${i&&!v.scan?'not reported':'reported'}" tabindex="-1" data-present="${!i||v.scan}"></button>`).join('')}
          </div>`).join('')}
          <div class="visit-scale" role="group" aria-label="Visit dates">${visits.map(v=>`<button type="button" aria-label="Choose ${v.label}">${v.tick}</button>`).join('')}</div>
        </div>
        <div class="visit-key"><span>Reported</span><span>Not reported</span><small>Time not to scale</small></div>
      </div>
      <div class="visit-answer" role="status" aria-atomic="true">
        <span class="visually-hidden"></span>
        <strong></strong><p></p>
      </div>
      <div class="visit-actions">
        <button type="button" data-compare></button>
        <button type="button" data-source aria-controls="visit-proof" aria-expanded="false">See the evidence <span aria-hidden="true">+</span></button>
      </div>
      <div id="visit-proof" hidden>
        <div><h3></h3><p></p><div class="visit-citations">
          <a href="${paper}#Tab2">Novelli et al. · Table 2 ↗</a>
          <a href="${paper}#Sec4">Study design ↗</a>
          <a href="${paper}#Sec13">Survey methods ↗</a></div>
        </div>
        <div><h3>Did any brain changes last a year?</h3>
          <p>That remains open. Testing it would take comparable scans a year later and a report of who returned. Without those scans, we can’t tell whether a change persisted or disappeared.</p>
          <a href="#history">See the publication forecast ↓</a>
        </div>
      </div>
    </div>
    <div class="visit-static"><h2>What did the study measure?</h2>
      <p>The team collected self-reports at both imaging sessions and at six later visits, from the next day through one year. The paper reports brain scans at the first two sessions.</p>
      <a href="${paper}#Sec4">Study design ↗</a> · <a href="${paper}#Tab2">Survey schedule ↗</a>
    </div>
    <script type="application/json">${JSON.stringify(visits).replaceAll('<','\\u003c')}</script>
    <script type="module" src="/company-assets/browser/study-visits.mjs"></script>
  </section>`;
}
