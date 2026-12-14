import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { briefingRoles, briefingIntents, briefingLimits } from '../lib/briefing.mjs';
import { briefingPresets, presetsToApply, enhanceBriefingForm } from '../browser/briefing.mjs';

const dist = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'dist');
const form = async () => (await readFile(join(dist, 'index.html'), 'utf8')).match(/<form class="briefing-form"[\s\S]*?<\/form>/)[0];

test('role labels fit visitors outside biotech; the values are the handler\'s and keep their order', () => {
  assert.deepEqual(briefingRoles.map(({ value, label }) => [value, label]), [
    ['biotech', 'Biotech or pharma team'],
    ['fund', 'Investor, funder or prize program'],
    ['clinic', 'Clinic or care operator'],
    ['research', 'Research group or national lab'],
    ['other', 'Technology vendor or other'],
  ]);
});

test('the role select starts on a disabled "Choose one" and preselects no role', async () => {
  // The select names its error line, so a screen reader hears "Choose what describes you." with the field.
  const role = (await form()).match(/<select class="briefing-control" id="briefing-role" name="role" required aria-describedby="briefing-role-error">([\s\S]*?)<\/select>/)[1];
  assert.ok(role.startsWith('<option value="" selected disabled>Choose one</option>'));
  assert.equal((role.match(/ selected/g) || []).length, 1, 'only the placeholder is selected');
  assert.deepEqual([...role.matchAll(/<option value="([a-z-]+)">([^<]+)<\/option>/g)].map(match => match[1]), briefingRoles.map(item => item.value));
});

test('the topic field uses a short example and keeps the pilot contract', async () => {
  assert.match(await form(), /<option value="pilot">A scoped decision brief/);
  assert.ok((await form()).includes('for="briefing-message"><span data-field-label>Details</span>'));
  assert.match(await form(), /id="briefing-topic" name="topic" type="text" maxlength="200" placeholder="A claim or paper title"/);
});

const allowed = { intents: briefingIntents.map(item => item.value), roles: briefingRoles.map(item => item.value), topicLimit: briefingLimits.topic };

test('briefingPresets keeps known intent and role values and the topic', () => {
  assert.deepEqual(briefingPresets('?intent=expert-review&role=research&topic=Fe4S4%20benchmark%20record', allowed), { intent: 'expert-review', role: 'research', topic: 'Fe4S4 benchmark record' });
  assert.deepEqual(briefingPresets('intent=correction', allowed), { intent: 'correction' }, 'the leading ? is optional');
});

test('briefingPresets ignores values the form does not offer', () => {
  assert.deepEqual(briefingPresets('?intent=sales&role=admin', allowed), {});
  assert.deepEqual(briefingPresets('?intent=Correction&role=', allowed), {}, 'values match exactly');
  assert.deepEqual(briefingPresets('?intent=correction&role=research', { ...allowed, intents: [], roles: [] }), {}, 'only the lists given count');
  assert.deepEqual(briefingPresets('?name=x&email=a%40b.c&message=hi', allowed), {}, 'other fields are never preset');
});

test('briefingPresets trims the topic, drops control characters and cuts it to the field limit', () => {
  assert.deepEqual(briefingPresets('?topic=%20%20spin%20models%20%20', allowed), { topic: 'spin models' });
  assert.deepEqual(briefingPresets('?topic=a%00b%0Ac%1Bd%7Fe%C2%85f', allowed), { topic: 'abcdef' });
  assert.equal(briefingPresets(`?topic=${'x'.repeat(500)}`, allowed).topic.length, briefingLimits.topic);
  assert.deepEqual(briefingPresets('?topic=abcdef', { ...allowed, topicLimit: 3 }), { topic: 'abc' });
  assert.deepEqual(briefingPresets('?topic=abcdef', { ...allowed, topicLimit: -1 }), { topic: 'abcdef' }, 'an input without maxlength reports -1, which is no limit');
  assert.deepEqual(briefingPresets('?topic=%F0%9F%A7%AA%F0%9F%A7%AA', { ...allowed, topicLimit: 3 }), { topic: '🧪' }, 'a cut never leaves half a character');
});

// The form is usable before its module loads, and a reload restores what was in it.
test('a preset fills only a field the visitor has not touched, by one rule for every field', () => {
  const presets = { intent: 'expert-review', role: 'research', topic: 'Fe4S4 benchmark record' };
  assert.deepEqual(presetsToApply(presets, () => true), presets, 'an untouched form takes every preset');
  assert.deepEqual(presetsToApply(presets, () => false), {}, 'a visitor who already chose a correction and a clinic, and typed a topic, keeps all three');
  assert.deepEqual(presetsToApply(presets, id => id !== 'intent'), { role: 'research', topic: 'Fe4S4 benchmark record' }, 'each field is judged on its own');
  assert.deepEqual(presetsToApply({}, () => true), {}, 'no preset, nothing to apply');
});

