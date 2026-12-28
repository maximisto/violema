import { fresh, complete, apply, clock } from './classrooms.mjs';
const scope = document.querySelector('.two-classes');
const $ = (sel, el = scope) => el.querySelector(sel);
const $$ = (sel, el = scope) => [...el.querySelectorAll(sel)];
const paths = {
  reset: 'M3 11a9 9 0 119 10 9 9 0 01-8-5M3 4v7h7',

  next: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7-7-7 7 7 7',

  paper: 'M5 2.5h9l5 5V21H5zM13 3v6h5M8 13h8M8 17h6',
  folder: 'M3 19V6a1 1 0 011-1h6l2 3h8a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1Z',
  book: 'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5C19 4 15 4 12 6v14',
  time: 'M3 11a9 9 0 119 10 9 9 0 01-8-5M3 4v7h6m3-4v6l3 2',

  flag: 'M5 22V4c5-5 9 4 15 0v11c-6 4-10-5-15 0',
  check: 'M20 6 9 17l-5-5',
  good: 'M21 12a9 9 0 11-9-9q3 0 5 1M9 11l3 3 9-9',
  expand: 'M9 4H4v5M15 4h5v5M9 20H4v-5m11 5h5v-5',
  close: 'M5 5l14 14M19 5 5 19',
  external: 'M6 18 19 5M7 5h12v12',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',

  alert: 'M12 7v6m0 3v.5M21 12a9 9 0 11-18 0 9 9 0 1118 0',
  upload: 'M12 16V4m-6 6 6-6 6 6M4 16v4h16v-4',
};
function icon(name) {
  return (
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[name] +
    '"/></svg>'
  );
}
$$('[data-icon]').forEach((i) => (i.outerHTML = icon(i.dataset.icon)));
const btn = (id, label, symbol = '', cls = 'solid') =>
  '<button class="' + cls + '" data-do="' + id + '">' + (symbol ? icon(symbol) : '') + label + '</button>';
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (t) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[t]
  );
