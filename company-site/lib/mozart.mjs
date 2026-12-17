import { ZERO_BABIES as film } from '../data/films.mjs';
import { filmAssetBase } from './routes.mjs';

// One bit per departure from the 1993 experiment. The dates and findings
// below apply to that paper alone, independent of the later review and forecast.
export const phrases=[
  {name:'Who',words:['students’','babies’'],fact:'36 students',gap:'No babies',image:'students'},
  {name:'What',words:['spatial scores','intelligence'],fact:'Spatial tasks',gap:'No full IQ test',image:'paper'},
  {name:'When',words:['right away','a month later'],fact:'Immediate test',gap:'No retest',image:'clock'}
];
export const answers=[
  'Average spatial scores were higher after Mozart than after relaxation instructions or silence.',
  'All 36 participants were college students. No babies took part, so this study can’t answer the question for them.',
  'The tests measured spatial reasoning. A higher score on those tasks doesn’t establish a rise in general intelligence.',
  'The study measured spatial reasoning in college students. It offers no test of general intelligence in babies.',
  'Students did the tasks right after listening. Testing lasted 10–15 minutes. The team didn’t retest a month later.',
  'Only college students took part, and the researchers didn’t follow up a month later.',
  'The team measured spatial performance right after listening. It didn’t test general intelligence a month later.',
  'No babies took part. The study measured spatial scores in college students right after listening.'
];
const swap=`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 8h16l-4-4M20 16H4l4 4"/></svg>`;
function word({name,words},i){
  return `<button type="button" data-word="${i}" aria-label="${name}, ${words[0]} Change to ${words[1]}"><span>${words[0]}</span>${swap}</button>`;
}

export function mozartScene(){
  const base=filmAssetBase(film);
  const cuts=Object.fromEntries(film.media.cuts.map(c=>[c.id,{src:base+c.file,poster:base+c.poster}]));
  // Stills from the existing wide cut, at 15.44, 29.25, 16.76, 13.37 and 3.21 s.
  const images=[
    ['students','College students put on headphones in a classroom.'],
    ['babies','A baby looks up from a blanket.'],
    ['paper','Hands unfold a sheet of paper with cutouts.'],
    ['clock','A wall clock hangs above students in the classroom.'],
    ['music','A compact disc sits in a music player.']
  ];
  return `<section class="moz" id="claim" aria-label="Change the Mozart claim">
    <span id="claim-headline" aria-hidden="true"></span>
    <div class="moz-body" hidden>
      <div class="moz-screen">
        <div class="moz-shots" aria-hidden="true">${images.map(([name,alt],i)=>`<img src="/company-assets/mozart/${name}.webp" data-shot="${name}" alt="${alt}" decoding="async" fetchpriority="low" ${i?'':'class="current"'}>`).join('')}</div>
        <div class="moz-bar">
          <button type="button" data-play data-fallback="/films/zero-babies/#film" aria-haspopup="dialog"><span class="moz-play" aria-hidden="true"></span>Play Zero Babies <span>0:52</span></button>
          <button type="button" data-sound aria-pressed="false" title="Hear each change as a note" hidden><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 10v4M7 5v14M12 2v20M17 7v10M22 10v4"/></svg><span>Sound off</span></button>
        </div>
        <div class="moz-copy">
          <div class="moz-kicker">The Mozart effect &nbsp; / &nbsp; 1993</div>
          <h2>Did Mozart improve <span class="moz-line">${word(phrases[0],0)} ${word(phrases[1],1)}</span> <span class="moz-line">${word(phrases[2],2)}?</span></h2>
          <p class="moz-invite">${swap} Change an underlined phrase.</p>
        </div>
        <div class="moz-scene-label" aria-hidden="true">Zero Babies &nbsp;·&nbsp; Dramatization</div>
      </div>
      <div class="moz-score">
        <canvas aria-hidden="true"></canvas>
        ${phrases.map(({name,fact},i)=>`<div class="moz-check" data-check="${i}"><span aria-hidden="true"></span><small>${name}</small><strong>${fact}</strong></div>`).join('')}
      </div>
      <div class="moz-result">
        <div role="status" aria-atomic="true"><span class="visually-hidden"></span><h3></h3><p></p></div>
        <div class="moz-actions"><button type="button" data-rewrite></button><button data-proof aria-expanded="false" aria-controls="moz-proof" type="button">See the study <span aria-hidden="true">+</span></button></div>
      </div>
      <div id="moz-proof" hidden>
        <div><h3>One group, three conditions</h3><p>All 36 college students tried three ten-minute listening conditions. They heard Mozart’s Sonata for Two Pianos in D major (K. 448), relaxation instructions or silence. A different spatial task followed each condition.</p>
        <a href="https://doi.org/10.1038/365611a0">Rauscher, Shaw &amp; Ky · Nature, 1993 ↗</a></div>
        <div><h3>What happened after 15 minutes?</h3><p>The film says the boost was gone by then. That was the authors’ interpretation. Testing lasted 10–15 minutes, with no later test to establish when the difference disappeared.</p>
        <a href="#timeline">Explore later evidence ↓</a> <a href="/films/zero-babies/#lines">Film transcript ↗</a></div>
      </div>
      <dialog aria-label="Zero Babies film" class="moz-theatre">
        <div><strong>Zero Babies</strong><button type="button" data-return autofocus>Back to claim <span aria-hidden="true">×</span></button></div>
        <video controls playsinline preload="none" aria-label="Zero Babies"><track kind="captions" src="${base}${film.media.captions}" srclang="en" label="English"></video>
        <p>${film.runtime} seconds · Dramatization <a href="/films/zero-babies/#lines">Transcript and sources ↗</a></p>
      </dialog>
    </div>
    <div data-plain><h2>Change the claim</h2><p>${answers[0]} The study included no babies, no measure of general intelligence and no delayed retest.</p><a href="/films/zero-babies/#film">Play Zero Babies ↗</a> · <a href="#sources">Study sources ↓</a></div>
    <script type="application/json">${JSON.stringify({phrases,answers,cuts}).replaceAll('<','\\u003c')}</script>
    <script type="module" src="/company-assets/browser/mozart.mjs"></script>
  </section>`;
}
