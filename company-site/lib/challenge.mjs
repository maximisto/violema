import { escapeHTML as e } from './render.mjs';
const bulletin = 'https://geoinfo.nmt.edu/publications/monographs/bulletins/downloads/122/B122.pdf#page=34';

export function twoClasses() {
  return `<section id="challenge" class="two-classes" aria-labelledby="classes-title" data-chapter>
<div class="dark classroom">
  <div class="exhibit">
    <div class="mast"><div class="kicker"><i data-icon="flag"></i>Challenge the record <span class="demo-label">Demo</span></div>
      <button data-do="reset" class="tc-replay" hidden><i data-icon="reset"></i>Start over</button></div>
    <h2 id="classes-title">Two classes. <span>One correction.</span></h2>
    <p class="intro">A caption mixed up a footprint’s length and width. Did the fix reach both classrooms?</p>
    <div class="tc-basic">
      <p>The original caption mistook the length of a footprint cast for its width. The cast measured 71.1 cm long and 61 cm across at its widest point.</p>
      <p>In this fictional exercise, Maple and Cedar received identically labelled handouts. One copy still showed the old width. Check the measurement in each file after a repair.</p>
      <a href="${bulletin}" target="_blank" rel="noreferrer">Wolberg, Hall &amp; Bellis (1988) · p. 33, Description ↗</a>
    </div>
    <div class="tc-bench" data-nosnippet hidden>
      <div class="tc-specimen">
        <div id="art"></div>
        <div class="labelled">
          <div class="version" role="group" aria-label="Caption edition">
            <button data-version="1">Original <span>C1</span></button>
            <button data-version="2">Corrected <span>C2</span></button>
          </div>
          <button class="evidence" data-do="source"><i data-icon="book"></i>Source</button>
        </div>
        <div id="caption" aria-live="polite"></div>
      </div>
      <div class="copies">
       <button class="accepted" data-do="decision"><i data-icon="good"></i>Caption corrected <span>· A-01</span><i data-icon="next"></i></button>
       <h3>What do students see?</h3>
       <p class="lead">Both handouts say H2. Open each as a student. Does the widest point measure <strong>61 cm</strong>?</p>
       <div class="branches">
         <svg aria-hidden="true" viewBox="0 0 160 200" class="splitter" preserveAspectRatio="none">
          <defs><linearGradient id="ray"><stop stop-color="#bb8fff" stop-opacity="0"/><stop offset=".52" stop-color="#c6a1ff"/><stop offset="1" stop-color="#ffe1ab"/></linearGradient></defs>
          <path class="junction" d="M0 100H58Q77 100 89 77T126 47H160 M58 100Q77 100 89 123T126 153H160"/>
          <g class="tc-trace t0"><path d="M0 100H58Q77 100 89 77T126 47H160" pathLength="100"/><circle cx="158" cy="47" r="3"/></g>
          <g class="tc-trace t1"><path d="M0 100H58Q77 100 89 123T126 153H160" pathLength="100"/><circle cx="158" cy="153" r="3"/></g>
         </svg>
         <div id="rooms"></div>
       </div>
       <div class="progress"><span id="count" role="status"></span><button data-do="history"><i data-icon="time"></i>History</button></div>
       <div id="outcome"></div>
      </div>
    </div>
    <div class="aux">
      <span>Simulation · Real measurements, fictional correction</span>
      <nav aria-label="Challenge resources" hidden>
       <button data-do="assets">Materials</button><button data-do="citation">Cite</button>
       <button data-do="notice">Correction notice</button>
      </nav>
    </div>
    <div class="bridge">
      <div><b>Found something worth questioning?</b><span>Choose a passage and note the evidence you’d check.</span></div>
      <a href="/library/c-psiconnect/#challenge">Try it on PsiConnect <i data-icon="next"></i></a>
    </div>
  </div>
</div>
<dialog id="drawer" aria-labelledby="modal-title"></dialog><div class="tc-announcement" role="status"></div>
</section>
<script type="module" src="/company-assets/browser/two-classes.mjs"></script>`;
}

