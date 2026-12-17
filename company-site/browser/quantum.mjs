import { compareRuns } from './quantum-score.mjs';
import { orbit } from './orbit.mjs';

const root = document.querySelector('#race');
const find = key => root.querySelector(key);
const clocks = [...root.querySelectorAll('[data-clock]')];
const switches = [...root.querySelectorAll('[data-condition]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const start = find('.qr-start');
const canvas = find('canvas');
const scene = orbit(canvas);
const cue = find('[data-countdown]');
const state = {};
const msPerHour = 225;
const still = 1500;
let score = compareRuns();
let time = null;
let elapsed = 0;
let frame = null;
let paused = false;
let angle = .59;

function paint() {
  // At the result, show the decisive instant with both final times on the clocks.
  scene.draw(time === score.classical ? score.quantum : time,score,angle);
  for (const clock of clocks) {
    const finish = score[clock.dataset.clock];
    const text = time === null || time >= finish ? String(finish) : (Math.floor(time*10)/10).toFixed(1);
    if (text !== clock.textContent) clock.textContent = text;
  }
}

function control(name,icon) {
  start.querySelector('span').textContent = name;
  start.querySelector('path').setAttribute('d',icon);
}

function call(ratio,title,reason,status) {
  find('[data-ratio]').textContent = ratio;
  find('[data-verdict]').textContent = title;
  find('[data-reason]').textContent = reason;
  root.dataset.result = status;
}

function stop() {
  cancelAnimationFrame(frame);
  frame = null;
  paused = false;
  elapsed = 0;
  cue.textContent = time === null ? 'Drag to rotate'
    : `Gold at ${score.quantum} h · ${Math.round(100*score.quantum/score.classical)}%`;
  const label = motion.matches
    ? (time === null ? 'See finish' : 'Reset')
    : (time === null ? 'Run race' : 'Race again');
  control(label,'M6 3L21 12 6 21Z');
  call(score.ratio,score.verdict,score.reason,score.lower>=2 ? 'pass' : score.upper<2 ? 'miss' : 'close');
}

function pause() {
  cancelAnimationFrame(frame);
  frame = null;
  paused = true;
  cue.textContent = 'Paused';
  control('Resume','M6 3L21 12 6 21Z');
}

function race() {
  if (frame !== null) return pause();
  if (motion.matches) {
    time = time === null ? score.classical : null;
    stop();
    paint();
    return;
  }
  paused = false;
  control('Pause','M5 3h5v18H5zM14 3h5v18h-5z');
  const zero = performance.now()-elapsed;
  const startAngle = angle - (time === null || time === score.classical ? 0 : time*.155);
  const freeze = msPerHour*score.quantum;
  let previous;
  function tick(now) {
    elapsed = Math.max(0, now-zero);
    // Both clocks stop together for the photo finish. Their simulated times never include the pause.
    const after = elapsed >= freeze;
    const held = Math.min(still,Math.max(0,elapsed-freeze));
    time = after && held < still ? score.quantum : Math.min(score.classical,(elapsed-held)/msPerHour);
    angle = startAngle + time*.155;
    paint();
    if (previous !== after) {
      previous = after;
      if (after) {
        const fraction = score.quantum/score.classical;
        cue.textContent = 'Quantum first';
        call(Math.round(fraction*100)+'%','Quantum has finished',
          `The ring marks the gold light at ${score.quantum} h. ${fraction>.5?'It passed halfway.':fraction===.5?'It reached exactly halfway.':'It hasn’t reached halfway.'}`,'running');
      } else {
        cue.textContent = 'Racing';
        call('2×','Watch the gold light','Where is it when quantum finishes? Halfway is the dividing line.','running');
      }
    }
    if (time === score.classical) stop();
    else frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

function setCondition(button) {
  const key = button.dataset.condition;
  state[key] = !state[key];
  button.setAttribute('aria-pressed',String(state[key]));
  score = compareRuns(state);
  time = score.classical;
  stop();
  const {quantum:q,classical:c,error,runs,lower,upper} = score;
  find('[data-formula]').textContent = error
    ? `Low ${c-error} ÷ ${q+error} = ${lower.toFixed(2)}× · High ${c+error} ÷ ${q-error} = ${upper.toFixed(2)}×`
    : `${c} h ÷ ${q} h = ${score.ratio}`;
  root.querySelectorAll('.qr-rules li').forEach((cell,i)=>{
    cell.textContent = runs[i];
    cell.classList.toggle('longest',runs[i]===q);
  });
  paint();
}

for(const button of switches) button.addEventListener('click',()=>setCondition(button));
start.addEventListener('click',race);
canvas.addEventListener('pointerdown',e=>{
  if (frame !== null || paused || !e.isPrimary) return;
  const from=e.clientX, original=angle;
  canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=event=>{
    if (canvas.hasPointerCapture(event.pointerId) && frame===null && !paused) {
      angle = original+(event.clientX-from)*.018;
      paint();
    }
  };
  canvas.onlostpointercapture=()=>{canvas.onpointermove=null};
});
function pauseIfRunning() {
  if (frame !== null) pause();
}
document.addEventListener('visibilitychange',()=>{if (document.hidden) pauseIfRunning()});
window.addEventListener('pagehide',pauseIfRunning);
motion.addEventListener('change',()=>{time=null;stop();paint()});
new ResizeObserver(()=>{scene.resize();paint()}).observe(canvas);
scene.resize();
paint();
stop();
if (!motion.matches) call('2×','First place isn’t enough','Quantum must finish by the time gold reaches halfway.','ready');
root.classList.add('ready');