const C1 = 'The complete Bisti footprint was 71.1 cm wide.';
const C2 = 'The complete footprint cast measured 71.1 cm long and 61 cm at its widest point.';
const paper = $('.tc-basic a').href;
const locationText = 'Wolberg, Hall & Bellis (1988), p. 33, Description';
const modal = $('#drawer');
let edition = new URLSearchParams(location.search).get('caption') === 'C1' ? 1 : 2;
let focusTarget;
function close() {
  modal.close();
  document.documentElement.classList.remove('class-open');
  if (focusTarget?.isConnected) focusTarget.focus({ preventScroll: true });
}
function show(title, html, opts = {}) {
  modal.className = 'dark ' + (opts.className || '');
  modal.innerHTML = `<div class="dialogTop"><span class="eyebrow">${opts.label || 'Bisti footprint · Simulation'}</span><button data-do="dismiss" aria-label="Close" class="exit">${icon('close')}</button></div><div class="inner"><h2 id="modal-title" tabindex="-1">${title}</h2>${html}</div>`;
  if (!modal.open) {
    document.documentElement.classList.add('class-open');
    modal.showModal();
  }
  modal.scrollTop = 0;
  $('#modal-title').focus({ preventScroll: true });
}
function row(title, desc, kind = 'check') {
  return '<div class="row">' + icon(kind) + '<div><b>' + title + '</b><p>' + desc + '</p></div></div>';
}
function diagram(large = false) {
  const old = edition === 1;
  return `<div class="scene ${old ? 'isOriginal' : ''}">
 <div class="stage">
 <div class="contours"></div>
 <canvas class="particles" width="1500" height="650" aria-hidden="true"></canvas>
 <img class="rock" alt="Illustrative three-toed sandstone footprint cast, viewed from above" loading="lazy" src="/company-assets/bisti-cast.webp" width="915" height="1067">
 <div class="blade"></div>
 <svg class="guide" aria-hidden="true" viewBox="0 0 500 400">
 <g class="gLength"><path class="dotted" d="M82 18H250M82 338H246"/><path d="M82 18V338m-7-320h14M75 338h14"/>
 <circle cx="82" cy="18" r="2.7"/><circle cx="82" cy="338" r="2.7"/></g>
 <g class="gWidth"><path class="dotted" d="M113 125v245M387 95v275"/>
 <path d="M113 370h274M113 363v14M387 363v14M387 270h25"/>
 <circle cx="113" cy="370" r="2.8"/><circle cx="387" cy="370" r="2.8"/><circle cx="387" cy="270" r="2.5"/></g></svg>
 <div class="marker gLength"><strong>71.1 cm</strong><small>Length</small></div>
 <div class="marker gWidth"><strong>${old ? '71.1' : '61'} cm</strong><small>${old ? 'C1 · incorrect' : 'Greatest width'}</small></div>
 </div>
 ${large ? '' : '<button data-do="expand" class="art-action" aria-label="Enlarge illustration" title="Enlarge illustration">' + icon('expand') + '</button><span class="artnote">Illustrative cast</span>'}
 </div>`;
}
function sparks(root) {
  const c = $('.particles', root),
    ctx = c.getContext('2d');
  if (!ctx) return;
  let z = 83;
  const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1650; i++) {
    const a = rnd() * Math.PI * 2,
      r = 0.37 + rnd() ** 2.5 * 0.66,
      x = 750 + 680 * r * Math.cos(a),
      y = 310 + 545 * r * Math.sin(a);
    const k = rnd() ** 6;
    ctx.fillStyle = (rnd() > 0.54 ? 'rgba(249,193,120,' : 'rgba(195,153,255,') + rnd() * 0.76 * (1.08 - r) + ')';
    ctx.beginPath();
    ctx.arc(x, y, 0.52 + k * 2.7, 0, Math.PI * 2);
    ctx.fill();
  }
}
function caption(move = false) {
  const from =
    move && $('#art .marker.' + (edition === 2 ? 'gWidth' : 'gLength') + ' strong')?.getBoundingClientRect();
  $('#art').innerHTML = diagram();
  sparks($('#art'));
  if (from?.width && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const label = $('#art .marker.' + (edition === 2 ? 'gLength' : 'gWidth') + ' strong');
    const to = label.getBoundingClientRect(),
      dx = from.left - to.left,
      dy = from.top - to.top;
    label.animate(
      [
        { transform: 'translate(' + dx + 'px,' + dy + 'px)', color: '#ffb59c' },
        {
          transform: 'translate(' + dx * 0.48 + 'px,' + (dy * 0.5 - 32) + 'px) scale(1.07)',
          background: '#21132eee',
          borderRadius: '6px',
          color: '#fff',
        },
        { transform: 'translate(0,0)' },
      ],
      { duration: 730, easing: 'cubic-bezier(.27,.7,.32,1)' }
    );
    if (edition === 2)
      $('#art .marker.gWidth').animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 360,
        delay: 550,
        fill: 'backwards',
      });
  }
  $$('[data-version]').forEach((e) => e.setAttribute('aria-pressed', String(+e.dataset.version === edition)));
  $('#caption').innerHTML =
    edition === 1
      ? 'The complete Bisti footprint was <del class="bad">71.1 cm wide.</del> <small>Superseded</small>'
      : 'The complete footprint cast measured <strong class="amber">71.1 cm long</strong> and <strong class="lilac">61&nbsp;cm at its widest point.</strong>';
}
// Branches stay independent even if an older handout returns to one classroom.
const trees = [
  'M23 3l4 9 5-3-2 12 9-5-1 6 6 1-10 9 2 4-12-2v9h-2v-9l-12 2 2-4-10-9 6-1-1-6 9 5-2-12 5 3z M23 15v19m-9-10 9 6 9-6',
  'M23 3l9 13-4-1 9 11-6-1 10 12H5l10-12-6 1 9-11-4 1z M23 13v30M17 22l6-4 6 4M13 33l10-7 10 7',
];
function displayRooms(s) {
  const n = s.rooms.filter((r) => r.stage === 'verified').length;
  $('#rooms').innerHTML = s.rooms
    .map((r, i) => {
      const held = r.stage === 'hold',
        done = r.stage === 'verified';
      const status = held
        ? 'Old width · 71.1 cm'
        : done
          ? 'Verified · 61 cm'
          : r.attempts
            ? 'Reopen to verify'
            : r.retry
              ? 'Check again'
              : 'Handout H2';
      const label = held ? 'Replace with H2' : done ? 'View copy' : r.attempts ? 'Reopen' : 'Open as student';
      $('.t' + i).setAttribute('data-stage', r.stage);
      return (
        '<button class="branch ' +
        r.stage +
        '" data-do="' +
        (held ? 'repair' : 'student') +
        i +
        '">' +
        '<svg viewBox="0 0 46 46" aria-hidden="true" class="tree"><path d="' +
        trees[i] +
        '"/></svg>' +
        '<span><b>' +
        r.name +
        '</b><small>' +
        status +
        '</small></span><span class="openCopy">' +
        label +
        icon(held ? 'upload' : done ? 'check' : 'next') +
        '</span></button>'
      );
    })
    .join('');
  $('#count').innerHTML =
    '<span class="tc-ticks" aria-hidden="true">' +
    s.rooms.map((r) => '<i class="' + r.stage + '"></i>').join('') +
    '</span>' +
    n +
    ' of 2 verified';
  $('#outcome').innerHTML =
    n === 2
      ? '<p>Both digital copies match. Printed copies are still unverified.</p>' +
        btn('returnOld', 'Try a harder repair in Maple', 'reset', 'textlink')
      : '';
}

