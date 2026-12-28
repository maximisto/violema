// Fictional handouts. A job receipt can never verify the contents of a copy.
export const fresh = () => ({
  rooms: ['Maple', 'Cedar'].map((name, i) => ({
    name,
    width: i === 0 ? 71.1 : 61,
    attempts: 0,
    stage: 'pending',
    reading: null,
    proof: null,
  })),
  history: [],
});
export const complete = (state) => state.rooms.every((r) => r.stage === 'verified');
export const clock = (time) =>
  new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
export function apply(state, event) {
  if (!Array.isArray(event)) return false;
  const [action, i, time] = event;
  const r = state.rooms[i];
  if (!r || ![0, 1].includes(i) || !Number.isSafeInteger(time) || !Number.isFinite(new Date(time).valueOf()))
    return false;
  let msg;
  if (action === 'open') {
    r.reading = { time, width: r.width, attempt: r.attempts };
    msg = 'Opened as a student · H2 · ' + r.width + ' cm greatest width.';
  } else if (action === 'repair' && r.stage === 'hold') {
    r.attempts++;
    // In the optional replay, one job succeeds while the old copy persists.
    r.width = r.retry ? 71.1 : 61;
    r.retry = false;
    r.stage = 'pending';
    r.reading = null;
    r.proof = null;
    msg = 'Replacement ' + r.attempts + ' saved. Reopen to check the delivered width.';
  } else if (action === 'reopen' && complete(state) && i === 0) {
    Object.assign(r, { width: 71.1, reading: null, proof: null, stage: 'pending', attempts: 0, retry: true });
    msg = 'Maple check reopened. Cedar remains verified.';
  } else if ((action === 'verify' || action === 'hold') && r.reading && r.stage === 'pending') {
    if (r.reading.attempt !== r.attempts || (r.reading.width === 61) !== (action === 'verify')) return false;
    r.stage = action === 'verify' ? 'verified' : 'hold';
    r.proof = r.reading;
    msg =
      (action === 'verify' ? 'Verified' : 'Held for repair') +
      ' · H2 · ' +
      r.proof.width +
      ' cm from the student copy opened at ' +
      clock(r.proof.time) +
      '.';
  } else return false;
  state.history.push({ time, room: r.name, msg });
  return true;
}
