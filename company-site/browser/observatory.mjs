import {claims,papers,industries} from './collections.mjs';
import { base, interpret } from './chain.mjs';
import { createPortrait } from './portrait.mjs';
import { byClaim, trialId, criterion, project, readSelection, saveRow } from './questions.mjs';
import { escapeHTML as e, sourceURL } from './render.mjs';
import { revisions } from './evidence-map-render.mjs';

const root=document.querySelector('.observatory');
const find=selector=>root.querySelector(selector);
const all=selector=>root.querySelectorAll(selector);
const draw=createPortrait(find('canvas'));
const tour=find('[data-tour]');
const chooser=find('[data-choose]');
const stack=find('.source-stack');
const heading=find('#example-title');
const original={buttons:stack.innerHTML,heading:heading.innerHTML,lead:find('.obs-lead').textContent};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const drafts=new Map();
const option=name=>find('[data-'+name+']');
const table=claims.map(c=>byClaim.get(c.id));
for(const [field,name] of industries){
  const group=document.createElement('optgroup');
  group.label=name;
  claims.forEach((c,i)=>{if(c.field===field)group.append(new Option((i+1)+'. '+table[i].title,c.id));});
  chooser.append(group);
}
const initial=()=>({...base,prior:50,factor:2,direction:0,weights:{},excluded:[]});
let q,claim,sources,state,trial,timer;
const active=()=>sources.filter(p=>!state.excluded.includes(p.id));
const key=()=>trial?[state.primary,state.outcomes].join('-'):active().map(p=>p.id).join('|');
const record=()=>state.weights[key()]||0;
const resultNames=['conflicts','pending','agrees'];
const steps=[
  {primary:true,outcomes:false},{},{visit:true},{independent:true},{independent:true,result:'conflicts'}
];
function stop(){
  clearTimeout(timer);
  tour.textContent='▶  Play the story';
  timer=undefined;
}
function advance(i){
  state={...initial(),...steps[i]};
  drafts.set(q.claim,state);
  paint();
  if(i===steps.length-1){stop();return;}
  tour.textContent='Ⅱ  Stop · '+(i+1)+' / '+steps.length;
  timer=setTimeout(()=>advance(i+1),4600);
}
function open(id){
  stop();
  q=byClaim.get(id)||byClaim.get(trialId);
  trial=q.claim===trialId;
  claim=claims.find(c=>c.id===q.claim);
  sources=claim.sourceIds.map(id=>papers.find(p=>p.id===id));
  state=drafts.get(q.claim)||initial();
  drafts.set(q.claim,state);
  chooser.value=q.claim;
  option('position').textContent='Record '+(table.indexOf(q)+1)+' / '+claims.length;
  heading.innerHTML=trial?original.heading:'<em>'+e(q.title)+'</em>';
  find('.obs-lead').textContent=trial?original.lead:q.question;
  tour.hidden=!trial;
  option('trial').hidden=!trial;
  option('signal-options').hidden=trial;
  option('original-links').hidden=!trial;
  option('original-links').open=false;
  find('.lab-citation').hidden=false;
  find('.lab-citation summary').textContent=claim.number?'Read the archived claim':'Read the record';
  option('open-claim').textContent='Open scientific record ↗';
  option('position').title=industries.get(claim.field);
  find('.lab-citation').open=false;
  find('.lab-citation div').innerHTML=(revisions[q.claim]?'<p><b>December 4 revision</b> · '+e(revisions[q.claim])+'</p>':'')+
    '<p>'+e(claim.scope||'October 24, 2026')+' · '+e(claim.text)+'</p>'+
    sources.map((p,i)=>`<a href="${p.path||sourceURL(p.href)}">${String.fromCharCode(i+65)} · ${e(p.label)} ↗</a>`).join(' &nbsp; ')+
    (trial?'<p>The additional 2023 patient report is linked under Inspect the sources.</p>':'');
  stack.innerHTML=trial?original.buttons:sources.map((p,i)=>`<button data-paper="${e(p.id)}" aria-label="${String.fromCharCode(i+65)} · ${e(p.label)}"><span class="source-icon">${String.fromCharCode(i+65)}</span><span>${e(p.label)}</span><i></i></button>`).join('');
  const labels=trial?['Primary report','Patient outcomes']:sources.map(p=>p.label);
  find('[data-paper-key]').innerHTML=labels.map((label,i)=>`<span><b>${String.fromCharCode(i+65)}</b> ${e(label)}</span>`).join('');
  stack.classList.toggle('many',!trial&&sources.length>2);
  stack.classList.toggle('six',!trial&&sources.length>4);
  find('#future-title').textContent=q.question;
  option('rule').textContent=criterion(q);
  option('journal').href='?entry='+q.id+'#atlas';
  option('open-claim').href='/library/'+q.claim+'/';
  option('prior').value=state.prior;
  option('factor').value=state.factor;
  paint();
}
function projection(){
  const {prior,factor,direction}=state;
  const model=project({prior,factor,record:record(),direction});
  const {start,archive,high,low,end}=model;
  option('start').textContent=option('before').textContent=start+'%';
  option('after').textContent=end+'%';
  option('change').textContent=(end>start?'+':'')+(end-start)+' pts';
  option('mini').textContent=start===end?end+'% · No shift':start+'% → '+end+'%';
  option('weight').value=record();
  const count=trial?Number(state.primary)+Number(state.outcomes):active().length;
  option('weight').disabled=count===0;
  option('mid').textContent=count+(count===1?' source':' sources')+' · '+archive+'%';
  option('direction').value=direction;
  const y=p=>116-p*1.04;
  const branch=p=>`M220 ${y(archive)} C320 ${y(archive)} 328 ${y(p)} 428 ${y(p)}`;
  option('forks').setAttribute('d',branch(high)+branch(low));
  const path=option('curve');
  const line=`M12 ${y(start)} C112 ${y(start)} 120 ${y(archive)} 220 ${y(archive)} `+branch(end);
  if(path.getAttribute('d')!==line){
    path.setAttribute('d',line);
    if(!reduced.matches) path.animate([{strokeDasharray:'510',strokeDashoffset:510},{strokeDasharray:'510',strokeDashoffset:0}],{duration:460});
  }
  all('.trajectory circle').forEach((circle,i)=>circle.setAttribute('cy',y([start,archive,end][i])));
  const effect=v=>v===0?'no shift':(v===1?'×':'÷')+factor;
  option('explanation').textContent='Illustration only · Selected set '+effect(record())+' · Simulated signal '+effect(direction)+'. '+
    (trial&&state.independent&&!state.primary?'Restore the primary report for a matched comparison. ':
      trial&&state.visit?'A later visit adds no independent evidence. ':'')+
    'With this record, a signal for yes gives '+high+'%, and one for no gives '+low+'%.';
  find('.forecast-actions [role=status]').textContent='';
  option('keep').disabled=false;
  return model;
}
function paint(){
  if(trial)state.direction=state.independent&&state.primary?resultNames.indexOf(state.result)-1:0;
  const r=trial?interpret(state):readSelection(q,active(),sources.length,state.direction);
  all('[data-paper],[data-add]').forEach(button=>{
    const name=button.dataset.paper||button.dataset.add;
    if(!trial&&button.dataset.add)return;
    button.setAttribute('aria-pressed',trial?!!state[name]:!state.excluded.includes(name));
    button.disabled=name==='visit'&&!r.reports;
    if(name==='visit')button.title=r.reports?'':'Select a published report first';
  });
  all('[data-vote]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.vote===state.direction));
  option('result-label').hidden=!trial||!state.independent;
  option('result').value=state.result;
  option('mode').textContent=r.hypothetical?'Hypothetical scenario':r.reports===(trial?2:sources.length)?(claim.number?'Published evidence':'Selected record'):'Filtered evidence';
  option('signal').hidden=!r.hypothetical;
  option('signal').textContent=r.judgment;
  root.dataset.scenario=r.hypothetical?'simulation':'published';
  option('total').textContent=String(r.groups).padStart(2,'0');
  option('unit').textContent=r.unit;
  all('[data-read]').forEach(node=>{
    const value=r[node.dataset.read];
    if(value===node.textContent)return;
    node.textContent=value;
    if(!reduced.matches)node.animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:400});
  });
  draw({...state,...r,general:!trial,independent:trial?state.independent:!!state.direction,result:resultNames[state.direction+1]});
  projection();
  option('direction').disabled=trial&&!state.primary;
}

