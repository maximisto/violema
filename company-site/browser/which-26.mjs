// The visible table is the data source for the enhanced reading.
const root = document.querySelector('#which-26');
const find = selector => root.querySelector(selector);
const outcomes = root.querySelectorAll('[data-outcome]');
const windows = root.querySelectorAll('[data-window]');
const arms = root.querySelectorAll('.count-arm');
const swap = find('[data-swap]');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const choices = { response: ['visit', 'sustained'], treatment: ['later', 'total'] };
const row = id => find(`[data-case="${id}"]`);
const cite = find('[data-cite]');
const dialog = find('.count-citation');
const status = dialog.querySelector('[role=status]');
const manual = dialog.querySelector('textarea');
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const viewNote = local ? 'View links work on this Mac only.' : 'The view link opens this outcome and time window.';

// Without scripts the same links land on the source rows. With controls, open the matching view.
const fragments = new Map();
for (const item of root.querySelectorAll('tr[data-case]')) {
  const target = document.createElement('span');
  target.id = item.id;
  fragments.set('#' + target.id, item.dataset.case);
  item.removeAttribute('id');
  root.prepend(target);
}

function openCitation() {
  const selected = row(find('[data-window][aria-pressed=true]').dataset.window);
  const [heading, high, low, source] = selected.cells;
  const title = heading.firstChild.textContent + ' ' + heading.querySelector('small').textContent.toLowerCase().replace('through 12', 'through week 12');
  const locator = source.querySelector('a').textContent.split(' · ').at(-1).replace(' ↗', '');
  const caution = choices.response.includes(selected.dataset.case)
    ? 'The testing sequence stopped before this outcome. Lasting benefit remains uncertain.'
    : 'These totals do not identify which participants responded.';
  find('#citation-title').textContent = title;
  find('[data-result]').textContent = `25 mg, ${high.textContent} vs 1 mg, ${low.textContent}. ${source.querySelector('small').textContent}. ${caution}`;
  find('[data-citation]').textContent = `Goodwin GM et al. ${selected.dataset.reference}. ${locator}.\nhttps://doi.org/${selected.dataset.doi}`;
  find('[data-original]').href = source.querySelector('a').href;
  manual.parentElement.hidden = true;
  status.textContent = viewNote;
  dialog.showModal();
}

if (typeof dialog.showModal === 'function') {
  cite.hidden = false;
  cite.onclick = openCitation;
}
for (const button of dialog.querySelectorAll('[data-copy]')) button.onclick = async () => {
  const link = button.dataset.copy === 'view';
  const id = find('[data-window][aria-pressed=true]').dataset.window;
  const text = link ? location.origin + location.pathname + '#which-26-' + id : [
    find('#citation-title').textContent + ' · COMP001 (NCT03775200)',
    find('[data-result]').textContent,
    find('[data-citation]').textContent
  ].join('\n\n');
  manual.parentElement.hidden = true;
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = link ? 'View link copied. ' + viewNote : 'Citation copied with the original paper’s DOI.';
  } catch {
    manual.value = text;
    manual.parentElement.hidden = false;
    manual.focus();
    manual.select();
    status.textContent = 'Automatic copying is unavailable. Copy the selected text.';
  }
};

// A single sweep across the two bezels, reversed on the way back.
// Only reflections move. The table, numbers and illuminated divisions switch together.
const tracks = root.querySelectorAll('.count-track');
function resetReflections() {
  for (const track of tracks) {
    for (const animation of track.getAnimations?.({ subtree: true }) || []) {
      if (animation.id === 'ring-light') animation.cancel();
    }
  }
}
function sweep(reverse) {
  tracks.forEach((track, i) => {
    const timing = {
      id: 'ring-light', duration: 720, delay: (reverse ? 1 - i : i) * 175,
      direction: reverse ? 'reverse' : 'normal', easing: 'cubic-bezier(.32,0,.68,1)'
    };
    track.querySelector('.count-sheen').animate([
      { transform: 'rotate(-112deg)', opacity: 0 },
      { opacity: .95, offset: .32 },
      { opacity: .95, offset: .68 },
      { transform: 'rotate(112deg)', opacity: 0 }
    ], timing);
    // Independent scale lets a pointer tilt continue during the reflection.
    track.animate({ scale: [1, 1.022, 1] }, timing);
  });
}

