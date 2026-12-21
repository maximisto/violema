import { drawTimeline } from './walker.mjs';

const root = document.querySelector('#exp-timing');
const get = selector => root.querySelector(selector);
const all = selector => [...root.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const timeline = get('canvas');
const moveLight = timeline.getContext('2d') ? drawTimeline(timeline) : () => {};
const countViews = {
  abstract: {
    math:'39 + 41 = 80', note:'The preprint abstract says 79. Its two groups add up to 80. Check Table 1 for the starting groups.', implicit:39, label:'1 above total'
  },
  table: {
    math:'38 + 41 = 79', note:'Table 1 and the journal abstract agree. There were 38 in the implicit group and 41 in the explicit group. How many were randomized?', implicit:38, label:'79 at baseline'
  },
  flow: {
    math:'81 − 2 = 79', note:'Of 81 randomized, 79 started and 72 were assessed after training. The headcount changes with the question. The result was public in 2019.', implicit:38, label:'2 never started'
  }
};
function focusHeading(target) {
  target.focus({preventScroll:true});
  const box = root.getBoundingClientRect();
  const foot = get('.ft-actions').getBoundingClientRect().bottom;
  if (box.top < 55 || box.top > innerHeight*.3 || foot > innerHeight) {
    // Keep the action in reach in short Safari viewports without hiding the verdict.
    const heading = target.getBoundingClientRect().top;
    const shift = Math.min(heading - 102, Math.max(box.top < 55 ? box.top - 86 : 0, foot - innerHeight + 14));
    window.scrollBy({top:shift,behavior:'instant'});
  }
}
function paper(source,animate) {
  const early = source === 'preprint';
  root.dataset.ftPaper = source;
  get('[data-source-label]').textContent = early ? 'Preprint · 2019' : 'Journal · 2021';
  get('[data-left] span').textContent = source === 'unknown' ? 'Earlier record?' : 'Preprint';
  get('[data-reason]').textContent = early
    ? 'A preprint reported the same result on 2 November 2019. Your forecast came too late to earn credit.'
    : 'The journal published the result in 2021. The estimate and confidence interval were already public in 2019.';
  for(const b of all('[data-ft-paper]')) b.setAttribute('aria-pressed', String(b.dataset.ftPaper === source));
  moveLight(early ? 1 : 0, animate && !reduced.matches);
}
function count(key) {
  const data = countViews[key];
  get('[data-total]').textContent = data.math;
  get('[data-implicit]').textContent = data.implicit+' implicit';
  get('[data-disputed]').textContent = data.label;
  get('[data-count-text]').textContent = data.note;
  const subtitle = key === 'abstract' ? 'Do the groups add up?' : key === 'table' ? 'The table adds up.' : 'Two never started.';
  get('[data-audit-title]').textContent = subtitle;
  root.dataset.census = key;
  all('.ft-people i').forEach((item,i)=>{
    item.dataset.arm=i<data.implicit?'implicit':i<data.implicit+41?'explicit':'empty';
  });
  for (const b of all('[data-count]')) b.setAttribute('aria-pressed',String(key===b.dataset.count));
  get('[role=status]').textContent = data.math+'. '+data.note;
}
function stage(name) {
  for (const group of ['intro','reveal','audit']) get('[data-ft-step="'+group+'"]').hidden = group!==name;
  for (const b of all('[data-move]')) b.hidden = !({
    intro:['count','check'],reveal:['audit','reset'],audit:['back','reset']
  })[name].includes(b.dataset.move);
  get('.ft-time').hidden = get('.ft-effect').hidden = name==='audit';
  get('.ft-census').hidden = name!=='audit';
}
root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.ftPaper) {
    paper(b.dataset.ftPaper,true);
    get('[role=status]').textContent = get('[data-reason]').textContent;
  }
  if(b.dataset.count)count(b.dataset.count);
  switch (b.dataset.move) {
    case 'check':
    case 'count':
      get('[data-verdict]').textContent = b.dataset.move === 'count' ? 'Too late for credit.' : 'The result was already public.';
      stage('reveal');
      paper('preprint',true);
      focusHeading(get('[data-verdict]'));
      break;
    case 'audit':
      stage('audit');
      count('abstract');
      focusHeading(get('[data-audit-title]'));
      break;
    case 'back':
      stage('reveal');
      get('[role=status]').textContent='';
      focusHeading(get('[data-verdict]'));
      break;
    case 'reset':
      stage('intro');
      paper('unknown',false);
      get('[role=status]').textContent='';
      get('.ft-notes').open=false;
      focusHeading(get('[data-move="count"]'));
      break;
  }
});
paper('unknown',false);
get('.ft-actions').hidden=false;
