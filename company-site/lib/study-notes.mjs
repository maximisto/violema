// Editorial context for a specific record. These sources never enter the frozen
// claim graph or change which papers can be weighted in the Evidence Lab.
const preprintAuthors=[
  'Leonardo Novelli','Devon Stoliker','Tamrin Barta','Matthew D. Greaves',
  'Sidhant Chopra','James Jackson','Jessica Kwee','Martin L. Williams','Adeel Razi'
];

export const studyNotes={
  'c-psiconnect':{
    updated:'2026-12-16',
    heading:'PsiConnect',
    sourcesHeading:'PsiConnect papers by Leonardo Novelli and colleagues',
    sourcesIntro:'The 2025 preprint and 2026 data descriptor cover the same study.',
    updateTitle:'What the one-year follow-up measured',
    updateText:'The study team collected follow-up questionnaires. See the survey schedule in Table 2 of the 2026 data descriptor.',
    tableLabel:'Novelli et al., Table 2',
    title:'PsiConnect psilocybin study by Novelli et al.',
    question:'What did researchers measure one year after psilocybin?',
    answer:'The 2026 Scientific Data report describes scans at baseline and on the dosing day. The one-year follow-up used questionnaires. The report does not establish a lasting change on brain scans.',
    summary:'Leonardo Novelli and colleagues used questionnaires at one year. Compare the 2025 PsiConnect preprint and 2026 Scientific Data paper on psilocybin.',
    table:'https://www.nature.com/articles/s41597-026-07312-1/tables/2',
    original:'psiconnect-2025',
    preprintAuthors,
    paper:{
      id:'psiconnect-2026',label:'Novelli 2026',year:2026,published:'2026-05-21',
      title:'PsiConnect: Multimodal Neuroimaging of Context-Dependent Brain and Behaviour Dynamics under Psilocybin',
      venue:'Scientific Data',doi:'10.1038/s41597-026-07312-1',
      href:'https://doi.org/10.1038/s41597-026-07312-1',
      pubmed:'https://pubmed.ncbi.nlm.nih.gov/42168232/',
      authors:[...preprintAuthors.slice(0,7),'James C. Pang',...preprintAuthors.slice(7)]
    }
  }
};

export const furtherReading={
  'c-psiconnect':{claim:'c-reviews-follow-up',label:'How often do psilocybin studies include follow-up scans?'},
  'c-reviews-follow-up':{claim:'c-psiconnect',label:'PsiConnect and the difference between follow-up surveys and brain scans'}
};
