// The clinical claims PsychDoc.AI also shows as a question the reader can change. Both sites use the same claim ids.
// The ?ask= value is defined in PsychDoc's lib/ask/trials.ts. If a page there does not know it, it opens on its own question.
const page='https://psychdoc.ai/questions/';
export const clinicalQuestions={
  'c-trd-single-dose':page+'psilocybin-treatment-resistant-depression?ask=trd.25mg.1mg.3w#ask',
  'c-rct-escitalopram':page+'psilocybin-treatment-resistant-depression?ask=mdd.2x25mg.escitalopram.6w#ask',
  'c-clinical-follow-up':page+'psilocybin-depression-follow-up?ask=mdd.2x25mg.escitalopram.6m#ask'
};
