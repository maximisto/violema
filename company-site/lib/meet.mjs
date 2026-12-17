import { HISTORY } from '../data/films.mjs';
import { escapeHTML as e } from './render.mjs';
import { filmAssetBase } from './routes.mjs';

const base = filmAssetBase(HISTORY);

export function heroGuide() {
  return `<a class="hero-guide" href="#meet"><span><img src="${base}guide.webp" alt="Violema’s guide" aria-hidden="true" width="64" height="64" decoding="async" fetchpriority="low"></span>Meet Violema <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 2v12m-5-5 5 5 5-5"/></svg></a>`;
}

export function presenterLink() {
  return `<a href="#meet" class="meet-link"><span><img width="38" height="38" loading="lazy" src="${base}guide.webp" alt="Violema’s guide" aria-hidden="true"></span>Meet Violema</a>`;
}

export function introduction() {
  const [wide, phone] = HISTORY.media.cuts;
  const lines = HISTORY.transcript.map(([seconds, words]) => {
    const time = '00:' + String(seconds).padStart(2, '0');
    return `<p><button data-seek="${seconds}" aria-label="Play from ${time}">${time}</button><span>${e(words)}</span></p>`;
  }).join('');
  return `<section id="meet" data-chapter aria-labelledby="meet-title">
  <div class="meet-still">
  <div class="meet-frame">
    <canvas class="gesture" aria-hidden="true"></canvas>
    <img class="meet-art" src="${base}guide.webp" alt="Violema’s illustrated guide in a laboratory lit in violet and gold." width="1672" height="941" loading="lazy" fetchpriority="low">
    <div class="wrap meet-layout">
      <div class="meet-copy">
        <div class="meet-eyebrow"><i></i> A short film <span></span> 01:00</div>
        <h2 id="meet-title">Meet <em>Violema.</em></h2>
        <p>Two papers report a finding. Has anyone repeated the experiment?</p>
        <div class="meet-actions">
          <a class="meet-play" href="${base}${wide.file}" data-phone="${base}${phone.file}" data-hand="${base}hand-wide.webp" data-cc="${base}${HISTORY.media.captions}" aria-haspopup="dialog"><svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path fill="currentColor" d="M4 3.3Q4 1.3 6 2.4L17.2 9q1.8 1 0 2L6 17.6q-2 1.1-2-.9Z"/></svg>Watch film</a>
          <a href="#example" data-lab-go>Try the lab <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </div>
  </div>
  <div class="meet-line"><div class="wrap">
    <button hidden data-text aria-expanded="false" aria-controls="meet-text"><svg viewBox="0 0 22 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1" y="3" width="20" height="14" rx="3"/><path d="M4 9h4m2 0h8M4 13h8m2 0h4"/></svg> Transcript <span aria-hidden="true">+</span></button>
    <span class="light-cue" aria-hidden="true"><i></i>Scroll to follow the lights</span>
    <a href="/library/c-trd-single-dose/">View the scientific record <span aria-hidden="true">↗</span></a>
  </div></div>
  </div>
  <div class="wrap" id="meet-text" hidden>${lines}</div>
  <dialog id="cinema" aria-label="${e(HISTORY.title)}">
    <div class="screen-bar"><span>${e(HISTORY.title)}</span><button type="button" aria-label="Close film" data-close autofocus>×</button></div>
    <div class="meet-player">
      <video playsinline controls preload="none" aria-label="Meet Violema, a one-minute film"></video>
      <p role="status" hidden>Film unavailable. <button data-read-film>Read the transcript</button></p>
    </div>
    <div class="screen-base"><span>Violema &nbsp; / &nbsp; 01:00</span><button data-lab-go>Enter the Evidence Lab <span aria-hidden="true">→</span></button></div>
  </dialog>
</section>
<script type="module" src="/company-assets/browser/meet.mjs"></script>`;
}
