// One rule for each inference. A later visit extends a cohort, never its count.
// The second trial is an explicit hypothetical with separately enrolled participants.
export const base = Object.freeze({ primary:true, outcomes:true, visit:false, independent:false, result:'pending' });

export function interpret({ primary, outcomes, visit, independent, result }) {
  const original = primary || outcomes;
  const reports = Number(primary) + Number(outcomes);
  const groups = Number(original) + Number(independent);
  const hypothetical = independent || (visit && original);
  const unit = groups===1 ? 'trial' : 'trials';
  let evidence = reports === 2 ? 'Two papers, one trial' : reports === 1 ? 'One report retained' : 'No reports selected';
  let basis = reports === 2 ? 'The second paper adds patient-reported outcomes from the original trial.' :
    primary ? 'Only the original trial report is in view.' :
    outcomes ? 'The outcome paper describes the same trial. Its primary report is out of view.' :
    'Removing the reports hides the evidence. It cannot disprove the finding.';
  let judgment = original ? 'No independent repeat' : 'No basis to judge';
  let limit = original ? 'These participants were enrolled once. Another publication cannot establish replication.' : 'Restore a source to inspect what was measured.';
  let action = original ? 'Ask for a new cohort' : 'Recover the record';
  let next = original ? 'If replication is the goal, look for separately recruited participants.' : 'Start with the primary paper and its trial registration.';
  if (visit && original) {
    judgment='Duration is a new question';
    limit='A later visit adds time with the same people. It does not add another trial.';
    action='Check who returned';
    next='Look for missing visits, further treatment and a comparable control group.';
  }
  if (independent) {
    evidence = original ? 'Two separate trials' : 'One simulated trial';
    basis = original ? `The ${reports===2?'two papers share one cohort':'selected paper covers one cohort'}. A hypothetical trial adds separately enrolled participants.` : 'The original papers are excluded. Only the hypothetical trial remains.';
    judgment = original ? 'A repeat is possible' : 'Nothing to compare';
    limit = original ? 'Independent enrollment alone tells us nothing about agreement.' : 'A replication judgment requires the first result too.';
    action = original ? 'Compare the outcomes' : 'Restore the first trial';
    next = original ? 'Set a hypothetical result above. Assume matching populations, measures and timing.' : 'Bring back the primary paper before comparing results.';
    if (original && result!=='pending') {
      if (!primary) {
        judgment = 'Primary report missing';
        limit = 'The patient-reported outcomes cannot stand in for the original primary comparison.';
        action = 'Restore the primary report';
        next = 'Compare the same outcome and visit in both trials before judging agreement.';
      } else if (result==='agrees') {
        judgment='Results align in this case';
        limit='Two independent trials now agree on a matched outcome in this simulation.';
        action='Check precision and bias';
        next='Inspect effect sizes, uncertainty and missing data before relying on that agreement.';
      } else {
        judgment='Results conflict';
        limit='The matched outcome differs in the simulated trial. Two studies do not settle the disagreement.';
        action='Investigate the difference';
        next='Compare protocols, study populations and uncertainty before funding a third test.';
      }
    }
    if (visit && original) next+=' The added visit still needs a separate duration check.';
  }
  return {reports,groups,unit,hypothetical, evidence,basis,judgment,limit,action,next};
}
