const root=document.querySelector('#questions');
const one=selector=>root.querySelector(selector);
const all=selector=>Array.from(root.querySelectorAll(selector));
const visits=JSON.parse(one('script[type="application/json"]').textContent);
const rows=all('[data-lane]');
const points=rows.map(row=>Array.from(row.querySelectorAll('button')));
const modes=all('[data-mode]');
const plot=one('.visit-plot');
const [prev,next]=all('.visit-top button');
const compare=one('[data-compare]');
const source=one('[data-source]');
const proof=one('#visit-proof');
const canvas=one('canvas');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const end=visits.length-1;
const finalScan=visits.findLastIndex(v=>v.scan);
const ticks=all('.visit-scale button');
const flare=one('.visit-flare');
let mode=0, index=end, drag=null;

function remember(){
  const hash=`#questions-${root.dataset.measure}-${visits[index].id}`;
  if(location.hash===hash)return;
  // Safari can throttle history writes. The interaction must remain usable.
  try{history.replaceState(history.state,'',hash);}catch{}
}

// The light follows the reported visits. The native controls underneath
// carry the full meaning, including when canvas or animation is unavailable.
function draw(){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const w=canvas.clientWidth, h=canvas.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=w*dpr;
  canvas.height=h*dpr;
  ctx.scale(dpr,dpr);
  const unit=w/visits.length;
  const x=i=>(i+.5)*unit;
  const y=rows.map(row=>row.offsetTop+row.clientHeight/2);
  const colors=['255,170,92','175,119,255'];
  let seed=17;
  function random(){
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  function light(cx,cy,r,rgb,alpha){
    const bloom=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
    bloom.addColorStop(0,`rgba(${rgb},${alpha})`);
    bloom.addColorStop(.28,`rgba(${rgb},${alpha*.31})`);
    bloom.addColorStop(1,`rgba(${rgb},0)`);
    ctx.fillStyle=bloom;
    ctx.fillRect(cx-r,cy-r,r*2,r*2);
  }
  ctx.globalCompositeOperation='lighter';
  ctx.lineWidth=1;
  for(let i=0;i<=end;i++){
    ctx.strokeStyle=i===index?'#daccff45':'#daccff13';
    ctx.beginPath();ctx.moveTo(x(i),y[0]-24);ctx.lineTo(x(i),y[1]+35);ctx.stroke();
  }
  for(const [lane,cy] of y.entries()){
    const rgb=colors[lane];
    const last=lane?finalScan:end;
    const height=Math.min(45,unit*.56);
    ctx.globalAlpha=mode===lane?1:.64;
    if(lane){
      ctx.setLineDash([3,6]);
      ctx.strokeStyle='#d8baff80';
      ctx.beginPath();ctx.moveTo(x(last),cy);ctx.lineTo(x(end),cy);ctx.stroke();
      ctx.setLineDash([]);
    }
    // Each strand returns to the same centre at a measurement.
    for(let i=0;i<last;i++){
      const a=x(i), b=x(i+1);
      const twist=.68+.32*Math.cos(i*2);
      for(let j=0;j<90;j++){
        const offset=height*(random()-.5)*2;
        const right=height*(random()-.5)*.48+offset*Math.sin(i*1.9+1.5);
        ctx.strokeStyle=`rgba(${rgb},${.035+random()*.16})`;
        ctx.lineWidth=.3+random()*.65;
        ctx.beginPath();
        ctx.moveTo(a,cy+(random()-.5)*5);
        ctx.bezierCurveTo(a+unit*.34,cy+offset*twist,b-unit*.4,cy+right,b,cy+(random()-.5)*4);
        ctx.stroke();
        const t=random(), spread=Math.sin(t*Math.PI);
        ctx.fillStyle=`rgba(${rgb},${random()*.6})`;
        const size=random()*1.65;
        ctx.fillRect(a+unit*t,cy+(random()-.5)*height*spread*2.2,size,size);
      }
    }
    for(let i=0;i<=last;i++){
      light(x(i),cy,unit*.95,rgb,.26);
      light(x(i),cy,unit*.25,rgb,.72);
    }
    if(lane===mode)light(x(index),cy,unit*1.16,rgb,.34);
  }
}

function select(lane,i,{focus=false,update=true}={}){
  mode=lane;
  index=Math.max(0,Math.min(end,i));
  const visit=visits[index], gap=mode===1&&!visit.scan;
  root.dataset.measure=mode?'scans':'reports';
  root.dataset.gap=String(gap);
  modes.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===mode)));
  points.forEach((row,n)=>row.forEach((point,k)=>{
    const on=n===mode&&k===index;
    point.tabIndex=on?0:-1;
    point.setAttribute('aria-pressed',String(on));
  }));
  prev.disabled=index===0;
  next.disabled=index===end;
  one('.visit-top strong').textContent=visit.label;
  ticks.forEach((tick,k)=>{
    tick.tabIndex=k===index?0:-1;
    tick.setAttribute('aria-pressed',String(k===index));
  });
  const question=one('.visit-prompt h2');
  question.firstChild.nodeValue=mode?'Were there scans ':'What did they ask ';
  question.querySelector('em').textContent=visit.when+'?';
  one('.visit-answer span').textContent=question.textContent+' ';
  one('.visit-answer strong').textContent=mode?(gap?'No scan reported':'Brain scans reported'):'Self-reports collected';
  const imaging=index===0
    ? 'The first of two imaging sessions used functional MRI to record brain activity before participants took psilocybin.'
    : 'The team repeated functional MRI on the dosing day. This was the last imaging session the paper describes.';
  one('.visit-answer p').textContent=!mode?visit.answer:gap
    ? 'The last scan the paper reports was on dosing day. '+(index===end?'A survey can’t tell us whether a change on scans lasted a year.':'The team collected self-reports at this follow-up.')
    : imaging;
  compare.textContent=gap?'← Show the last scan':mode&&index===finalScan?'Check one year →':mode?'Compare self-reports →':'Compare brain scans →';
  one('#visit-proof h3').textContent=(mode?'Imaging sessions':'Survey schedule')+' · '+visit.label;
  one('#visit-proof p').textContent=!mode?visit.evidence:gap?
    'The study design describes two imaging sessions, at baseline and on the dosing day. Table 2 lists a follow-up at this time for self-reports.':
    'Both sessions included functional MRI and EEG. Researchers could compare baseline with dosing day. These scans can’t show how long a change lasted.';
  const citations=one('.visit-citations');
  citations.prepend(citations.querySelector(mode?'a[href$="#Sec4"]':'a[href$="#Tab2"]'));
  if(focus)points[mode][index].focus({preventScroll:true});
  if(update&&!drag?.active)remember();
  draw();
  if(update&&!drag?.active)illuminate();
}

