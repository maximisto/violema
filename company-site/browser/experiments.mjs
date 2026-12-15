import { compareStorms, order } from './storm.mjs';

const section = document.querySelector('#experiments');
const storm = section.querySelector('#exp-storm');
const survey = section.querySelector('#exp-survey');
const links = [...section.querySelectorAll('.exp-head a')];
const files = new Set(order.slice(0,2));
const sky = storm.querySelector('canvas');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const tolerance = storm.querySelector('[data-tolerance]');
const all = storm.querySelector('[data-all-storms]');
const next = storm.querySelector('[data-next-storm]');
const colors = {later:'#dfafff', earlier:'#ffbd70', uncertain:'#d2d4e6', unopened:'#9884aa'};
let animation, rows, visible = false;

// The two fragment targets sit above both panels so the switch stays in view.
function choosePanel() {
  const showSurvey = location.hash === links[1].hash;
  storm.hidden = showSurvey;
  survey.hidden = !showSurvey;
  for (const link of links) {
    if (link === links[Number(showSurvey)]) link.setAttribute('aria-current','true');
    else link.removeAttribute('aria-current');
  }
  if (!showSurvey) draw();
}
window.addEventListener('hashchange', choosePanel);

function result(count) {
  if (count === 3) return ['You can stop.', files.size === order.length
    ? 'The later forecast wins all three comparisons. Allow a five-knot margin to see how much depends on precision.'
    : 'Even if every remaining disagreement goes the other way, the later forecast wins all three. Now try a five-knot margin.'];
  if (files.size === order.length) return ['More precision needed.', 'The 48-to-24-hour result can still flip. The other two comparisons hold, even with the five-knot margin.'];
  if (!files.size) return ['Start with one storm.', 'Open any file to see which forecast was right when the two disagreed.'];
  if (tolerance.checked) return ['What could still change?', 'A reference wind close to 64 knots can cross the threshold. Open all seven files to see which results hold.'];
  if (files.size === 2) return ['Two files can’t settle all three.', 'Any two files cover at most 13 of the 26 disagreements between 72 and 24 hours. You need 14 wins. Try the next file.'];
  return ['The answer is still open.', 'Choose another file. A result holds when the later forecast has won more than half of all disagreements in that ring.'];
}

function refresh() {
  for (const button of storm.querySelectorAll('[data-storm]')) {
    button.setAttribute('aria-pressed', String(files.has(button.dataset.storm)));
  }
  next.disabled = all.disabled = files.size === order.length;
  const id = order.find(file => !files.has(file));
  next.textContent = id ? `Open ${id}` : 'All open';
  rows = compareStorms(files, tolerance.checked);
  const count = rows.filter(row => row.settled).length;
  const [title, explanation] = result(count);
  storm.querySelector('[data-progress]').textContent = `${files.size} of 7 files open · ${count} of 3 settled`;
  storm.querySelector('h4').textContent = title;
  storm.querySelector('.exp-read p').textContent = explanation;
  storm.querySelector('[data-scores]').innerHTML = rows.map(({early, late, wins, need, settled, marks}) => {
    const state = settled ? 'Settled' : marks.includes('unopened') ? 'Open' : 'Uncertain';
    const groups = Object.keys(colors).map(key => [key,marks.filter(mark => mark === key).length]);
    const label = groups.map(([kind,n]) => `${n} ${kind}`).join(', ');
    const bars = groups.map(([kind,n]) => `<i class="exp-${kind}" style="flex:${n}"></i>`).join('');
    return `<div class="exp-score"><div><strong>${early} → ${late} h</strong><span>${wins} wins · ${need} needed · ${state}</span></div>
      <div class="exp-track" role="img" aria-label="${label}">${bars}</div></div>`;
  }).join('');
  draw();
}

storm.querySelectorAll('[data-storm]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.storm;
  if (!files.delete(key)) files.add(key);
  refresh();
}));
next.addEventListener('click', () => { files.add(order.find(file => !files.has(file))); refresh(); });
all.addEventListener('click', () => { order.forEach(key => files.add(key)); refresh(); });
storm.querySelector('[data-reset-storms]').addEventListener('click', () => {
  files.clear();
  tolerance.checked = false;
  refresh();
});
tolerance.addEventListener('change', refresh);

function draw() {
  cancelAnimationFrame(animation);
  if (!visible || storm.hidden || !rows) return;
  const c = sky.getContext('2d');
  if (!c) return;
  const start = performance.now();
  const scale = Math.min(2, window.devicePixelRatio || 1);
  if (sky.width !== 600 * scale) {
    sky.width = 600 * scale;
    sky.height = 480 * scale;
  }
  const tau = Math.PI * 2;
  function dot(x,y,r,ink,alpha=1) {
    c.globalAlpha = alpha;
    c.beginPath();
    c.arc(x,y,r,0,tau);
    c.fillStyle = ink;
    c.fill();
  }
  function haze(x,y,r,ink) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,ink);
    g.addColorStop(1,'transparent');
    dot(x,y,r,g);
  }
  function frame(time) {
    const t = reduced.matches ? 1 : Math.min(1,(time-start)/920);
    c.setTransform(scale,0,0,scale,0,0);
    c.clearRect(0,0,600,480);
    c.translate(300,235);
    haze(0,0,246,'#6936a460');
    // Repeat a fixed star field. Only the large markers encode observations.
    let seed = 6341;
    const rand = () => (seed = seed*16807%2147483647)/2147483647;
    for (let j=0; j<2400; j++) {
      const u = rand(), r = 29+213*u+rand()*15;
      const a = j%5*tau/5 + 2.7*Math.log(r/32) + (rand()-.5)*.69 + .09*t;
      dot(r*Math.cos(a),r*Math.sin(a)*.91,.25+rand()**3*1.6,j%5?'#c0a2ff':'#ffca88',(.18+rand()*.52)*(1-u*.83));
    }
    rows.forEach(({marks,settled},i) => {
      const r = [106,155,218][i];
      c.globalAlpha = 1;
      c.beginPath();
      c.ellipse(0,0,r,r*.91,0,0,tau);
      c.strokeStyle = settled ? '#e4bdffab' : '#dbc4ff55';
      c.lineWidth = settled ? 2 : 1;
      c.stroke();
      marks.forEach((kind,j) => {
        const a = -tau/4+j*tau/marks.length+(1-t)**3*.32;
        const x = r*Math.cos(a), y = r*Math.sin(a)*.91;
        if (kind !== 'unopened') haze(x,y,22,colors[kind]+'88');
        dot(x,y,6.5,colors[kind]);
        if (kind === 'uncertain' || kind === 'unopened') dot(x,y,4.9,'#130e21');
        if (kind === 'uncertain') dot(x,y,2.3,colors[kind]);
        if (kind === 'later') dot(x,y,2.6,'#fffbec');
      });
    });
    c.fillStyle = '#f5efff';
    c.textAlign = 'center';
    c.font = '600 48px "Instrument Sans", sans-serif';
    c.fillText(`${rows.filter(row => row.settled).length} / 3`,0,5);
    c.font = '22px "Instrument Sans", sans-serif';
    c.fillStyle = '#d9cde8';
    c.fillText('settled',0,36);
    if (t < 1) animation = requestAnimationFrame(frame);
  }
  frame(start);
}

for (const element of storm.querySelectorAll('[hidden]')) element.hidden = false;
refresh();
choosePanel();
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    if (visible === entry.isIntersecting) return;
    visible = entry.isIntersecting;
    draw();
  }).observe(sky);
} else {
  visible = true;
  draw();
}