function navigate(id){
  const url=new URL(location.href);
  url.searchParams.delete('entry');
  url.searchParams.set('claim',id);
  url.hash='example';
  history.pushState(null,'',url);
  open(id);
}
// Preserve the visitor's draft while stopping any automatic tour before the film hands over.
export function openFilmTrial() {
  if (q.claim === trialId && location.hash === '#example') stop();
  else navigate(trialId);
}
function follow(){
  const id=new URLSearchParams(location.search).get('claim');
  if(id!==q?.claim && (id||location.hash==='#example'))open(id);
}
all('[data-enhance]').forEach(n=>n.hidden=false);
chooser.addEventListener('change',()=>navigate(chooser.value));
root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button===tour){if(timer===undefined)advance(0);else stop();return;}
  stop();
  if(button.matches('[data-prev],[data-next]')){
    const i=chooser.selectedIndex+(button.hasAttribute('data-next')?1:-1);
    navigate(chooser.options[(i+table.length)%table.length].value);
    return;
  }
  if(button===option('reset')){drafts.delete(q.claim);open(q.claim);return;}
  if(button===option('keep')){
    const status=find('.forecast-actions [role=status]');
    try {
      const selected=trial?[state.primary?'Goodwin 2022':'',state.outcomes?'Patient report 2023':''].filter(Boolean):active().map(p=>p.label);
      const {start,archive,end}=projection();
      const summary=(selected.join(', ')||'No selected sources')+(trial&&state.visit?' + later visit':'')+
        ' · '+start+'% → '+archive+'% → '+end+'% · odds factor '+state.factor+
        ' · '+(state.direction>0?'simulated yes':state.direction<0?'simulated no':'no directional signal');
      saveRow(q.id,end,summary);
      button.disabled=true;
      status.textContent='Saved in this browser';
    } catch {status.textContent='Storage unavailable. Scenario not saved.';}
    return;
  }
  if(button.hasAttribute('data-vote'))state.direction=+button.dataset.vote;
  else if(trial){
    const name=button.dataset.paper||button.dataset.add;
    if(!name)return;
    state[name]=!state[name];
    if(!state.primary&&!state.outcomes)state.visit=false;
    if(!state.independent)state.result='pending';
  } else {
    const id=button.dataset.paper;
    if(!id)return;
    state.excluded=state.excluded.includes(id)?state.excluded.filter(v=>v!==id):state.excluded.concat(id);
  }
  paint();
});
option('result').addEventListener('change',event=>{stop();state.result=event.target.value;paint();});
option('direction').addEventListener('change',event=>{
  stop();
  state.direction=+event.target.value;
  if(trial){
    state.independent=!!state.direction;
    state.result=resultNames[state.direction+1];
  }
  paint();
});
option('weight').addEventListener('change',event=>{stop();state.weights[key()]=+event.target.value;projection();});
for(const name of ['factor','prior'])option(name).addEventListener('input',event=>{stop();state[name]=+event.target.value;projection();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()}).observe(root);
window.addEventListener('popstate',follow);
window.addEventListener('labopen',event=>{if(event.detail!==q.claim)open(event.detail);});
open(new URLSearchParams(location.search).get('claim'));