test('briefingPresets returns nothing for an empty query or an empty topic', () => {
  assert.deepEqual(briefingPresets('', allowed), {});
  assert.deepEqual(briefingPresets('?', allowed), {});
  assert.deepEqual(briefingPresets('?topic=%20%0A%20', allowed), {});
});

// The enhancer itself, against a small in-memory form that offers only what browser/briefing.mjs
// touches. `intent`, `role` and `topic` are what the form holds when the module starts: what the
// page was built with, what the visitor chose while it loaded, or what a reload restored.
function fixture({ search = '', state = null, intent = 'briefing', role = '', topic = '' } = {}) {
  // Every call that can move the page, in order: which part, which call and with what.
  const moves = [];
  const inert = { addEventListener() {}, setAttribute() {}, removeAttribute() {} };
  const select = (values, built, now) => {
    const options = values.map(value => ({ value, selected: value === now, defaultSelected: value === built }));
    return { ...inert, options, required: true,
      get value() { return options.find(option => option.selected)?.value ?? ''; },
      set value(next) { for (const option of options) option.selected = option.value === next; } };
  };
  const text = value => ({ ...inert, value, defaultValue: '', placeholder: '', required: false, maxLength: briefingLimits.topic, validity: { valid: true } });
  const elements = {
    intent: select(briefingIntents.map(item => item.value), 'briefing', intent),
    role: select(['', ...briefingRoles.map(item => item.value)], '', role),
    name: text(''), email: text(''), organization: text(''), topic: text(topic), message: text(''), website: text(''),
  };
  for (const [id, control] of Object.entries(elements)) control.focus = () => { moves.push({ on: id, call: 'focus' }); };
  const part = () => ({ ...inert, hidden: true, textContent: '', querySelector: part });
  const submit = part();
  const status = { ...part(), scrollIntoView(options) { moves.push({ on: 'status', call: 'scrollIntoView', options, shown: !status.hidden }); } };
  const sent = { ...part(), focus(options) { moves.push({ on: 'confirmation', call: 'focus', options }); } };
  const named = { '[data-briefing-submit]': submit, '[data-briefing-status]': status, '[data-briefing-sent]': sent };
  const listeners = {};
  const form = {
    ...inert, elements, action: '/api/briefing',
    // As the page builds it: the title, the status line, the fields, the button row, then the confirmation.
    children: [{ hidden: false }, status, { hidden: false }, { hidden: false }, sent],
    addEventListener(type, listener) { listeners[type] = listener; },
    scrollIntoView(options) { moves.push({ on: 'form', call: 'scrollIntoView', options, shown: form.children.filter(child => !child.hidden).length }); },
    dataset: { briefingIntents: JSON.stringify(briefingIntents.map(({ value, submit: label, prompt, record }) => ({ value, submit: label, prompt, record: Boolean(record) }))) },
    querySelector: selector => named[selector] ?? part(),
  };
  const history = { state, replaceState(next, _title, url) { assert.equal(url, undefined, 'the address never changes'); this.state = next; } };
  globalThis.window = { location: { search, pathname: '/' }, history };
  const press = () => listeners.submit({ preventDefault() {} });
  return { form, elements, submit, status, sent, moves, press, history };
}
test.after(() => { delete globalThis.window; });

const PRESET_LINK = '?intent=correction&role=research&topic=Fe4S4%20benchmark%20record';
const held = elements => [elements.intent.value, elements.role.value, elements.topic.value];

test('a first visit through a preset link fills the form once and marks the history entry', () => {
  const { form, elements, submit, history } = fixture({ search: PRESET_LINK });
  enhanceBriefingForm(form);
  assert.deepEqual(held(elements), ['correction', 'research', 'Fe4S4 benchmark record']);
  assert.equal(submit.textContent, 'Send correction');
  assert.equal(elements.message.required, true, 'a correction needs its message');
  assert.equal(elements.organization.required, false);
  assert.deepEqual(history.state, { briefingPresets: true });
});

test('a visitor who changed the request type while the module loaded, and came back to the built option, keeps it', () => {
  const { form, elements } = fixture({ search: PRESET_LINK });
  enhanceBriefingForm(form, { touched: new Set(['intent']) });
  assert.equal(elements.intent.value, 'briefing', 'the select shows the option it was built with, but the visitor chose it');
  assert.equal(elements.role.value, 'research', 'a field the visitor left alone still takes its preset');
});

