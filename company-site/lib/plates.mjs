// Interpretive drawings. Coordinates locate details in the illustrations only.
export const plates = {
  health: {
    claim:'c-trd-single-dose', name:'One cohort', headline:'Two reports, one trial',
    intro:'Two papers report results from the same 233 participants. The second adds patient perspectives. It cannot establish independent replication.',
    alt:'A face made of violet beads meeting three luminous strands.',
    points:[
      [24,28,'Three arms','The three strands stand for the groups in the trial. Researchers assigned 79, 75 and 79 people to the 25 mg, 10 mg and 1 mg arms, respectively.','Goodwin et al. · 2022','https://pubmed.ncbi.nlm.nih.gov/36322843/'],
      [69,44,'One trial','The face stands for all 233 participants. A later report described patient perspectives from the same trial. It adds an outcome without adding an independent sample.','Patient reports · 2023','https://pubmed.ncbi.nlm.nih.gov/36740140/']
    ],
    context:['A broader review','A systematic review of depression trials found that the way symptoms were measured mattered. It also raised questions about expectations and bias. Its scope extends beyond this trial.','BMJ · 2024','https://www.bmj.com/content/385/bmj-2023-078084']
  },
  life: {
    claim:'c-healthy-hippocampus', name:'In synchrony', headline:'A quieter connection',
    intro:'Most changes in brain activity faded. An exploratory analysis in six people suggested weaker hippocampal connectivity for up to three weeks.',
    alt:'A translucent brain woven from violet threads with glowing junctions.',
    points:[
      [23,46,'Shared rhythms','The threads stand for correlations in activity across brain regions. The study used repeated functional MRI scans in seven healthy people. The drawing shows no individual scan or anatomical wiring.','Siegel et al. · 2024','https://www.nature.com/articles/s41586-024-07624-5'],
      [76,40,'After the acute effects','The bright points call attention to a question. Would the hippocampus and the default mode network still be less synchronized weeks later? Six people contributed to this exploratory finding. The dots do not locate those regions.','Study findings · Nature','https://www.nature.com/articles/s41586-024-07624-5']
    ],
    context:['A separate sample','Lyons and colleagues found little persistent functional change at one month. That broader result leaves a narrower, region-specific question open.','Lyons et al. · 2026','https://pubmed.ncbi.nlm.nih.gov/42086570/']
  },
  computing: {
    claim:'fe4s4-protocol', name:'Eight corners', headline:'The Fe₄S₄ benchmark',
    intro:'What would it take to show a quantum advantage? Start by asking both teams to solve the same iron–sulfur problem on a fixed budget.',
    alt:'Four amber and four violet spheres at alternating corners of a cube inside a translucent envelope.',
    points:[
      [33,35,'Alternating corners','Amber represents iron and violet represents sulfur. Four of each occupy alternating corners of a cubane-like core. The drawing leaves out the surrounding ligands.','Iron–sulfur structures','https://pmc.ncbi.nlm.nih.gov/articles/PMC3780430/'],
      [63,61,'The limits of a cube','Real clusters can distort. The glowing shell is an artistic device. The benchmark specifies a calculation, and only a completed comparison could establish performance.','Structural distortions','https://pmc.ncbi.nlm.nih.gov/articles/PMC6333285/']
    ],
    context:['Structural context','Published structural work explains why an ideal cube is a simplification. The proposed computational budget and decision rule still need independent scrutiny.','Read the structural analysis','https://pmc.ncbi.nlm.nih.gov/articles/PMC6333285/']
  },
  education: {
    claim:'music-transfer', name:'An echo in law', headline:'The Mozart effect',
    intro:'Does classical music make babies smarter? The original study tested 36 college students. It measured immediate spatial performance, with no babies and no delayed test.',
    alt:'The strings of a golden violin unfurl into violet waves and a fan of paper.',
    points:[
      [68,38,'The music','The violin is a visual metaphor for classical music. Students actually heard Mozart’s K. 448 for two pianos before completing spatial tasks.','Rauscher et al. · 1993','https://doi.org/10.1038/365611a0'],
      [22,55,'The paper trail','The waves turn into pages as an idea moves from the lab into public policy. Florida’s 1998 bill included classical music in early childhood programs. Legislation cannot establish a learning effect.','Florida Senate · 1998','https://www.flsenate.gov/Session/Bill/1998/660/BillText/er/HTML']
    ],
    context:['A test of specificity','Pietschnig and colleagues found little evidence that Mozart had a special advantage over other music. Their synthesis concerned spatial performance. A lasting infant benefit remains a separate question.','Meta-analysis · 2010','https://doi.org/10.1016/j.intell.2010.03.001']
  }
};

