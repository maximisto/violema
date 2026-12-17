// Synthetic cold-start times in hours. Assume all required workflows are
// eligible and successful, with the same absolute timestamp bounds per run.
export function compareRuns({rival = false, slow = false, uncertain = false} = {}) {
  const runs = [8, 9, 7, 8, 10, 8, 9, 7, 8, slow ? 12 : 9];
  const quantum = Math.max(...runs);
  const classical = rival ? 18 : 24;
  const error = uncertain ? 1 : 0;
  const lower = (classical-error)/(quantum+error);
  const upper = (classical+error)/(quantum-error);
  const pass = lower >= 2;
  const fail = upper < 2;
  const verdict = pass ? 'Passes the speed test' : fail ? 'Misses the speed test' : 'Too close to call';
  let reason;
  if (pass && lower === 2) reason = 'Exactly twice as fast counts under the draft rule.';
  else if (pass) reason = uncertain ? 'Even with ±1 h per run, the lowest possible ratio clears 2×.' : 'Even the slowest quantum run takes less than half the classical time.';
  else if (fail && uncertain) reason = 'Even with ±1 h per run, the highest possible ratio falls short of 2×.';
  else if (fail) reason = 'Quantum finishes first, but it needs to be at least twice as fast.';
  else reason = 'Allowing one hour either way puts the result on both sides of 2×.';
  const ratio = error ? `${lower.toFixed(2)}–${upper.toFixed(2)}×` : `${lower.toFixed(2)}×`;
  return {quantum,classical,runs,error,lower,upper,verdict,reason,ratio};
}
