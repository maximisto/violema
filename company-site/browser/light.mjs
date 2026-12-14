import { portraitGeometry } from './portrait.mjs';

const violet = '174,91,255',
  amber = '255,149,57',
  pearl = '255,222,169';
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const mix = (a, b, t) => a + (b - a) * t;
const rgba = (ink, a) => 'rgba(' + ink + ',' + clamp(a) + ')';
const cubic = ([a, b, c, d], t) =>
  [0, 1].map(
    (i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i],
  );

function glow(c, [x, y], r, ink, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [stop, gain] of [
    [0, 1],
    [0.11, 0.68],
    [0.32, 0.24],
    [0.68, 0.055],
    [1, 0],
  ])
    g.addColorStop(stop, rgba(ink, a * gain));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
function flare(c, point, ink, r, a) {
  const [x, y] = point;
  glow(c, point, 10 * r, ink, 0.66 * a);
  glow(c, point, 3.2 * r, ink, a);
  c.fillStyle = rgba('255,252,241', a);
  c.beginPath();
  c.arc(x, y, r * 0.51, 0, Math.PI * 2);
  c.fill();
  c.save();
  c.translate(x, y);
  c.scale(1, 0.024);
  glow(c, [0, 0], 13 * r, '255,247,243', 0.95 * a);
  c.restore();
}

// A deterministic wake so reversing direction unwinds the same strands and dust.
function ribbon(c, at, t, ink, size, opacity, tail = 0.46) {
  if (opacity <= 0) return;
  if (t <= 0.002) {
    flare(c, at(0), ink, 9 * size, opacity);
    return;
  }
  const path = new Path2D(),
    samples = [];
  for (let j = 0; j <= 36; j++) {
    const k = j / 36,
      u = t - (1 - k) * Math.min(t, tail);
    const [x, y] = at(u);
    samples.push([x, y, Math.sin(Math.PI * k) * Math.min(1, 6 * u) * size]);
    path.lineTo(x, y);
  }
  c.save();
  c.lineCap = 'round';
  const trail = (color, a) => {
    const g = c.createLinearGradient(samples[0][0], samples[0][1], ...at(t));
    g.addColorStop(0, rgba(color, 0.06 * a));
    g.addColorStop(0.45, rgba(color, 0.68 * a));
    g.addColorStop(1, rgba(color, a));
    return g;
  };
  for (const [width, gain] of [
    [32, 0.045],
    [15, 0.1],
    [6, 0.21],
    [2.3, 0.65],
  ]) {
    c.strokeStyle = trail(ink, opacity * gain);
    c.lineWidth = width * size;
    c.stroke(path);
  }
  for (let n = 0; n < 9; n++) {
    c.beginPath();
    for (const [j, [x, y, a]] of samples.entries()) {
      const angle = n * 2.4 + j * 0.18 + t * 5;
      c.lineTo(x + a * n * 1.8 * Math.cos(angle), y + a * n * 2.7 * Math.sin(angle));
    }
    c.lineWidth = (n === 0 ? 1.28 : 0.75) * size;
    c.strokeStyle = trail(n === 0 ? '255,251,255' : ink, opacity * (n === 0 ? 0.94 : 0.36));
    c.stroke();
  }
  for (let j = 2; j < 106; j++) {
    const k = (j * 13) % 37,
      [x, y, spread] = samples[k];
    const a = opacity * (0.22 + (0.78 * k) / 36) * (0.67 + 0.33 * Math.cos(j * 17 + t * 15));
    const radius = spread * (1 + (j % 8)) * 5;
    const point = [x + Math.cos(j * 73) * radius, y + Math.sin(j * 39) * radius];
    c.fillStyle = rgba(j % 4 ? ink : '255,249,242', a);
    c.beginPath();
    c.arc(...point, (0.52 + (j % 7) * 0.17) * size, 0, Math.PI * 2);
    c.fill();
    if (j % 6 === 0) glow(c, point, 9 * size, ink, a);
  }
  flare(c, at(t), ink, 9 * size, opacity);
  c.restore();
}