// Stop at the last documented scan even when the reader asks about a later date.
function illuminate(){
  flare.getAnimations().forEach(animation=>animation.cancel());
  if(reduce.matches)return;
  const row=rows[mode];
  const step=row.clientWidth/visits.length;
  const stop=mode?Math.min(index,finalScan):index;
  const duration=240+75*stop;
  flare.style.top=(row.offsetTop+row.clientHeight/2)+'px';
  const at=i=>`translateX(${step*(i+.5)}px)`;
  flare.animate([
    {transform:at(0),opacity:0},
    {transform:at(stop*.08),opacity:1,offset:.1},
    {transform:at(stop),opacity:1,offset:.84},
    {transform:at(stop),opacity:0}
  ],{duration});
  const point=points[mode][index];
  point.getAnimations().forEach(animation=>animation.cancel());
  point.animate([{transform:'scale(.82)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{delay:duration*.65,duration:340,easing:'ease-out'});
}

modes.forEach((button,n)=>button.onclick=()=>select(n,index));
// Keep keyboard focus on the plot when an end stop disables its arrow.
prev.onclick=()=>select(mode,index-1,{focus:index===1&&document.activeElement===prev});
next.onclick=()=>select(mode,index+1,{focus:index===end-1&&document.activeElement===next});
compare.onclick=()=>{
  if(mode&&index>finalScan)select(1,finalScan);
  else if(mode&&index===finalScan)select(1,end);
  else select(1-mode,index);
};
ticks.forEach((tick,i)=>tick.onclick=()=>select(mode,i));
points.forEach((row,n)=>row.forEach((point,i)=>point.onclick=()=>select(n,i)));
// Scrub horizontally while keeping vertical scrolling and pinch zoom native.
plot.onpointerdown=event=>{
  if(!event.isPrimary||event.button!==0)return;
  const lane=event.target.closest('[data-lane]');
  drag={x:event.clientX,id:event.pointerId,lane:lane?Number(lane.dataset.lane):mode};
};
function finishDrag(event){
  if(!drag||event.pointerId!==drag.id)return;
  const moved=drag.active;
  drag=null;
  if(moved){
    remember();
    illuminate();
  }
}
plot.onpointermove=event=>{
  if(drag?.id!==event.pointerId)return;
  if(event.buttons===0)return finishDrag(event);
  if(!drag.active){
    if(Math.abs(event.clientX-drag.x)<9)return;
    plot.setPointerCapture(event.pointerId);
    drag.active=true;
  }
  const box=plot.getBoundingClientRect();
  const i=Math.max(0,Math.min(end,Math.floor((event.clientX-box.left)/box.width*visits.length)));
  if(i!==index||drag.lane!==mode)select(drag.lane,i);
};
// A mouse can leave the plot before passing the drag threshold. On iOS
// implicit capture on a child is released when the plot takes over.
window.addEventListener('pointerup',finishDrag);
window.addEventListener('pointercancel',finishDrag);
plot.onlostpointercapture=event=>{
  if(event.target===plot)finishDrag(event);
};
plot.onkeydown=event=>{
  if(event.metaKey||event.altKey||event.ctrlKey||event.shiftKey)return;
  const options={ArrowLeft:[mode,index-1],ArrowRight:[mode,index+1],ArrowUp:[0,index],ArrowDown:[1,index],Home:[mode,0],End:[mode,end]};
  if(!Object.hasOwn(options,event.key))return;
  event.preventDefault();
  const dateKey=ticks.includes(event.target)&&!['ArrowUp','ArrowDown'].includes(event.key);
  select(...options[event.key],{focus:!dateKey});
  if(dateKey)ticks[index].focus({preventScroll:true});
};
source.onclick=()=>{
  proof.hidden=!proof.hidden;
  source.setAttribute('aria-expanded',String(!proof.hidden));
  source.querySelector('span').textContent=proof.hidden?'+':'−';
  const behavior=reduce.matches?'instant':'smooth';
  if(!proof.hidden)proof.scrollIntoView({block:'nearest',behavior});
  else if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start',behavior});
};

function restore(){
  const [,measure,id]=/^#questions-(scans|reports)-([a-z]+)$/.exec(location.hash)||[];
  const i=visits.findIndex(visit=>visit.id===id);
  const linked=i>=0;
  select(linked&&measure==='scans'?1:0,linked?i:end,{update:false});
  if(linked||location.hash==='#questions'){
    const anchor=location.hash;
    const align=()=>{
      if(location.hash===anchor)root.scrollIntoView({block:'start'});
    };
    align();
    // The browser restores scroll and the cover reflows as its fonts load.
    // Finish aligning a deep link in the first frame after both have settled.
    const settled=()=>document.fonts.ready.then(()=>requestAnimationFrame(align));
    if(document.readyState==='complete')settled();
    else addEventListener('load',settled,{once:true});
  }
}
one('.visit-static').hidden=true;
one('.visit-stage').hidden=false;
restore();
addEventListener('hashchange',()=>{
  if(location.hash.startsWith('#questions'))restore();
});
new ResizeObserver(draw).observe(plot);
const entrance=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
    illuminate();
    entrance.disconnect();
  }
},{threshold:.65});
entrance.observe(plot);
