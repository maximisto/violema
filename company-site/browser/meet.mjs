import { connectLights } from './light.mjs';
import { openFilmTrial } from './observatory.mjs';
const meet = document.querySelector('#meet');
const player = meet.querySelector('dialog');
const video = player.querySelector('video');
const play = meet.querySelector('.meet-play');
const lab = document.getElementById('example');
const transcript = meet.querySelector('#meet-text');
const toggle = meet.querySelector('[data-text]');
const phone = matchMedia('(max-width: 700px) and (orientation: portrait)');
// Choose once per play. Rotating a device must not reload the media or lose the position.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const unavailable = player.querySelector('[role=status]');
toggle.hidden = false;
function showTranscript(open) {
  transcript.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.querySelector('span').textContent = open ? '−' : '+';
}
toggle.onclick = () => showTranscript(transcript.hidden);
player.querySelector('[data-read-film]').onclick = () => {
  video.pause();
  player.close();
  showTranscript(true);
  toggle.focus();
  toggle.scrollIntoView({ block: 'center' });
};
video.onerror = () => {
  unavailable.hidden = false;
  video.hidden = true;
};
let cut,
  pendingTime = 0;
function start(time = 0) {
  if (!player.showModal) {
    location.assign(play.href);
    return;
  }
  pendingTime = time;
  if (!player.open) player.showModal();
  document.querySelectorAll('video').forEach((v) => {
    if (v !== video) v.pause();
  });

  const next = phone.matches ? 'phone' : 'wide';
  if (cut !== next || video.error) {
    video.hidden = false;
    unavailable.hidden = true;
    video.replaceChildren();
    cut = next;
    video.src = cut === 'phone' ? play.dataset.phone : play.href;
    if (cut === 'wide') {
      const cc = document.createElement('track');
      Object.assign(cc, { kind: 'captions', src: play.dataset.cc, srclang: 'en', label: 'English' });
      video.append(cc);
    }
  }
  // Cancel any in-flight seek from a transcript jump before replaying.
  // Otherwise Chrome can resume the old timestamp after a quick close and reopen.
  video.load();
  video.play().catch(() => {
    if (player.open) video.focus();
  });
}
video.addEventListener('loadedmetadata', () => {
  if (pendingTime) video.currentTime = pendingTime;
  pendingTime = 0;
});
play.onclick = (e) => {
  if (!e.metaKey && !e.ctrlKey) {
    e.preventDefault();
    start();
  }
};
meet.querySelectorAll('[data-seek]').forEach((b) => (b.onclick = () => start(+b.dataset.seek)));
player.querySelector('[data-close]').onclick = () => player.close();
player.onclose = () => {
  if (!player.open) video.pause();
};
player.oncancel = () => video.pause();
const target = lab.querySelector('h2');
const lead = lab.querySelector('.obs-lead');
let cancelHelp = () => {};
function showExperiment() {
  cancelHelp();
  openFilmTrial();
  const b = lab.querySelector('[data-paper="outcomes"]');
  if (b) {
    const before = lead.textContent;
    const enabled = b.getAttribute('aria-pressed') === 'true';
    const help = (enabled ? 'Remove' : 'Add') + ' report B (2023). Does the trial count change?';
    lead.textContent = help;
    lead.classList.add('film-prompt');
    const actions = new AbortController();
    cancelHelp = () => {
      actions.abort();
      if (lead.textContent === help) lead.textContent = before;
      lead.classList.remove('film-prompt');
    };
    for (const ev of ['click', 'input', 'change'])
      lab.addEventListener(ev, cancelHelp, { capture: true, signal: actions.signal });
    for (const ev of ['labopen', 'popstate']) window.addEventListener(ev, cancelHelp, { signal: actions.signal });
  }
  const header = document.querySelector('[data-site-header]');
  const top = Math.max(0, header.offsetHeight + parseFloat(getComputedStyle(header).top || 0));
  scrollTo({ behavior: 'instant', top: scrollY + lab.getBoundingClientRect().top - top });
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
}
const lights = connectLights({ meet, lab, player, reduced, showExperiment });

function enter(fromFilm) {
  if (player.open) {
    video.pause();
    player.close();
  }
  if (fromFilm) lights.fromPlayer();
  else lights.follow();
}
meet.querySelectorAll('[data-lab-go]').forEach(el => el.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  enter(player.open);
}));
video.onended = async () => {
  if (!player.open) return;
  // Native fullscreen dismissal on iOS can finish after the ended event.
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    if (video.webkitDisplayingFullscreen) {
      await new Promise((resolve) => {
        const done = () => {
          clearTimeout(timer);
          video.removeEventListener('webkitendfullscreen', done);
          resolve();
        };
        const timer = setTimeout(done, 850);
        video.addEventListener('webkitendfullscreen', done);
        video.webkitExitFullscreen();
      });
    }
  } catch {
    /* Fullscreen may already have closed. */
  }
  if (player.open && video.ended) enter(true);
};