function decision() {
  show(
    'The caption was corrected',
    `<p>In the exercise, the editor accepted amendment A-01 on day two. The original paper has not changed.</p>
 ${row('C1 · Superseded', C1, 'alert')}${row('C2 · Accepted', C2, 'good')}
 <p>Wolberg, Hall &amp; Bellis measured length along the cast and greatest width across it. The caption used the length as the width.</p>
 <div class="operations">${btn('source', 'Check source', 'book')}${btn('history', 'See history', 'time', 'outline')}</div>`
  );
}
function source() {
  show(
    'The original measurement',
    `<p>Donald L. Wolberg, Jean P. Hall &amp; Diane Bellis · 1988</p><p><em>First record of dinosaur footprints from the Fruitland Formation, San Juan Basin, San Juan County, New Mexico.</em> Bulletin 122.</p>
 <div class="excerpt"><b>Printed page 33 · Description</b>
 <blockquote>“The complete footprint is <mark>71.1 cm long</mark> and <mark>61 cm at its greatest width</mark> perpendicular to the medial digit”</blockquote></div>
 <p>The authors describe a sandstone cast. This exercise changes a fictional caption. The illustration is a teaching model.</p>
 <div class="operations"><a class="solid" href="${paper}" target="_blank" rel="noreferrer noopener">Original PDF · p. 33 ${icon('external')}</a>${btn('decision', 'Amendment A-01', '', 'outline')}</div>`
  );
}

// Only classroom events are saved. Replaying them keeps an approval tied to
// a specific student reading, even after a reader leaves the page and returns.
const key = 'violema:two-classes:v1';
let state = fresh(),
  events = [];
function step(action, i) {
  const event = [action, i, Date.now()];
  if (!apply(state, event)) return false;
  events.push(event);
  try {
    sessionStorage.setItem(key, JSON.stringify(events));
  } catch {}
  return true;
}
try {
  const saved = JSON.parse(sessionStorage.getItem(key) || '[]');
  if (Array.isArray(saved) && saved.length <= 1000 && saved.every((e) => apply(state, e))) events = saved;
  else state = fresh();
} catch {
  state = fresh();
}