// Editorial alternatives, never attributed to authors or presented as equal in weight.
export const readings = {
  'c-healthy-absent':['A transient response','Functional changes may fade as subjective benefits persist.','A narrower effect','A broad summary may miss lasting changes in particular connections.'],
  'c-patients-integration':['Treatment response','Greater integration might track how symptoms improve.','Change over time','Support, timing or other shared experiences could also explain a shift from baseline.'],
  'c-patients-duration':['A lasting shift','A difference weeks later could indicate persistent change.','An isolated snapshot','Two observations cannot show whether integration stayed elevated between scans.'],
  'c-mouse-mechanism':['A circuit mechanism','The altered inputs may help explain changes in behavior.','A parallel response','Changes in the circuit and behavior could arise together without one causing the other.'],
  'c-mouse-window':['A learning window','The mouse task may detect renewed sensitivity to social reward.','A task-specific response','A different setting or measure may change the result. General learning could be unaffected.'],
  'c-window-myth':['A shared process','Different observations might reflect a common period of plasticity.','Different clocks','Spines, learning and brain activity could each have their own time course across species.'],
  'c-healthy-hippocampus':['A lasting local effect','One connection might stay weaker even after broader patterns return to baseline.','A chance finding','With six people and an exploratory analysis, the connection may stand out only in this sample.'],
  'c-trd-single-dose':['A treatment effect','The difference at three weeks may reflect a genuine short-term benefit at the higher dose.','Expectations matter','Participants may infer their assignment. Expectations could influence ratings in both reports.'],
  'c-rct-escitalopram':['A missed difference','A small trial might miss a real difference on the primary measure.','A secondary signal','With many secondary measures, some apparent advantages may arise by chance.'],
  'c-mouse-spines-persist':['Stable remodeling','Some newly formed spines might persist in the sampled region.','A local effect','A change in sampled neurons might tell us little about function across the brain.'],
  'c-same-program':['Converging measures','Different analyses of one group can illuminate related outcomes.','Shared uncertainty','The same participants can carry the same biases across papers. Count independent samples separately.'],
  'c-psiconnect':['Longer observation','Repeated measures could reveal a pattern shorter studies missed.','Incomplete follow-up','The participants who return may differ systematically from those who leave.'],
  'c-healthy-sv2a':['Little change','The PET result could reflect stable synaptic density at one week.','Limited sensitivity','A subtle or localized change may fall below the sensitivity of the measure.'],
  'c-healthy-fst-dynamics':['A different signal','A measure of dynamics could capture patterns an average misses.','Model dependence','A different analysis of the same volunteers may reflect modeling choices.'],
  'c-healthy-low-dose-week':['A cumulative effect','Repeated exposures could leave a measurable shift after a week.','A time effect','Repeated scans and familiarity could explain change in an uncontrolled sample.'],
  'c-cluster-headache-week':['A linked response','Changes in connectivity might track attack frequency.','Shared fluctuation','Symptoms and imaging measures may vary together over time for other reasons.'],
  'c-patients-music-fmri':['A specific response','Activity during music may reflect a shift in emotional processing.','Task familiarity','Repeated listening or changes in mood could shape the scan.'],
  'c-reviews-follow-up':['A consistent gap','Reviews may converge on a shortage of long follow-up studies.','Overlapping inputs','Similar search windows and shared datasets can make two reviews look more independent than they are.'],
  'c-rat-months-function':['Persistence','The rat behavior may reflect a sustained response.','Behavioral specificity','One behavioral measure may change without a broader lasting effect.'],
  'c-rat-metabolism-week':['A metabolic response','The scan may detect a delayed shift in metabolism.','Baseline variation','A comparison with the same animals at baseline may include ordinary change over time.'],
  'c-mouse-synapse-month-null':['A limited effect','The measured difference may be negligible at one month.','An unresolved effect','Uncertainty around the estimate may still allow a meaningful difference.'],
  'c-adolescent-repeated':['Developmental sensitivity','The findings could arise from a common response during adolescence.','Distinct outcomes','Different species, schedules and measures could account for the apparent pattern.'],
  'c-clinical-follow-up':['Durable improvement','Symptom differences might persist beyond the last scan.','Follow-up bias','Later care and selective follow-up could change the observed symptom pattern.'],
  'psychdoc-primary':['A common signal','The pooled estimate may capture a treatment effect shared across trials.','Variation across trials','Different designs and populations could make the average a poor guide for any one setting.'],
  'psychdoc-subgroup':['A subgroup response','The five trials could reflect a distinct effect in this population.','A fragile contrast','A few influential trials could drive the apparent subgroup difference.'],
  'psychdoc-prediction':['Transfer to a new trial','A closely matched setting could yield a result near the pooled estimate.','Wider uncertainty','Variation between trials can place a future result far from a well-estimated mean.'],
  'fe4s4-protocol':['A fair comparison','A fixed problem and budget could expose a genuine computational advantage.','A moving baseline','A weak classical comparator could make an apparent win disappear when methods improve.'],
  'music-transfer':['Something about Mozart','Features of the sonata might briefly help with a particular spatial task. That would still leave infant learning untested.','Something about listening','Enjoyment or alertness might explain a similar lift after other music. The pooled evidence gives this reading more weight.']
};