function release(c, origins, targets, t, opacity, w, h, shift = 0) {
  const phone = w < 700,
    size = phone ? 0.83 : 1.24;
  for (const [i, to] of targets.entries()) {
    if (!to) continue;
    const start = origins[i],
      side = i ? 1 : -1;
    // Keep the seed of the trail attached to the moving palm. The two arcs
    // share a spine until the reader can see the two separate paper nodes.
    const curve = [
      start,
      [w * (phone ? 1.04 : 0.91), start[1] - h * (i ? 0.12 : 0.29)],
      [w * (phone ? 1.04 : 0.78), to[1] + h * (i ? 0.14 : 0.02)],
      to,
    ];
    const at = (u) => {
      const [x, y] = cubic(curve, u),
        wave = Math.sin(Math.PI * u);
      const angle = u * 6.7 - 0.3;
      return [
        x + side * wave * Math.cos(angle) * Math.min(58, 0.071 * w),
        y + side * wave * Math.sin(angle) * Math.min(58, 0.065 * h) - shift * (1 - ease(u / 0.61)),
      ];
    };
    ribbon(c, at, t, i ? amber : violet, size, opacity);
  }
}

function pulse(c, lab, elapsed) {
  const graph = lab.querySelector('canvas'),
    map = portraitGeometry(graph);
  if (!map || map.paths.length !== 3 || !lab.querySelector('[data-paper="outcomes"]')) return;
  const { paths, center, hub, scale, radius } = map;
  const rect = graph.getBoundingClientRect();
  c.save();
  c.translate(rect.left, rect.top);
  const s = Math.min(1, Math.max(0.58, scale));
  for (const i of [0, 1]) {
    const ink = i ? amber : violet;
    const path = paths[i].path;
    const arrival = clamp(elapsed / 550);
    const start = lab.querySelectorAll('[data-paper] i')[i].getBoundingClientRect();
    const x = start.left + start.width / 2 - rect.left,
      y = start.top + start.height / 2 - rect.top;
    glow(c, [x, y], 95 * s, ink, 0.86 * (1 - arrival));
    ribbon(c, (t) => cubic(path, t), arrival, ink, s, 0.95 * (1 - ease((elapsed - 510) / 290)), 0.68);
    const eye = paths[2].path[0];
    const arc = [
      path[3],
      [center[0] - scale * 70, center[1] + (i ? 78 : -105) * scale],
      [center[0] + scale * 20, center[1] + (i ? 24 : -110) * scale],
      eye,
    ];
    if (elapsed > 450)
      ribbon(
        c,
        (t) => cubic(arc, t),
        clamp((elapsed - 450) / 420),
        ink,
        s * 0.88,
        1 - ease((elapsed - 860) / 200),
        0.72,
      );
  }
  const light = Math.sin(Math.PI * clamp((elapsed - 380) / 860));
  glow(c, center, 195 * scale, violet, 0.56 * light);
  if (elapsed > 860) {
    const t = clamp((elapsed - 860) / 500);
    ribbon(c, (u) => cubic(paths[2].path, u), t, pearl, s, 1 - ease((elapsed - 1330) / 230), 0.64);
    const wave = ease((elapsed - 1290) / 640);
    glow(c, hub, 3 * radius, amber, 0.72 * (1 - wave) * t * t);
    c.beginPath();
    c.arc(...hub, radius * (1 + wave * 0.68), 0, Math.PI * 2);
    c.lineWidth = 1.4;
    c.strokeStyle = rgba(pearl, 0.9 * (1 - wave) * t ** 4);
    c.stroke();
  }
  c.restore();
}

