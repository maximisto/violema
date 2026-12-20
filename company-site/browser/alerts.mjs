const root = document.getElementById('exp-alerts');
const find = selector => root.querySelector(selector);
const buttons = root.querySelectorAll('[data-review]');
const dots = root.querySelectorAll('.iris-dot');
const judgment = find('#iris-judgment');
const messages = {
  all: judgment.textContent,
  ordinary: 'The reviewer caught all four, including a census error both assisted reviewers missed.',
  sheet: 'The spreadsheet recalculated the proposed edits. None touched the census figures, so the error stayed hidden.',
  linked: 'Violema traced the proposed edits. The reviewer could choose other checks but left the census figures unchecked.',
};

function display(method) {
  let repaired = 0;
  for (const dot of dots) {
    const hit = method === 'all' ? Boolean(dot.dataset.hits) : dot.dataset.hits.split(' ').includes(method);
    if (hit) repaired++;
    dot.classList.toggle('caught', hit);
    dot.querySelector('path').setAttribute('d', hit ? 'M-4 0L-1 3 4-3' : 'M-3 -3L3 3M-3 3L3 -3');
  }
  find('#iris-count').textContent = find('#iris-missed').textContent = dots.length - repaired;
  find('#iris-repaired').textContent = repaired;
  judgment.textContent = messages[method];
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.review === method));
}

for (const button of buttons) button.addEventListener('click', () => display(button.dataset.review));
find('.iris-method').hidden = false;

const reveal = find('#iris-example');
const example = find('#iris-case');
const flip = find('#iris-flip');
let source = false;
reveal.hidden = false;
reveal.addEventListener('click', () => {
  example.hidden = !example.hidden;
  reveal.setAttribute('aria-expanded', String(!example.hidden));
  reveal.firstChild.textContent = example.hidden ? 'Inspect one error ' : 'Close example ';
  reveal.lastElementChild.textContent = example.hidden ? '↘' : '↑';
  find('[data-case="B2-01A"]').classList.toggle('inspected', !example.hidden);
  if (!example.hidden) reveal.scrollIntoView({ block:'start' });
});

flip.addEventListener('click', () => {
  source = !source;
  const before = source ? 519716 : 142907;
  const delta = 510550 - before;
  find('[data-census]').textContent = before.toLocaleString('en-US');
  find('[data-difference]').textContent = (delta < 0 ? '−' : '+') + Math.abs(delta).toLocaleString('en-US');
  find('[data-version]').textContent = source ? 'Published figures' : 'Altered copy';
  flip.textContent = source ? 'Replay the altered copy ↺' : 'Check the source row →';
  find('[data-resolution]').textContent = source
    ? 'The population fell by 9,166. Only the ordinary reviewer checked this comparison and caught the error.'
    : '';
});