function returnToRooms(i) {
  close();
  displayRooms(state);
  const target = Number.isInteger(i)
    ? $$('#rooms button')[i]
    : $('#rooms .branch:not(.verified)') || $('#outcome button');
  target?.focus({ preventScroll: true });
}
function student(i) {
  step('open', i);
  const r = state.rooms[i];
  const readAt = clock(r.reading.time);
  const verdict = r.proof
    ? '<p>Verified against the student copy opened at ' +
      clock(r.proof.time) +
      ' · H2 · ' +
      r.proof.width +
      ' cm.</p>'
    : '<div class="operations">' +
      btn('confirm' + i, 'Verify this copy', 'check') +
      btn('flag' + i, 'Hold for repair', 'flag', 'outline') +
      '</div>';
  show(
    r.name + ' classroom',
    '<p>Student view · Bisti footprint · ' +
      readAt +
      '</p>' +
      '<article class="sheet"><div class="linehead">EARTH SCIENCE · A1 <b>Handout H2</b></div>' +
      '<img src="/company-assets/bisti-cast.webp" alt="Illustrative footprint cast"><h3>The Bisti footprint</h3>' +
      '<p>The complete footprint cast measured 71.1 cm long and <b>' +
      r.width +
      ' cm at its widest point.</b></p>' +
      '<p class="question">How can a footprint disappear?</p><small>Classroom simulation · H2</small></article>' +
      '<div class="values"><div>Expected<strong>H2 · 61 cm</strong></div><div>' +
      r.name +
      ' saw<strong>H2 · ' +
      r.reading.width +
      ' cm</strong></div></div>' +
      verdict +
      '<div id="feedback" role="status"></div><p>' +
      btn('dismiss', 'Back to classrooms', 'back', 'textlink') +
      '</p>',
    { label: 'Student copy · Greatest width' }
  );
}
function decide(i, verify) {
  if (!step(verify ? 'verify' : 'hold', i)) {
    const message = verify
      ? 'This H2 still says 71.1 cm at its widest point. Hold it for repair.'
      : 'This copy already says 61 cm at its widest point. You can verify it without replacing it.';
    $('#feedback').innerHTML = '<p class="notice">' + message + '</p>';
    $('#feedback').scrollIntoView({ block: 'nearest' });
    return;
  }
  if (!complete(state)) return returnToRooms(verify ? undefined : i);
  displayRooms(state);
  focusTarget = $('#outcome button');
  show(
    'Both copies verified',
    state.rooms
      .map((r) =>
        row(
          r.name + ' · H2 · ' + r.proof.width + ' cm',
          'Student copy opened at ' + clock(r.proof.time) + '.',
          'good'
        )
      )
      .join('') +
      '<p>Both handouts now match the corrected caption. Earlier printouts are still unverified.</p>' +
      '<div class="operations">' +
      btn('dismiss', 'Done', 'check') +
      btn('history', 'View history', 'time', 'outline') +
      '</div>' +
      btn('returnOld', 'Try a harder repair in Maple', 'reset', 'textlink')
  );
}
function historyPanel() {
  show(
    'Revision history',
    '<p>A-01 remains accepted even if an old copy returns. Your checks stay in this tab.</p>' +
      row('Day 1 · Visitor', '“Did the caption mix up length and width?”', 'flag') +
      row(
        'Day 1 · Source review',
        'Wolberg, Hall &amp; Bellis (1988), p. 33. Length 71.1 cm, greatest width 61 cm.',
        'book'
      ) +
      row('Day 2 · Editor', 'C2 replaced C1. The original paper stayed the same.', 'good') +
      row(
        'Day 3 · Distribution',
        'Both classrooms reported delivery of H2. Each copy needed checking.',
        'folder'
      ) +
      state.history
        .slice()
        .reverse()
        .map((h) => row(h.room + ' · ' + clock(h.time), h.msg, 'time'))
        .join('') +
      '<div class="operations">' +
      btn('dismiss', 'Back to classrooms', 'back') +
      btn('decision', 'Amendment A-01', '', 'outline') +
      '</div>'
  );
}
function notice() {
  show(
    'The Bisti footprint',
    '<article class="sheet"><div class="linehead">CORRECTION NOTICE <b>A-01</b></div>' +
      '<h3>What changed</h3><p>Caption C1 gave the length as the width. The corrected caption C2 reads:</p><p><strong>' +
      C2 +
      '</strong></p>' +
      '<h3>Before class</h3><p>Open both handouts as a student. Each must say H2 and give 61 cm as the greatest width. Replace any incorrect copy, then reopen it to verify the change.</p>' +
      '<small>Fictional correction · Real source</small></article>' +
      btn('source', 'Check the source', 'book', 'outline')
  );
}
function cite() {
  const url = new URL('/', location.origin);
  url.searchParams.set('caption', 'C' + edition);
  url.hash = 'challenge';
  const ref =
    'Violema · Two classes. One correction. · Fictional caption C' +
    edition +
    (edition === 1 ? ' (superseded)' : ' (corrected, A-01)') +
    '. ' +
    locationText +
    '. ' +
    url.href;
  show(
    'Cite this caption',
    '<p>' +
      (edition === 1 ? 'C1 · Superseded. This width is incorrect.' : 'C2 · Corrected caption') +
      '</p>' +
      '<p class="quote">' +
      (edition === 1 ? C1 : C2) +
      '</p><textarea readonly id="citeText" rows="4" aria-label="Caption citation">' +
      esc(ref) +
      '</textarea>' +
      '<div class="operations">' +
      btn('copy', 'Copy citation', 'copy') +
      btn('source', 'Original source', 'book', 'outline') +
      '</div><p role="status" id="copyResult"></p>'
  );
}
const actions = {
  dismiss: close,
  source,
  decision,
  history: historyPanel,
  citation: cite,
  notice,
  assets: () =>
    show(
      'Teaching materials',
      row('Teacher key · K2', 'Use the new key. Recheck answers that used the old width.') +
        row(
          'Handouts · H2',
          'Open the student copy in each classroom. A label alone cannot verify the width.',
          'paper'
        ) +
        row('Earlier printouts · Unknown', 'Check any printed copies before handing them out.', 'alert') +
        row(
          'Activity A1 · Unchanged',
          'Keep the scale overlay and cast. The dimensions alone cannot identify an individual animal.'
        ) +
        btn('dismiss', 'Back to classrooms', 'back')
    ),
  expand: () => {
    show(
      'The Bisti footprint',
      diagram(true) +
        '<p>Illustrative cast · ' +
        (edition === 1 ? 'C1 mislabels the width.' : 'C2 shows the corrected measurements.') +
        '</p>' +
        btn('source', 'Check source', 'book', 'outline'),
      { className: 'enlarged' }
    );
    sparks(modal);
  },
  copy: async () => {
    const t = $('#citeText'),
      out = $('#copyResult');
    try {
      await navigator.clipboard.writeText(t.value);
      out.textContent = 'Citation copied.';
    } catch {
      t.focus();
      t.select();
      out.textContent = 'Select Copy to copy the highlighted citation.';
    }
  },
  reset: () => {
    state = fresh();
    events = [];
    edition = 2;
    try {
      sessionStorage.removeItem(key);
    } catch {}
    if (new URLSearchParams(location.search).has('caption')) setCaption(2);
    else caption();
    displayRooms(state);
    $('.tc-announcement').textContent = 'The classroom exercise has been reset.';
  },
  returnOld: () => {
    if (!step('reopen', 0)) return;
    returnToRooms(0);
    $('.tc-announcement').textContent = 'Maple reopened. A repair may take more than one try.';
  },
};
for (const i of [0, 1]) {
  actions['student' + i] = () => student(i);
  actions['confirm' + i] = () => decide(i, true);
  actions['flag' + i] = () => decide(i, false);
  actions['repair' + i] = () => {
    if (!step('repair', i)) return;
    returnToRooms(i);
    $('.tc-announcement').textContent = state.rooms[i].name + ' saved. Reopen the student copy to verify it.';
  };
}
function setCaption(n) {
  const url = new URL(location.href);
  if (n === 1) url.searchParams.set('caption', 'C1');
  else url.searchParams.delete('caption');
  history.replaceState(history.state, '', url);
  edition = n;
  caption(true);
}
scope.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (!modal.open) focusTarget = b;
  if (b.dataset.version && +b.dataset.version !== edition) setCaption(+b.dataset.version);
  if (Object.hasOwn(actions, b.dataset.do)) actions[b.dataset.do]();
});
modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  close();
});
modal.addEventListener('click', (e) => {
  const r = modal.getBoundingClientRect();
  if (
    e.target === modal &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    close();
});
if (typeof modal.showModal === 'function') {
  $('.tc-basic').hidden = true;
  for (const el of $$('.tc-bench,.tc-replay,.aux nav')) el.hidden = false;
  caption();
  displayRooms(state);
}
