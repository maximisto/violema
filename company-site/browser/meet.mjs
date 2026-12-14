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
const palm = new Image();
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
  flying = false,
  pendingTime = 0;
function start(time = 0) {
  if (flying) return;
  if (!player.showModal) {
    location.assign(play.href);
    return;
  }
  pendingTime = time;
  if (!player.open) player.showModal();
  document.querySelectorAll('video').forEach((v) => {
    if (v !== video) v.pause();
  });
  if (!palm.src) palm.src = play.dataset.hand;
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
function enter(fromFilm) {
  if (flying) return;
  if (player.open) {
    video.pause();
    player.close();
  }
  showExperiment();
  if (reduced.matches) return;
  const sources = [lab.querySelector('[data-paper="primary"] i'), lab.querySelector('[data-paper="outcomes"] i')];
  if (sources.some((e) => !e)) return;
  flying = true;
  const cv = document.createElement('canvas');
  cv.className = 'flight';
  cv.setAttribute('aria-hidden', 'true');
  document.body.append(cv);
  const dpr = Math.min(devicePixelRatio, 2),
    w = innerWidth,
    h = innerHeight;
  cv.width = w * dpr;
  cv.height = h * dpr;
  const c = cv.getContext('2d');
  if (!c) {
    cv.remove();
    flying = false;
    return;
  }
  c.scale(dpr, dpr);
  const hand = fromFilm && palm.naturalWidth > 0;
  const t0 = performance.now(),
    duration = hand ? 1980 : 980;
  const scale = hand ? Math.max(w / palm.naturalWidth, h / palm.naturalHeight) : 1;
  const width = palm.naturalWidth * scale,
    height = palm.naturalHeight * scale;
  const ox = (w - width) / 2 + (hand && w < h ? 0.046 * width : 0),
    oy = (h - height) / 2;
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const glint = (x, y, r, rgb, opacity) => {
    if (opacity <= 0) return;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    for (const [p, v] of [
      [0, 1],
      [0.12, 0.65],
      [0.28, 0.22],
      [1, 0],
    ])
      g.addColorStop(p, 'rgba(' + rgb + ',' + opacity * v + ')');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  const until = () => {
    cv.remove();
    flying = false;
  };
  function animate(now) {
    const t = (now - t0) / duration;
    if (t >= 1 || reduced.matches || innerWidth !== w) return until();
    c.clearRect(0, 0, w, h);
    if (hand) {
      c.globalAlpha = 1 - ease((t - 0.18) / 0.42);
      c.drawImage(palm, ox, oy, width, height);
      c.globalAlpha = 1;
    }
    const dark = hand ? 0.78 * ease(t / 0.3) * (1 - ease((t - 0.36) / 0.44)) : 0.28 * (1 - ease(t / 0.62));
    c.fillStyle = 'rgba(9,7,24,' + dark + ')';
    c.fillRect(0, 0, w, h);
    const u = hand ? (t - 0.15) / 0.67 : t / 0.76;
    sources.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const x1 = r.left + r.width / 2,
        y1 = r.top + r.height / 2;
      // Match the two light sources in the 12.54 s palm shot to the published reports.
      const x0 = hand ? ox + width * (i ? 0.416 : 0.472) : w * (i ? 0.63 : 0.59),
        y0 = hand ? oy + height * (i ? 0.64 : 0.667) : h * 0.22;
      const rgb = i ? '255,151,59' : '177,103,255';
      const point = (p) => {
        const q = ease(p),
          s = Math.sin(Math.PI * q);
        return [x0 + (x1 - x0) * q + s * w * (i ? 0.09 : -0.06), y0 + (y1 - y0) * q + s * h * (i ? 0.05 : -0.22)];
      };
      c.globalCompositeOperation = 'lighter';
      const alpha = 1 - ease((t - 0.81) / 0.19);
      for (let j = 0; j < 120; j++) {
        const p = u - j / 323;
        if (p < 0 || p > 1) continue;
        const [x, y] = point(p),
          f = j / 120,
          drift = f * 22 * Math.sin(p * Math.PI);
        c.fillStyle = 'rgba(' + rgb + ',' + (1 - f) * alpha + ')';
        c.beginPath();
        c.arc(x + Math.sin(12 * j) * drift, y + Math.cos(2 * j) * drift, 2.1 - f * 1.5, 0, Math.PI * 2);
        c.fill();
      }
      const [x, y] = point(u);
      glint(x, y, 95, rgb, 0.85 * alpha);
      glint(x, y, 24, '255,248,215', alpha);
      if (u > 1) {
        c.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')';
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(x, y, 10 + 135 * (u - 1), 0, 2 * Math.PI);
        c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
    });
    requestAnimationFrame(animate);
  }
  // Paint the first frame synchronously so the lab never flashes behind the outgoing shot.
  animate(t0);
}
meet.querySelectorAll('[data-lab-go]').forEach(
  (el) =>
    (el.onclick = (e) => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      enter(player.open);
    }),
);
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