export function challengeEntry(back = false) {
  return `<a hidden class="record-entry" href="#challenge"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6" aria-hidden="true"><path d="M5 22V4c5-5 9 4 15 0v11c-6 4-10-5-15 0"/></svg><span>Challenge the record</span> ${back ? '↑' : '↓'}</a>`;
}

export function challengeEditor(plate, alt) {
  return `<section hidden class="chapter record-challenge" id="challenge" aria-labelledby="rc-title">
  <div class="rc-heading">
    <div>
      <div class="rc-kicker"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M5 22V4c5-5 9 4 15 0v11c-6 4-10-5-15 0"/></svg><span id="rc-name"></span></div>
      <h2 id="rc-title">Challenge the record</h2>
      <p>Pick a passage. What should a reviewer check?</p>
    </div>
    <img loading="lazy" src="${e(plate)}" alt="${e(alt)}" aria-hidden="true" id="rc-art" width="360" height="240">
  </div>
  <div class="rc-body" data-nosnippet>
    <div class="rc-selection">
      <div class="rc-bar">
        <label class="rc-loc"><span class="rc-n">01</span><select id="rc-part" aria-label="Choose a passage"></select></label>
        <div class="rc-arrows"><span id="rc-count"></span><button type="button" id="rc-back" aria-label="Previous passage">←</button><button type="button" id="rc-next" aria-label="Next passage">→</button></div>
      </div>
      <blockquote id="rc-quote" aria-live="polite"></blockquote>
      <div class="rc-evidence"><div class="rc-ref-head"><label for="rc-paper">Source to check</label><a id="rc-read" rel="noopener noreferrer" target="_blank">Open source ↗</a></div>
        <select id="rc-paper" aria-describedby="rc-source-title"></select><p id="rc-source-title" hidden></p>
        <input maxlength="280" autocomplete="off" id="rc-locator" spellcheck="false" aria-label="Source and exact location" placeholder="Page, table or section (optional)">
      </div>
    </div>
    <div class="rc-note">
      <form id="rc-form" autocomplete="off">
        <div class="rc-line"><span class="rc-n">02</span><label for="rc-note">Your challenge</label></div>
        <div id="rc-tags" role="group" aria-label="Reason"><button type="button" aria-pressed="true">Wording</button><button type="button" aria-pressed="false">Evidence</button><button type="button" aria-pressed="false">Interpretation</button></div>
        <textarea id="rc-note" rows="4" spellcheck="false" required maxlength="700" aria-label="Your challenge" placeholder="Which words could mislead a reader? How would you change them?"></textarea>
        <div class="rc-action"><button type="submit" class="rc-primary">Preview challenge <span>→</span></button><button type="button" id="rc-cancel" hidden>Cancel</button></div>
        <p class="rc-privacy">Private to this tab. Use public evidence only. Nothing is sent.</p>
      </form>
      <div id="rc-review" hidden>
        <div class="rc-line"><span class="rc-n">02</span><span id="rc-stage" tabindex="-1"></span></div>
        <p id="rc-kind"></p><p id="rc-text"></p>
        <p id="rc-info"></p>
        <div class="rc-action"><button class="rc-primary" id="rc-save">Save private draft</button><button id="rc-edit">Edit</button><button id="rc-copy">Copy draft</button><button id="rc-delete">Discard</button></div>
        <p class="rc-privacy" id="rc-handoff" hidden>To share it with Violema, copy the draft and paste it into the <a id="rc-contact">correction form</a>. Review it before sending.</p>
      </div>
      <div id="rc-error" role="alert"></div>
      <div role="status" id="rc-status"></div>
    </div>
  </div>
  <div class="rc-foot">
    <a href="/#challenge"><img loading="lazy" width="47" height="53" alt="Footprint cast" aria-hidden="true" src="/company-assets/bisti-thumb.webp"><span><b>What happens after a correction?</b> Try Two classes <span aria-hidden="true">↗</span></span></a>
    <a href="#sources">All sources ↓</a>
  </div>
</section>
<script type="module" src="/company-assets/browser/challenge.mjs"></script>`;
}
