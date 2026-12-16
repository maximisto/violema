const panel = document.querySelector('#exp-memory');
const find = selector => panel.querySelector(selector);
const [first, second] = JSON.parse(panel.dataset.counts);
const range = find('input');
const next = find('[data-summary-next]');
const thresholds = panel.querySelectorAll('[data-mm]');
const heading = find('h3');
const intro = find('.exp-intro p');
const titles = [heading.innerHTML, 'How many were <em>both?</em>', 'The dates <em>tell us.</em>'];
const question = intro.textContent;
const actions = [next.textContent, 'Reopen the daily record', 'Start again'];
const ticks = find('[data-ticks]');
const labels = panel.querySelectorAll('figcaption span');
let step = 0;
let counts = first;

// One stroke per eligible day. Only change strokes that move between groups.
const strokes = Array.from({ length: first.total }, (_, i) => {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('transform', `rotate(${360 * i / first.total})`);
  ticks.append(path);
  return path;
});
const positions = ['M0,-164L0,-194', 'M0,-170L0,-199', 'M0,-157L0,-204', 'M0,-176L0,-186'];

function draw() {
  const { total, hot, wet, both } = counts;
  const hotOnly = hot - both;
  const either = hotOnly + wet;
  // The first view groups all wet dates together. Only the source view uses
  // the observed intersection. Moving the slider can never alter the union.
  const shared = [0, range.valueAsNumber, both][step];
  const groups = [hotOnly, wet - shared, shared, total - either];
  const names = ['Hot only', step ? 'Wet only' : 'Wet', 'Both', 'Neither'];
  let index = 0;
  groups.forEach((size, group) => {
    labels[group].hidden = group === 2 && !step;
    labels[group].textContent = `${names[group]} ${size}`;
    for (let i = 0; i < size; i++) {
      const stroke = strokes[index++];
      if (stroke.dataset.group === String(group)) continue;
      stroke.dataset.group = group;
      stroke.setAttribute('d', positions[group]);
    }
  });
  find('[data-total]').textContent = step ? shared : either;
  find('[data-measure]').textContent = ['Hot or wet','Scenario','Hot and wet'][step];
  find('[data-unit]').textContent = [`of ${total} days`,`of ${wet} wet days`,`${either} hot or wet`][step];
  find('.memory-formula').textContent = [
    `${hotOnly} + ${wet} = ${either}`,
    `${hotOnly} + ${wet - shared} + ${shared} = ${either}`,
    `${hot} + ${wet} − ${both} = ${either}`
  ][step];
  find('[data-amount]').textContent = `${shared} ${shared === 1 ? 'day' : 'days'}`;
  if (step === 1) range.setAttribute('aria-valuetext', `${shared} of ${wet} wet days could be hot. Still ${either} hot or wet.`);
}

function render() {
  const mm = counts === first ? 1 : 2;
  heading.innerHTML = titles[step];
  find('[data-phase]').textContent = `  ·  0${step + 1} / 03`;
  intro.textContent = [
    question,
    `Anywhere from 0 to ${first.wet} wet days could also have been hot. Try the slider.`,
    `Of the ${counts.hot} days that reached 25°C, ${counts.both} also had at least ${mm} mm of precipitation. Change the threshold to see which totals change.`
  ][step];
  find('[data-hint]').textContent = [
    'The total is right. Can it answer the next question?',
    'Hot only + wet only + both. Same total.',
    'Hot + wet − both. Count each date once.'
  ][step];
  find('[data-scenario]').hidden = step !== 1;
  find('[data-threshold]').hidden = step !== 2;
  for (const button of thresholds) button.setAttribute('aria-pressed', String(Number(button.dataset.mm) === mm));
  find('[data-lesson]').textContent = mm === 1
    ? 'Keep the original record. A summary that answers one question can leave the next one open.'
    : `Using the old ${first.wet} wet days with the new overlap of ${second.both} gives ${first.hot + first.wet - second.both}. That mixes two rules. At 2 mm, only ${second.wet} days qualify as wet.`;
  next.textContent = actions[step];
  draw();
}

range.addEventListener('input', draw);
for (const button of thresholds) {
  button.addEventListener('click', () => {
    counts = Number(button.dataset.mm) === 1 ? first : second;
    render();
    find('[data-announcement]').textContent = `${counts.both} days met both thresholds. ${counts.hot + counts.wet - counts.both} were hot or wet.`;
  });
}
next.addEventListener('click', event => {
  step = (step + 1) % 3;
  if (!step) {
    range.value = range.defaultValue;
    counts = first;
  }
  render();
  find('[data-announcement]').textContent = `${heading.textContent} ${intro.textContent}`;
  if (event.detail === 0) {
    const target = [next, range, thresholds[0]][step];
    target.focus({preventScroll:true});
  }
  const anchor = document.getElementById('summary-test');
  const header = document.querySelector('[data-site-header]');
  if (anchor.getBoundingClientRect().top < header.getBoundingClientRect().bottom) {
    anchor.scrollIntoView({block:'start', behavior:'instant'});
  }
});

// Keep hundreds of table rows out of the initial homepage layout.
const dates = find('[data-dates]');
dates.addEventListener('toggle', () => {
  if (!dates.open || find('tbody').rows.length) return;
  const body = find('tbody');
  for (const [date, ...values] of JSON.parse(dates.querySelector('script').textContent)) {
    const row = body.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = date;
    row.append(label);
    for (const value of values) row.insertCell().textContent = (value / 10).toFixed(1);
  }
});
render();
for (const element of [dates, next, find('figure'), find('[data-phase]')]) element.hidden = false;
