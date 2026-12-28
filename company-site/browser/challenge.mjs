// All text is pinned to this reference copy. A note never changes the record or its forecast.
const get = (id) => document.getElementById('rc-' + id);
const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
const root = document.querySelector('[data-record]');
const title = text(root.querySelector('.cover-copy h1'));
const key = 'violema:challenge:v1:' + location.pathname;
const part = get('part'),
  paper = get('paper'),
  locator = get('locator'),
  note = get('note');
const tags = [...get('tags').children];
const passages = [],
  sources = [];
get('name').textContent = title;
function addPassage(label, quote) {
  part.add(new Option(label, String(passages.length)));
  passages.push({ label, quote });
}
const summary = root.querySelector('.study-answer p, .cover-copy > p:not(.folio)');
if (root.querySelector('.study-answer') && location.pathname.includes('c-psiconnect')) {
  for (const [i, sentence] of text(summary)
    .split(/(?<=\.)\s+(?=[A-Z])/)
    .entries())
    addPassage(['Scan timing', 'At one year', 'Study limits'][i] || 'Study answer', sentence);
  if (passages.length > 1) part.selectedIndex = 1;
} else addPassage('Summary', text(summary));
const claim = root.querySelector('[data-record-claim]');
if (claim && text(claim) !== text(summary)) addPassage('Record wording', text(claim));
for (const [i, article] of [...root.querySelectorAll('#readings article')].entries()) {
  const item = article.querySelector('p:not(.folio)');
  if (item) addPassage('Interpretation ' + (i + 1), text(item));
}
const forecast = root.querySelector('#history article h3');
if (forecast) addPassage('Forecast', text(forecast));
for (const a of root.querySelectorAll('.study-answer .credit a, #sources .source-row a')) {
  if (sources.some((s) => s.url === a.href)) continue;
  const credit = a.closest('.source-row')?.querySelector('.folio');
  const label = text(credit || a).replace(/ ↗$/, '');
  const short = label.length > 28 ? 'Source ' + String(sources.length + 1).padStart(2, '0') : label;
  paper.add(new Option(short, String(sources.length)));
  sources.push({ label, url: a.href });
}
paper.add(new Option('Use another source…', 'other'));
const prompts = [
  'Which words could mislead a reader? How would you change them?',
  'What result is missing or in conflict? Point to the evidence a reviewer should compare.',
  'What other explanation fits? What observation could distinguish the two?',
];
let reason = 0,
  draft,
  pending;