function show(id, repair = false) {
  const previous = find('[data-window][aria-pressed=true]')?.dataset.window;
  const paired = (previous === 'visit' && id === 'later') || (previous === 'later' && id === 'visit');
  const animate = previous && previous !== id && motion.matches && tracks[0].animate;
  if (previous !== id) resetReflections();
  const treatment = choices.treatment.includes(id);
  const outcome = treatment ? 'treatment' : 'response';
  for (const button of outcomes) button.setAttribute('aria-pressed', button.dataset.outcome === outcome);
  windows.forEach((button, i) => {
    const option = choices[outcome][i];
    button.dataset.window = option;
    button.textContent = row(option).querySelector('small').textContent;
    button.setAttribute('aria-pressed', option === id);
  });
  const selected = row(id);
  const [heading, high, low, source] = selected.cells;
  arms.forEach((arm, i) => {
    const [count, total] = (i ? low : high).textContent.split('/');
    arm.querySelector('strong').replaceChildren(count, Object.assign(document.createElement('small'), { textContent: ' / ' + total }));
    // The matching Blender plates have one division per unit, clockwise from noon.
    // Switch the mask immediately. Only the reflection moves, never individual marks.
    const angle = (360 * count / total) + 'deg';
    if (arm.style.getPropertyValue('--count-angle') !== angle) {
      arm.style.setProperty('--count-angle', angle);
      if (animate && !paired) {
        arm.querySelector('i').animate({ opacity: [0, 1, .82] }, { id: 'ring-light', duration: 520 });
      }
    }
  });
  if (paired && animate) sweep(id === 'visit');
  swap.dataset.next = id === 'visit' ? 'later' : 'visit';
  swap.querySelector('span').textContent = id === 'visit' || id === 'later' ? 'Show the other 26' : 'Return to 26 of 79';
  find('.count-reading h3').textContent = heading.firstChild.textContent + ' ' + heading.querySelector('small').textContent.toLowerCase();
  const reading = find('.count-reading p');
  reading.classList.toggle('corrected', repair);
  reading.textContent = repair
    ? `In the 25 mg group, ${high.textContent.replace('/', ' of ')} ${id === 'visit'
      ? 'met the response criterion at the week 12 visit.'
      : 'met the sustained response criterion from week 3 through week 12.'}`
    : selected.dataset.meaning;
  find('.count-reading strong').textContent = source.querySelector('small').textContent;
  find('.count-reading a').replaceWith(source.querySelector('a').cloneNode(true));
}

// Measure the stationary face so the moving bezel cannot change its own hit area.
function settle(arm) {
  arm.style.removeProperty('--tilt');
  arm.style.removeProperty('--glint');
}
for (const arm of arms) {
  arm.onpointermove = event => {
    if (!motion.matches || event.pointerType === 'touch') return;
    const rect = arm.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 2 - 1;
    const y = (event.clientY - rect.top) / rect.height * 2 - 1;
    arm.style.setProperty('--tilt', `rotateX(${-y * 9}deg) rotateY(${x * 9}deg) scale(1.025)`);
    const radius = 34 / Math.max(1, Math.hypot(x, y));
    arm.style.setProperty('--glint', `translate(${x * radius}%, ${y * radius}%)`);
  };
  arm.onpointerleave = arm.onpointercancel = () => settle(arm);
}
motion.addEventListener('change', () => {
  resetReflections();
  arms.forEach(settle);
});
swap.onclick = () => show(swap.dataset.next);
for (const button of outcomes) button.onclick = () => {
  if (button.getAttribute('aria-pressed') !== 'true') show(choices[button.dataset.outcome][0]);
};
for (const button of windows) button.onclick = () => show(button.dataset.window);
for (const button of root.querySelectorAll('[data-repair]')) button.onclick = () => show(button.dataset.repair, true);
function restoreView() {
  if (location.hash === '#which-26' || fragments.has(location.hash)) show(fragments.get(location.hash) || 'visit');
}
window.addEventListener('hashchange', restoreView);
show(fragments.get(location.hash) || 'visit');
find('.count-tool').hidden = false;
