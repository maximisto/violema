const viewer = document.querySelector('#spines');
const plates = viewer.querySelector('.spine-plates');
const slider = viewer.querySelector('input');
const days = viewer.querySelectorAll('[data-end]');
const label = viewer.querySelector('[data-later]');
const play = viewer.querySelector('.spine-play');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let frame, elapsed = 0, initial;
let previous = Number(slider.value);
const traces = [...viewer.querySelectorAll('[data-last]')].map(node => ({
  node, x: parseFloat(node.style.left), last: Number(node.dataset.last),
}));

// Only a spine that disappears at this visit gives off light as the mask passes.
function illuminate(percent) {
  for (const {node, x, last} of traces) {
    if (last >= Number(viewer.dataset.visit) || percent > x || previous <= x || !node.offsetWidth) continue;
    node.getAnimations().forEach(effect => effect.cancel());
    node.animate([
      {boxShadow:'0 0 0 0 #fff7c3, inset 0 0 18px #ffd694',backgroundColor:'#fff4bb'},
      {boxShadow:'0 0 18px 6px #ffb97755, inset 0 0 8px #ffe3a977',offset:.35},
      {boxShadow:'0 0 23px 13px #ffba6300'},
    ], {duration:720, easing:'ease-out'});
  }
}

function reveal(value) {
  // Preserve subpixel movement on wide screens.
  slider.value = Number(value).toFixed(3);
  const percent = Number(slider.value);
  plates.style.setProperty('--split', percent + '%');
  plates.style.setProperty('--pos', percent + 'cqw');
  const edge = percent < 17 ? 'left' : percent > 83 ? 'right' : '';
  if (viewer.dataset.edge !== edge) viewer.dataset.edge = edge;
  if (!motion.matches && percent < previous) illuminate(percent);
  previous = percent;
  const left = Math.round(percent);
  const text = `Day 1 on the left, ${left} percent. ${label.textContent} on the right, ${100-left} percent.`;
  if (slider.getAttribute('aria-valuetext') !== text) slider.setAttribute('aria-valuetext', text);
}

function stop() {
  elapsed = 0;
  pause();
}

function pause() {
  cancelAnimationFrame(frame);
  frame = undefined;
  play.querySelector('span').textContent = motion.matches ? 'Swap days' : elapsed ? 'Resume' : 'Play sweep';
  play.querySelector('path').setAttribute('d', motion.matches ? 'M2 8l6-5v4h13v2H8v4zm20 8-6 5v-4H3v-2h13v-4z' : 'M7 4l13 8-13 8z');
}

// Keep arrow keys precise even though the slider accepts fractional values.
slider.addEventListener('keydown', event => {
  const delta = {ArrowLeft:-1, ArrowRight:1, ArrowDown:-1, ArrowUp:1, PageDown:-10, PageUp:10}[event.key];
  if (!delta || event.altKey || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  stop();
  reveal(Math.round(Number(slider.value)) + delta);
});
slider.addEventListener('pointerdown', stop);
slider.addEventListener('input', () => {
  if (frame || elapsed) stop();
  reveal(slider.value);
});
for (const day of days) {
  day.addEventListener('click', () => {
    stop();
    for (const {node} of traces) node.getAnimations().forEach(effect => effect.cancel());
    viewer.dataset.visit = day.dataset.end;
    label.textContent = day.textContent;
    for (const option of days) option.setAttribute('aria-pressed', String(option === day));
    reveal(slider.value > 83 ? 46 : slider.value);
  });
}
play.addEventListener('click', () => {
  if (motion.matches) return reveal(slider.value > 40 ? 0 : 100);
  if (frame !== undefined) return pause();
  play.querySelector('span').textContent = 'Pause';
  play.querySelector('path').setAttribute('d','M6 4h4v16H6zm8 0h4v16h-4z');
  const start = performance.now() - elapsed;
  if (!elapsed) initial = Number(slider.value);
  function scan(now) {
    elapsed = Math.max(0, now - start);
    // Expose the whole first visit, then scan back toward the later visit.
    const p = Math.min(1, Math.max(0, (elapsed-1000)/4400));
    if (elapsed < 850) reveal(initial+(100-initial)*Math.sin(elapsed/850*Math.PI/2));
    else reveal(100 * (1-p*p*(3-2*p)));
    if (p < 1) frame = requestAnimationFrame(scan);
    else stop();
  }
  frame = requestAnimationFrame(scan);
});
motion.addEventListener('change', stop);
document.addEventListener('visibilitychange', () => { if (document.hidden && frame) pause(); });
stop();
reveal(slider.value);
viewer.classList.add('ready');