function chooseReason(i) {
  reason = i;
  tags.forEach((t, j) => t.setAttribute('aria-pressed', String(i === j)));
  note.placeholder = prompts[i];
}
tags.forEach((t, i) => (t.onclick = () => chooseReason(i)));
function showPassage() {
  const i = part.selectedIndex;
  get('quote').textContent = passages[i].quote;
  get('count').textContent = i + 1 + ' / ' + passages.length;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    get('quote').animate(
      [
        { opacity: 0.35, transform: 'translateX(-4px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260 }
    );
}
function showSource() {
  const src = sources[paper.selectedIndex];
  const read = get('read');
  read.hidden = !src;
  get('source-title').hidden = !src || src.label.length <= 28;
  get('source-title').textContent = src?.label || '';
  if (src) read.href = src.url;
  else read.removeAttribute('href');
  locator.placeholder = src ? 'Page, table or section (optional)' : 'Enter a source and exact location';
}
part.onchange = showPassage;
for (const [id, d] of [
  ['back', -1],
  ['next', 1],
]) {
  get(id).onclick = () => {
    part.selectedIndex = (part.selectedIndex + d + passages.length) % passages.length;
    showPassage();
  };
}
paper.onchange = () => {
  locator.value = '';
  showSource();
};
function lock(locked) {
  get('status').textContent = '';
  for (const el of [part, get('back'), get('next'), paper, locator]) el.disabled = locked;
  get('form').hidden = locked;
  get('review').hidden = !locked;
  get('error').textContent = '';
}
function focusHere(el) {
  el.focus({ preventScroll: true });
  const r = el.getBoundingClientRect();
  if (r.top < 110 || r.bottom > innerHeight - 40) el.scrollIntoView({ block: 'center', behavior: 'instant' });
}
function restore(saved) {
  if (!saved) return;
  if (saved.record !== location.pathname || !tags[saved.reason] || typeof saved.message !== 'string')
    throw Error('Invalid local note');
  const index = passages.findIndex((p) => p.quote === saved.quote && p.label === saved.label);
  const src = saved.url ? sources.findIndex((s) => s.url === saved.url) : sources.length;
  if (index === -1 || src === -1) throw Error('The pinned passage or source has changed.');
  part.selectedIndex = index;
  paper.selectedIndex = src;
  locator.value = saved.where;
  chooseReason(saved.reason);
  note.value = saved.message;
}
function display(saved, focus = true) {
  const item = saved ? draft : pending;
  lock(true);
  get('stage').textContent = saved ? 'Private draft · Unresolved' : 'Review your challenge';
  get('kind').textContent = tags[item.reason].textContent + '  /  ' + item.label;
  get('text').textContent = item.message;
  get('info').textContent = saved
    ? 'Saved in this tab at ' +
      new Date(item.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) +
      '. No reviewer has received it. The record and forecast are unchanged.'
    : 'Check the passage and source before saving. This stays in this tab.';
  get('save').hidden = saved;
  get('copy').hidden = !saved;
  const contact = root.querySelector('#reviews a[href*="intent=correction"]');
  get('handoff').hidden = !saved || !contact;
  if (contact) get('contact').href = contact.href;
  get('delete').hidden = !saved;
  get('delete').textContent = 'Discard';
  get('edit').classList.toggle('rc-primary', saved);
  document
    .querySelectorAll('.record-entry span')
    .forEach((el) => (el.textContent = draft ? 'View private draft' : 'Challenge the record'));
  if (focus) focusHere(get('stage'));
}
get('form').onsubmit = (e) => {
  e.preventDefault();
  if (!note.value.trim()) {
    get('error').textContent = 'Write what you want checked.';
    return focusHere(note);
  }
  const src = sources[paper.selectedIndex];
  if (!src && !locator.value.trim()) {
    get('error').textContent = 'Add a reference or select a listed source.';
    return focusHere(locator);
  }
  pending = {
    ...passages[part.selectedIndex],
    record: location.pathname,
    title,
    url: src?.url || '',
    source: src?.label || '',
    where: locator.value.trim(),
    reason,
    message: note.value.trim(),
  };
  display(false);
};
get('edit').onclick = () => {
  pending = null;
  lock(false);
  get('cancel').hidden = !draft;
  focusHere(note);
};
get('cancel').onclick = () => {
  pending = null;
  restore(draft);
  showPassage();
  showSource();
  display(true);
};
get('save').onclick = () => {
  pending.time = Date.now();
  try {
    sessionStorage.setItem(key, JSON.stringify(pending));
  } catch {
    get('error').textContent = 'Storage unavailable. Copy your text before leaving.';
    return;
  }
  draft = pending;
  display(true);
};
get('copy').onclick = async () => {
  if (!draft) return;
  const value = [
    title + ' · ' + draft.label,
    location.origin + location.pathname,
    '“' + draft.quote + '”',
    tags[draft.reason].textContent + ' · ' + draft.message,
    [draft.source, draft.url, draft.where].filter(Boolean).join(' · '),
  ].join('\n');
  const result = get('status');
  try {
    await navigator.clipboard.writeText(value);
    result.textContent = 'Draft copied. Only share information you intend to make public.';
  } catch {
    const box = document.createElement('textarea');
    box.value = value;
    box.readOnly = true;
    box.setAttribute('aria-label', 'Copy this text');
    result.replaceChildren(box);
    box.select();
  }
};
get('delete').onclick = () => {
  if (get('delete').textContent === 'Discard') {
    get('delete').textContent = 'Confirm discard';
    return;
  }
  try {
    sessionStorage.removeItem(key);
  } catch {
    get('error').textContent = 'Storage unavailable. Could not remove the draft.';
    return;
  }
  draft = pending = null;
  lock(false);
  get('cancel').hidden = true;
  note.value = '';
  locator.value = '';
  chooseReason(0);
  paper.selectedIndex = 0;
  showSource();
  document.querySelectorAll('.record-entry span').forEach((el) => (el.textContent = 'Challenge the record'));
  focusHere(note);
};
try {
  const stored = JSON.parse(sessionStorage.getItem(key));
  if (stored) {
    restore(stored);
    draft = stored;
    display(true, false);
  }
} catch {
  get('error').textContent = 'Could not load a previous draft in this tab. Copy your text before leaving.';
}
showSource();
showPassage();
get('form').addEventListener('input', () => {
  get('error').textContent = '';
});
document.getElementById('challenge').hidden = false;
for (const a of root.querySelectorAll('.record-entry')) a.hidden = false;
// A direct route from the two competing readings, without silently retargeting a note.
for (const [i, article] of [...root.querySelectorAll('#readings article')].entries()) {
  const target = passages.findIndex((p) => p.label === 'Interpretation ' + (i + 1));
  if (target < 0) continue;
  const link = document.createElement('a');
  link.className = 'rc-inline';
  link.href = '#challenge';
  const refreshLink = () => {
    link.textContent =
      draft || pending || note.value || locator.value ? 'Return to your challenge ↓' : 'Challenge this reading ↓';
  };
  link.onclick = () => {
    if (draft || pending || note.value || locator.value) return;
    part.selectedIndex = target;
    showPassage();
    chooseReason(2);
  };
  article.append(link);
  refreshLink();
  for (const el of [note, locator]) el.addEventListener('input', refreshLink);
  for (const id of ['save', 'delete', 'cancel', 'edit']) get(id).addEventListener('click', refreshLink);
}