test('a reload of a preset link applies nothing, even to a field restored on its built option', () => {
  const { form, elements, history } = fixture({ search: PRESET_LINK, state: { briefingPresets: true, kept: 1 }, intent: 'briefing', role: 'clinic' });
  enhanceBriefingForm(form);
  assert.deepEqual(held(elements), ['briefing', 'clinic', '']);
  assert.deepEqual(history.state, { briefingPresets: true, kept: 1 }, 'the history entry is left as it was');
});

test('a visitor who typed a topic and cleared it while the module loaded keeps the blank', () => {
  const { form, elements } = fixture({ search: PRESET_LINK });
  enhanceBriefingForm(form, { touched: new Set(['topic']) });
  assert.deepEqual(held(elements), ['correction', 'research', ''], 'the empty topic is the visitor\'s own; the selects they left alone take their presets');
});

// Some browsers clear a form on reload. With nothing restored it is a fresh form.
test('a reload that restored nothing takes the presets again', () => {
  const { form, elements, history } = fixture({ search: PRESET_LINK, state: { briefingPresets: true } });
  enhanceBriefingForm(form);
  assert.deepEqual(held(elements), ['correction', 'research', 'Fe4S4 benchmark record']);
  assert.deepEqual(history.state, { briefingPresets: true });
});

test('a reload that restored only a typed name still keeps the whole form as the visitor left it', () => {
  const { form, elements } = fixture({ search: PRESET_LINK, state: { briefingPresets: true } });
  elements.name.value = 'A. Reader';
  enhanceBriefingForm(form);
  assert.deepEqual(held(elements), ['briefing', '', '']);
});

test('a visit without a preset link changes nothing and writes nothing to the history entry', () => {
  const { form, elements, history } = fixture();
  enhanceBriefingForm(form);
  assert.deepEqual(held(elements), ['briefing', '', '']);
  assert.equal(history.state, null);
});

// A send: the visitor has filled the form and pressed the button, and the handler answers `reply`.
// An Error as the reply is a request that never arrives.
async function send(reply) {
  const made = fixture({ role: 'research' });
  enhanceBriefingForm(made.form);
  made.elements.name.value = 'A. Reader';
  made.elements.email.value = 'reader@example.org';
  made.elements.organization.value = 'Example Lab';
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    if (reply instanceof Error) throw reply;
    return { ok: reply.status < 300, json: async () => reply.body };
  };
  try { await made.press(); } finally { globalThis.fetch = realFetch; }
  return made;
}

// Hiding the fields makes the form far shorter, so a visitor who pressed the button at the foot of
// a long form is left looking below the confirmation: on a phone they saw the footer.
test('an accepted send leaves only the confirmation and brings the page back to it', async () => {
  const { form, sent, moves } = await send({ status: 200, body: { ok: true } });
  assert.deepEqual(form.children.filter(child => !child.hidden), [sent]);
  assert.deepEqual(moves, [
    { on: 'confirmation', call: 'focus', options: { preventScroll: true } },
    // Once the fields are hidden, and only as far as needed: a card already in full view stays put.
    { on: 'form', call: 'scrollIntoView', options: { block: 'nearest' }, shown: 1 },
  ]);
});

// The status line sits at the head of the form, a screen above the button on a phone. When no
// field carries the message, a visitor who never sees the line sees a button that did nothing.
for (const [name, reply, message] of [
  ['a send that never arrives', new TypeError('offline'), 'Could not send your request. Try again in a moment.'],
  ['a send turned away without naming a field', { status: 429, body: { ok: false, error: 'Too many requests. Try again in a few minutes.' } }, 'Too many requests. Try again in a few minutes.'],
  ['a refusal whose field list names no field of the form', { status: 400, body: { ok: false, error: 'Check the highlighted fields.', fieldErrors: {} } }, 'Check the highlighted fields.'],
]) {
  test(`${name} keeps the form and brings its message into view`, async () => {
    const { sent, status, moves } = await send(reply);
    assert.equal(sent.hidden, true, 'no confirmation');
    assert.deepEqual([status.hidden, status.textContent], [false, message]);
    // A hidden line has no place on the page to move to, so it is shown first.
    assert.deepEqual(moves, [{ on: 'status', call: 'scrollIntoView', options: { block: 'nearest' }, shown: true }]);
  });
}

test('a send refused for a field moves to that field and leaves the page there', async () => {
  const { status, moves } = await send({ status: 400, body: { ok: false, error: 'Check the highlighted fields.', fieldErrors: { email: 'Enter a valid work email.' } } });
  assert.deepEqual([status.hidden, status.textContent], [false, 'Check the highlighted fields.']);
  assert.deepEqual(moves, [{ on: 'email', call: 'focus' }], 'the field has its own error line; a second move would take the page away from it');
});