export function connectLights({ meet, lab, player, reduced, showExperiment }) {
  const hero = meet.querySelector('.gesture'),
    image = hero?.getContext('2d');
  const screen = document.createElement('canvas'),
    c = screen.getContext('2d');
  if (!image || !c || navigator.connection?.saveData)
    return { follow: showExperiment, fromPlayer: showExperiment };
  screen.className = 'light-path';
  screen.hidden = true;
  screen.setAttribute('aria-hidden', 'true');
  document.body.append(screen);
  const still = meet.querySelector('.meet-still'),
    transcript = meet.querySelector('#meet-text');
  const small = matchMedia('(max-width:700px)');
  const header = document.querySelector('[data-site-header]');
  const palm = new Image();
  const art = meet.querySelector('.meet-art');
  let failed = false,
    boards = [],
    near = false,
    ready = false,
    request = 0,
    previous = -1,
    launched = 0,
    guided,
    film = 0;
  let lastTime = 0,
    scrub = null,
    lastFrame = '',
    active = false;
  const tick = () => {
    if (!request) request = requestAnimationFrame(render);
  };
  function load() {
    if (!near || reduced.matches || boards.length) return;
    const set = small.matches ? 'small' : 'wide';
    const batch = Array.from({ length: 5 }, (_, i) => {
      const board = new Image();
      board.decoding = 'async';
      board.src = new URL('motion/' + set + '-' + i + '.webp', art.src);
      return board;
    });
    boards = batch;
    Promise.all(batch.map((b) => b.decode()))
      .then(() => {
        if (batch === boards) {
          ready = true;
          tick();
        }
      })
      .catch(() => {
        if (batch === boards) {
          failed = true;
          meet.classList.remove('luminous', 'drawn');
          ready = false;
        }
      });
  }
  function configure() {
    meet.classList.toggle('reading', !transcript.hidden);
    meet.classList.toggle('luminous', !reduced.matches && !failed);
    if (reduced.matches) {
      film = launched = 0;
      guided = null;
    }
    if (!transcript.hidden) hero.style.opacity = '1';
    load();
    tick();
  }
  new MutationObserver(configure).observe(transcript, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => {
    if (player.open && !reduced.matches && !palm.src) palm.src = meet.querySelector('.meet-play').dataset.hand;
    tick();
  }).observe(player, { attributes: true, attributeFilter: ['open'] });
  new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      load();
      tick();
    },
    { rootMargin: '850px 0px' },
  ).observe(meet);
  reduced.addEventListener('change', configure);
  small.addEventListener('change', () => {
    boards = [];
    failed = false;
    ready = false;
    lastFrame = '';
    meet.classList.remove('drawn');
    configure();
  });
  configure();
  function drawGesture(progress, shift) {
    const b = hero.getBoundingClientRect();
    const frame = Math.round(29 * clamp(progress / 0.83));
    const board = boards[Math.floor(frame / 6)];
    const tw = board.naturalWidth / 3,
      th = board.naturalHeight / 2;
    const z = Math.max(b.width / tw, b.height / th) * (1 + 0.028 * ease(progress));
    const dw = tw * z,
      dh = th * z,
      left = (b.width - dw) / 2,
      top = (b.height - dh) * 0.35;
    const key = [frame, b.width, b.height, z.toFixed(3)].join();
    if (key !== lastFrame) {
      const ratio = Math.min(devicePixelRatio, 1.5);
      if (hero.width !== Math.round(b.width * ratio) || hero.height !== Math.round(b.height * ratio)) {
        hero.width = Math.round(b.width * ratio);
        hero.height = Math.round(b.height * ratio);
      }
      image.setTransform(ratio, 0, 0, ratio, 0, 0);
      image.drawImage(board, (frame % 3) * tw, Math.floor((frame % 6) / 3) * th, tw, th, left, top, dw, dh);
      meet.classList.add('drawn');
      lastFrame = key;
    }
    return [
      [0.465, 0.694],
      [0.411, 0.67],
    ].map(([x, y]) => [
      b.left + left + dw * (0.5 + (x - 0.5) * (small.matches ? 4 / 3 : 1)),
      b.top + shift + top + dh * y,
    ]);
  }
  function lightStage(w, h) {
    screen.hidden = false;
    const d = Math.min(devicePixelRatio, 1.5);
    if (screen.width !== Math.round(w * d) || screen.height !== Math.round(h * d)) {
      screen.width = Math.round(w * d);
      screen.height = Math.round(h * d);
    }
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
  }
  function clear() {
    if (!screen.hidden) screen.hidden = true;
    screen.classList.remove('flight');
  }
  function sources() {
    return ['primary', 'outcomes'].map((id) => {
      const dot = lab.querySelector('[data-paper="' + id + '"][aria-pressed="true"] i');
      if (!dot) return null;
      const b = dot.getBoundingClientRect();
      return [b.left + b.width / 2, b.top + b.height / 2];
    });
  }
  function render(now) {
    request = 0;
    if (reduced.matches || player.open || (!transcript.hidden && !film) || (!near && !film && !launched)) {
      active = false;
      launched = 0;
      previous = -1;
      scrub = null;
      return clear();
    }
    const w = document.documentElement.clientWidth,
      h = innerHeight;
    if (guided) {
      const t = clamp((now - guided.time) / guided.duration);
      const end = scrollY + lab.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
      scrollTo({ top: mix(guided.y, end, ease(t)), behavior: 'instant' });
      if (t === 1) {
        guided = null;
        showExperiment();
      }
      tick();
    }
    const targets = sources();
    if (film) {
      const time = now - film;
      lightStage(w, h);
      const z = Math.max(w / palm.width, h / palm.height),
        dw = palm.width * z,
        dh = palm.height * z;
      const left = (w - dw) / 2 + (w < h ? 0.046 * dw : 0),
        top = (h - dh) / 2;
      c.globalAlpha = 1 - ease((time - 390) / 880);
      c.drawImage(palm, left, top, dw, dh);
      c.globalAlpha = 1;
      const origins = [
        [0.472, 0.667],
        [0.416, 0.64],
      ].map(([x, y]) => [left + x * dw, top + y * dh]);
      release(c, origins, targets, ease((time - 270) / 1620), 1 - ease((time - 1890) / 210), w, h);
      if (time >= 1890) pulse(c, lab, time - 1890);
      if (time > 3890) {
        film = 0;
        return clear();
      }
      return tick();
    }
    if (!ready) return clear();
    const extent = meet.getBoundingClientRect(),
      pin = extent.height - still.offsetHeight;
    if (pin < 1) return clear();
    const delta = parseFloat(getComputedStyle(still).top) - extent.top;
    const shift = Math.max(0, delta - pin);
    const distance = Math.max(
      still.offsetHeight * 0.81,
      ...targets.filter(Boolean).map((p) => p[1] + shift - h * 0.83),
    );
    // No scroll capture. Ease large wheel steps but skip the effect when the
    // visitor jumps directly to the lab or navigates beyond the transition.
    if (scrub === null || delta < 0 || delta > pin + distance * 1.55 || delta < scrub - 1.5 * h) scrub = delta;
    // If the hand is already leaving the viewport on a fling, spend the
    // remaining frames on the light paths, not on hidden gesture frames.
    if (shift > 0 && scrub < pin && delta - scrub > h * 0.65) scrub = pin;
    const dt = Math.min(80, Math.max(1, now - lastTime));
    lastTime = now;
    const gap = delta - scrub;
    const stride = Math.min(Math.abs(gap) * (1 - Math.exp(-dt / 52)), (dt * h) / 285);
    if (Math.abs(gap) <= 0.55) scrub = delta;
    else {
      scrub += Math.sign(gap) * stride;
      tick();
    }
    const origins = drawGesture(clamp(scrub / pin), shift);
    hero.style.opacity = String(1 - 0.94 * ease(shift / (still.offsetHeight * 0.52)));
    const lift = pin * 0.105;
    const progress = (scrub - pin + lift) / (distance + lift);
    const hasSources = targets.every(Boolean);
    if (scrub < pin * 0.786 || progress > 1.6 || !hasSources) {
      // Arm on the gesture as well as the visible trails. A fast swipe in
      // Safari can coalesce all intermediate scroll events before touchdown.
      active = hasSources && delta >= 0 && delta < pin;
      launched = 0;
      previous = -1;
      return clear();
    }
    // The canvas leaves the sticky section with the page. Project the endpoint
    // into the viewport at touchdown, then follow the moving diagram exactly.
    const dest = targets.map(([x, y]) => [x, y - Math.max(0, distance - shift)]);
    if (progress < 1) {
      active = true;
      launched = 0;
    }
    if (previous < 1 && progress >= 1 && active) launched = now;
    if (progress >= 1) active = false;
    previous = progress;
    const elapsed = launched ? now - launched : 0;
    if (progress >= 1 && !launched) return clear();
    if (elapsed > 1980) {
      launched = 0;
      return clear();
    }
    const opacity = ease((scrub / pin - 0.786) / 0.1) * (1 - ease(elapsed / 235));
    lightStage(w, h);
    if (opacity > 0) release(c, origins, dest, clamp(progress), opacity, w, h, shift);
    if (launched) {
      pulse(c, lab, elapsed);
      tick();
    }
  }
  function interrupt(e) {
    guided = null;
    if (launched && (e.type === 'pointerdown' || e.type === 'keydown')) {
      launched = 0;
      clear();
    }
    if (film) {
      film = 0;
      clear();
    }
  }
  for (const type of ['wheel', 'pointerdown', 'touchstart', 'keydown'])
    window.addEventListener(type, interrupt, { passive: true, capture: true });
  window.addEventListener(
    'scroll',
    () => {
      if (near || launched) tick();
    },
    { passive: true },
  );
  window.addEventListener('resize', tick);
  window.addEventListener('pageshow', tick);
  return {
    follow() {
      if (reduced.matches || !ready || !transcript.hidden || !sources().every(Boolean)) return showExperiment();
      const distance = lab.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
      if (distance < 100) return showExperiment();
      guided = { time: performance.now(), y: scrollY, duration: Math.min(3950, (2500 * distance) / innerHeight) };
      tick();
    },
    fromPlayer() {
      showExperiment();
      launched = 0;
      active = false;
      if (reduced.matches || !palm.naturalWidth) return;
      screen.classList.add('flight');
      film = performance.now();
      tick();
    },
  };
}
