import { plates } from './plates.mjs';
import { escapeHTML as e } from './render.mjs';
import { recordURL } from './routes.mjs';

export const raceURL = recordURL('fe4s4-protocol') + '#race';
export const deskID = 'c-rct-escitalopram';

export const trialURL = recordURL(deskID) + '#press';

export function racePortal() {
  return `<a class="ed-orbit" href="${raceURL}">
    <img alt="${e(plates.computing.alt)}" aria-hidden="true" src="/company-assets/plates/computing.webp" width="1536" height="1024">
    <span class="ed-badge">Fe₄S₄ &nbsp; / &nbsp; Simulated times</span>
    <span class="ed-go">Run the quantum race <span aria-hidden="true">↗</span></span>
  </a>`;
}

export function editions() {
  return `<section class="editions" id="interactives" aria-labelledby="ed-title" data-chapter>
    <div class="wrap">
      <p class="label">Evidence Lab &nbsp; / &nbsp; Interactive records</p>
      <h2 id="ed-title">Choose a case</h2>
      <div class="ed-pair">
        <div>${racePortal()}<p>Which conditions would let a quantum computer finish in half the time?</p></div>
        <div><a class="ed-trial" href="${trialURL}">
          <img loading="lazy" src="/company-assets/plates/health.webp" alt="${e(plates.health.alt)}" aria-hidden="true" width="1536" height="1024">
          <span class="ed-badge">Depression &nbsp; / &nbsp; 59 adults</span>
          <span class="ed-go">Compare trial outcomes <span aria-hidden="true">↗</span></span>
        </a><p>Would you draw the same conclusion from symptom scores and remission rates?</p></div>
      </div>
      <div class="ed-list"><span>More to explore</span>
        <a href="#challenge">Two classes ↓</a>
        <a href="${recordURL('music-transfer')}#claim">The Mozart effect ↗</a>
        <a href="${recordURL('c-psiconnect')}#questions">PsiConnect ↗</a>
        <a href="${recordURL('c-mouse-spines-persist')}#spines">Follow the spines ↗</a>
        <a href="/library/">Browse the library ↗</a>
      </div>
    </div>
  </section>`;
}
