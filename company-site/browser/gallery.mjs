import { historyFor, saveRow, storageKey } from './questions.mjs';
import { escapeHTML as e } from './render.mjs';

function mountArt(root) {
  const slides=[...root.querySelectorAll('.plate-slide')];
  const links=[...root.querySelectorAll('.plate-nav a')];
  function show(){
    const active=slides.find(s=>s.id===location.hash.slice(1))||slides[0];
    slides.forEach(s=>s.hidden=s!==active);
    links.forEach(a=>a.setAttribute('aria-current',String(a.hash==='#'+active.id)));
  }
  for(const slide of slides){
    slide.querySelector('.pin-tabs').hidden=false;
    for(const pin of slide.querySelectorAll('.pin')){
      pin.hidden=false;
      pin.style.left=pin.dataset.x+'%';
      pin.style.top=pin.dataset.y+'%';
    }
    const highlight=index=>{
      slide.querySelectorAll('[data-point]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.point)===index)));
      slide.querySelectorAll('[data-note]').forEach((note,j)=>note.hidden=j!==index);
    };
    highlight(0);
    slide.addEventListener('click',event=>{
      const point=event.target.closest('[data-point]');
      if(point)highlight(Number(point.dataset.point));
    });
  }
  links.forEach(a=>a.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(location.hash!==a.hash)history.pushState(null,'',a.hash);
    show();
  }));
  window.addEventListener('hashchange',show);
  show();
}

function mountTimeline(root){
  const rail=root.querySelector('.ticks');
  const ticks=[...rail.children];
  const events=[...root.querySelectorAll('.event')];
  const stepper=root.querySelector('.stepper');
  const [back,next]=stepper.querySelectorAll('button');
  let current=0;
  function select(i){
    current=Math.min(events.length-1,Math.max(0,i));
    ticks.forEach((t,j)=>t.setAttribute('aria-pressed',String(j===current)));
    events.forEach((item,j)=>item.hidden=j!==current);
    stepper.querySelector('output').textContent=(current+1)+' / '+events.length;
    back.disabled=!current;
    next.disabled=current===events.length-1;
    const tick=ticks[current];
    rail.scrollLeft=tick.offsetLeft+(tick.clientWidth-rail.clientWidth)/2;
  }
  ticks.forEach((t,i)=>t.addEventListener('click',()=>select(i)));
  rail.addEventListener('keydown',event=>{
    const i={ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:ticks.length-1}[event.key];
    if(i===undefined)return;
    event.preventDefault();
    select(i);
    ticks[current].focus({preventScroll:true});
  });
  rail.hidden=false;
  stepper.hidden=false;
  back.onclick=()=>select(current-1);
  next.onclick=()=>select(current+1);
  select(0);
  return {events,select};
}

function mountReview(form,id){
  const key='violema:review:v1:'+id;
  const status=form.querySelector('[role=status]');
  const note=form.querySelector('textarea');
  const error='Browser storage unavailable. Copy your note before leaving.';
  try {note.value=localStorage.getItem(key)||'';}catch{status.textContent=error;}
  form.onsubmit=event=>{
    event.preventDefault();
    try {
      localStorage.setItem(key,note.value);
      status.textContent='Saved privately.';
    }catch{status.textContent=error;}
  };
  form.querySelector('[data-clear]').onclick=()=>{
    if(!note.value||!window.confirm('Delete this private review?'))return;
    try {
      localStorage.removeItem(key);
      note.value='';
      status.textContent='Note deleted.';
    }catch{status.textContent=error;}
  };
  note.oninput=()=>status.textContent='Unsaved changes';
}

function mountJournal(root,id,timeline){
  const form=root.querySelector('[data-forecast]');
  const input=form.querySelector('input');
  const status=form.querySelector('[role=status]');
  const log=root.querySelector('[data-log]');
  const reason=form.querySelector('#reason');
  const attached=form.querySelector('[data-attached]');
  let milestone;
  function attach(value){
    milestone=value;
    attached.hidden=!value;
    attached.querySelector('span').textContent=value||'';
    status.textContent='';
  }
  attached.querySelector('button').onclick=()=>attach();
  timeline.events.forEach(item=>{
    item.querySelector('[data-use-event]').onclick=()=>attach(item.dataset.milestone);
  });
  function eventLink(row){
    if(!row.milestone)return '';
    const i=timeline.events.findIndex(item=>item.dataset.milestone===row.milestone);
    return i===-1?'':`<br><a href="#timeline" data-return="${i}">Revisit event ↑</a>`;
  }
  log.addEventListener('click',event=>{
    const link=event.target.closest('[data-return]');
    if(link)timeline.select(Number(link.dataset.return));
  });
  function draw(){
    const rows=historyFor(id);
    if(!rows.length){
      log.innerHTML='<h3>No estimates yet</h3><p>Save your first probability here or try a scenario in the lab.</p>';
      return;
    }
    const points=rows.map(({p},i)=>[rows.length===1?160:8+304*i/(rows.length-1),110-p]);
    const change=rows.length>1?rows.at(-1).p-rows.at(-2).p:null;
    log.innerHTML=`<h3>${rows.at(-1).p}% <small>${change===null?'First estimate':(change>0?'+':'')+change+' pp since last'}</small></h3>
      <svg viewBox="0 0 320 120" aria-hidden="true">
        <path d="M0 10H320 M0 60H320 M0 110H320" stroke="#494058" stroke-dasharray="3 5"/>
        <polyline fill="none" stroke="#c7a1ff" stroke-width="2" points="${points.join(' ')}"/>
        ${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#ffd192"/>`).join('')}
      </svg>
      <ol>${rows.reverse().map(r=>`<li><strong>${r.p}%</strong> · ${e(new Date(r.date).toLocaleString())}<br>${typeof r.scenario==='string'?e(r.scenario):'Personal estimate'}${eventLink(r)}</li>`).join('')}</ol>`;
  }
  form.onsubmit=event=>{
    event.preventDefault();
    try{
      const summary=[milestone,reason.value.trim()].filter(Boolean).join(' · ')||'Personal estimate';
      saveRow(id,input.valueAsNumber,summary,milestone);
      reason.value='';
      attach();
      status.textContent='Saved in this browser.';
      input.value='';
      draw();
    }catch{status.textContent='Storage unavailable. This forecast was not saved.';}
  };
  input.oninput=()=>status.textContent='';
  window.addEventListener('storage',event=>{if(!event.key||event.key===storageKey(id))draw();});
  window.addEventListener('pageshow',draw);
  draw();
}

const art=document.querySelector('[data-art]');
if(art)mountArt(art);
const record=document.querySelector('[data-record]');
if(record){
  const timeline=mountTimeline(record);
  mountJournal(record,record.dataset.record,timeline);
  mountReview(record.querySelector('[data-review]'),record.dataset.record);
  record.querySelectorAll('[data-forecast],[data-private],[data-use-event]').forEach(el=>el.hidden=false);
}
