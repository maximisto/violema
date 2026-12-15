// For area-proportional circles, solve the two circular segments for the gap.
function halfDistance(r, R, share) {
  if (share === 1) return (R - r) / 2;
  const target = Math.PI * r * r * share;
  let lo = R - r, hi = r + R;
  for (let i = 0; i < 24; i++) {
    const d = (lo + hi) / 2;
    const x = (d*d + r*r - R*R) / (2*d);
    const area = r*r*Math.acos(x/r) + R*R*Math.acos((d-x)/R) - d*Math.sqrt(r*r-x*x);
    if (area > target) lo = d;
    else hi = d;
  }
  return (lo + hi) / 4;
}

function initialize(root) {
  const find = selector => root.querySelector(selector);
  const control = find('input');
  const reveal = find('details');
  const [left, right] = root.querySelectorAll('[data-wave]');
  const radius = group => Number(group.querySelector('circle').getAttribute('r'));
  const r = radius(left), R = radius(right);
  const format = n => n.toLocaleString('en-US');

  function draw() {
    const shared = control.valueAsNumber;
    const other = Number(root.dataset.third) - shared;
    const shift = halfDistance(r, R, shared / Number(control.max));
    left.setAttribute('transform', `translate(${-shift} 0)`);
    right.setAttribute('transform', `translate(${shift} 0)`);
    find('[data-shared]').textContent = format(shared);
    const mode = reveal.open ? 'Survey count' : 'Scenario';
    find('[data-overlap-caption]').textContent =
      `${mode} · ${format(other)} people in wave 3 skipped wave 2.`;
    control.setAttribute('aria-valuetext', `${format(shared)} in both waves, ${format(other)} in wave 3 who skipped wave 2`);
  }

  let showingSurvey = false;
  control.addEventListener('input', () => {
    showingSurvey = false;
    reveal.open = false;
    draw();
  });
  reveal.addEventListener('toggle', () => {
    if (reveal.open) control.value = root.dataset.observed;
    else if (showingSurvey) control.value = control.min;
    showingSurvey = reveal.open;
    draw();
  });
  find('label').hidden = false;
  draw();
}

const panel = document.querySelector('[data-overlap]');
if (panel) initialize(panel);
