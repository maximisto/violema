const desk = document.querySelector('#press');
const controls = desk.querySelector('.ink-controls');
const buttons = [...controls.querySelectorAll('button')];
const issues = [...desk.querySelectorAll('[data-issue]')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function select(index, announce = true) {
  const issue = issues[index];
  buttons.forEach((button,i) => {
    button.setAttribute('aria-pressed', String(index === i));
    issues[i].hidden = index !== i;
  });
  if (!announce) return;
  if (!reduced.matches) {
    issue.querySelector('.trial-plot i').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:360});
  }
  desk.querySelector('.trial-reader').textContent = ['.trial-kind','h3','.trial-difference','.trial-range','.trial-note']
    .map(selector=>issue.querySelector(selector).textContent).join('. ');
}

select(0,false);
controls.hidden = false;
buttons.forEach((button,i) => button.addEventListener('click', () => select(i)));
for (const reset of desk.querySelectorAll('.ink-reset')) {
  reset.hidden = false;
  reset.addEventListener('click', () => {
    select(0);
    buttons[0].focus({preventScroll:true});
    desk.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
  });
}

controls.addEventListener('keydown', event => {
  const i = buttons.indexOf(event.target);
  if (i < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
  const last = buttons.length - 1;
  const next = {ArrowLeft: i ? i - 1 : last, ArrowRight: i === last ? 0 : i + 1, Home: 0, End: last}[event.key];
  if (typeof next !== 'number') return;
  event.preventDefault();
  buttons[next].focus({preventScroll: true});
  select(next);
});
