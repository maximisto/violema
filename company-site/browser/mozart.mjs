const stage=document.querySelector('#claim');
const get=s=>stage.querySelector(s);
const list=s=>Array.from(stage.querySelectorAll(s));
const {phrases,answers,cuts}=JSON.parse(get('script[type="application/json"]').textContent);
const words=list('[data-word]');
const checks=list('[data-check]');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const score=get('canvas');
const rewrite=get('[data-rewrite]');
const proof=get('#moz-proof');
const toggle=get('[data-proof]');
const sound=get('[data-sound]');
const theatre=get('dialog');
const video=get('video');
const play=get('[data-play]');
const hashes=['claim','claim-babies','claim-intelligence','claim-babies-intelligence','claim-month','claim-babies-month','claim-intelligence-month','claim-headline'];
let state=0;
const gap=i=>Boolean(state&(1<<i));

function animate(node,frames,duration){
  if(reduced.matches||!node.animate)return;
  node.getAnimations().filter(a=>!a.transitionProperty).forEach(a=>a.cancel());
  node.animate(frames,{duration,easing:'cubic-bezier(.2,.7,.25,1)'});
}

// Five staff lines. Each disputed phrase cuts its own string bundle at the
// corresponding marker. The beam is a reading cue, never an effect size.
const ctx=score.getContext('2d');
let frame;
function strike(changed){
  cancelAnimationFrame(frame);
  if(reduced.matches||!ctx)return draw();
  const started=performance.now();
  // A single, damped vibration. Stop drawing as soon as the score settles.
  function tick(now){
    const t=Math.min(1,Math.max(0,(now-started)/1050));
    draw(changed,t);
    if(t<1)frame=requestAnimationFrame(tick);
  }
  tick(started);
}
function draw(changed=0,t=1){
  if(!ctx||!score.clientWidth)return;
  const ratio=Math.min(2,window.devicePixelRatio||1);
  const w=score.clientWidth,h=score.clientHeight;
  const width=Math.round(w*ratio),height=Math.round(h*ratio);
  if(score.width!==width||score.height!==height){
    score.width=width;score.height=height;
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation='lighter';
  const cell=w/3;
  const amp=h*.335;
  let seed=91;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<3;i++){
    const off=gap(i);
    const moving=Boolean(changed&(1<<i));
    const strength=moving?(1-t)**2:0;
    const swing=Math.sin(6*Math.PI*t)*strength;
    const tint=off?'255,161,86':'184,125,255';
    const center=cell*(i+.5);
    const split=Math.min(26,cell*.135);
    const follow=moving?1-(1-Math.min(1,t*2.6))**3:1;
    const empty=split*(off?follow:1-follow);
    for(const d of [-1,1]){
      const x=center+d*empty;
      const end=center+d*cell/2;
      const gradient=ctx.createLinearGradient(x,0,end,0);
      gradient.addColorStop(0,`rgba(${tint},.65)`);
      gradient.addColorStop(1,'rgba(180,128,252,.16)');
      ctx.strokeStyle=gradient;
      for(let j=0;j<46;j++){
        const phase=rand()*2-1;
        const weight=(j%5-2)*h*.047;
        const crest=amp*(phase*(1+.55*swing)+.32*swing);
        const speed=rand();
        ctx.lineWidth=.35+rand()*.75;
        ctx.globalAlpha=j<5?.96:.13+rand()*.32+strength*.20;
        ctx.beginPath();
        ctx.moveTo(x,h/2+phase*2+crest*.48*empty/split);
        ctx.bezierCurveTo(x+d*cell*.18,h/2+crest*1.65,end-d*cell*.15,h/2-crest*(i===1?.88:.45),end,h/2+weight);
        ctx.stroke();
        const dust=(rand()+speed*(1-strength))%1;
        ctx.fillStyle=`rgba(${tint},.85)`;
        ctx.beginPath();
        ctx.arc(x+(end-x)*dust,h/2+(rand()-.5)*h*(1-dust*.6),rand()*1.38,0,Math.PI*2);
        ctx.fill();
      }
    }
    // Twin sparks travel away from the edited word's marker.
    if(strength){
      ctx.globalAlpha=1-t;
      for(const d of [-1,1]){
        const x=center+d*(empty+(cell/2-empty)*(1-strength));
        const spark=ctx.createRadialGradient(x,h/2,0,x,h/2,18);
        spark.addColorStop(0,'#fff');
        spark.addColorStop(.18,`rgba(${tint},.9)`);
        spark.addColorStop(1,`rgba(${tint},0)`);
        ctx.fillStyle=spark;
        ctx.fillRect(x-18,h/2-18,36,36);
      }
    }
    ctx.globalAlpha=1;
    const r=h*.48;
    const glow=ctx.createRadialGradient(center,h/2,0,center,h/2,r);
    glow.addColorStop(0,`rgba(${tint},${off?.25:.95})`);
    glow.addColorStop(.36,`rgba(${tint},${off?.07:.29})`);
    glow.addColorStop(1,`rgba(${tint},0)`);
    ctx.fillStyle=glow;
    ctx.fillRect(center-r,0,2*r,h);
  }
}

// The reader can opt in to an original D major motif. The film always plays
// its own soundtrack and uses the device's native audio controls.
const Audio=window.AudioContext||window.webkitAudioContext;
let audio;
function chime(which){
  if(!audio||audio.state!=='running'||theatre.open)return;
  const notes=[293.66,369.99,440];
  notes.forEach((pitch,i)=>{
    if(which!==undefined&&i!==which)return;
    const start=audio.currentTime+.01+(which===undefined?i*.12:0);
    const freq=gap(i)?pitch/2:pitch;
    const length=gap(i)?.42:1.65;
    for(const [mult,level] of [[1,.10],[2.003,.032],[3.004,.012],[4.009,.005]]){
      const voice=audio.createOscillator();
      const envelope=audio.createGain();
      voice.frequency.value=freq*mult;
      envelope.gain.setValueAtTime(.0001,start);
      envelope.gain.exponentialRampToValueAtTime(level,start+.009);
      envelope.gain.exponentialRampToValueAtTime(.0001,start+length/Math.sqrt(mult));
      voice.connect(envelope).connect(audio.destination);
      voice.start(start);voice.stop(start+length+.03);
    }
  });
}
sound.hidden=!Audio;
function silence(){
  audio?.close().catch(()=>{});
  audio=null;
  sound.setAttribute('aria-pressed','false');
  sound.querySelector('span').textContent='Sound off';
}
sound.onclick=async()=>{
  if(audio)return silence();
  try{
    const instance=audio=new Audio();
    await instance.resume();
    if(instance!==audio)return;
    sound.setAttribute('aria-pressed','true');
    sound.querySelector('span').textContent='Sound on';
    chime();
    strike(7);
    animate(get('[data-shot=music]'),[
      {opacity:0,transform:'scale(1.02)'},{opacity:.94,offset:.23},{opacity:0,transform:'scale(1.14)'}
    ],1650);
  }catch{silence();sound.hidden=true;}
};

function show(next,part,{write=true}={}){
  const previous=state;
  state=next;
  const shot=part?phrases[part].image:gap(0)?'babies':'students';
  get('[data-shot=music]').getAnimations?.().forEach(a=>a.cancel());
  const current=get('.moz-shots .current');
  const image=get(`[data-shot="${shot}"]`);
  current.classList.remove('current');
  image.classList.add('current');
  stage.dataset.shot=shot;
  words.forEach((word,i)=>{
    const pair=phrases[i],out=gap(i);
    const value=pair.words[Number(out)];
    const span=word.querySelector('span');
    span.textContent=value;
    word.setAttribute('aria-label',value+'. Change to '+pair.words[Number(!out)]);
    word.dataset.gap=checks[i].dataset.gap=String(out);
    checks[i].querySelector('strong').textContent=out?pair.gap:pair.fact;
    if((previous^state)&(1<<i)){
      animate(span,[{opacity:.1,transform:'translateY(.3em)'},{opacity:1,transform:'none'}],480);
      animate(checks[i].firstElementChild,[{scale:.6},{scale:1.45,offset:.42},{scale:1}],660);
    }
  });
  const question=get('.moz-copy h2');
  get('.moz-result .visually-hidden').textContent=question.textContent+' ';
  get('.moz-result h3').textContent=state?'Not tested in this study':'What the study found';
  get('.moz-result p').textContent=answers[state];
  rewrite.textContent=state?'Restore the study ↶':'Try a broader claim →';
  if(write)strike(previous^state);
  else draw();
  if(write){
    if(location.hash!=='#'+hashes[state]){
      try{history.replaceState(history.state,'','#'+hashes[state]);}catch{}
    }
    chime(state===0?undefined:part);
    animate(get('.moz-result [role=status]'),[{opacity:.48},{opacity:1}],460);
  }
}
words.forEach((word,i)=>word.onclick=()=>show(state^(1<<i),i));
rewrite.onclick=()=>show(state?0:7);
toggle.onclick=()=>{
  proof.hidden=!proof.hidden;
  toggle.setAttribute('aria-expanded',String(!proof.hidden));
  toggle.querySelector('span').textContent=proof.hidden?'+':'−';
  const behavior=reduced.matches?'instant':'smooth';
  if(!proof.hidden)proof.scrollIntoView({block:'nearest',behavior});
  else stage.scrollIntoView({block:'start',behavior});
};

function align(){
  stage.scrollIntoView({block:'start'});
}
function restore(){
  const which=hashes.indexOf(location.hash.slice(1));
  if(which<0)return;
  show(which,undefined,{write:false});
  align();
  const target=location.hash;
  document.fonts.ready.then(()=>requestAnimationFrame(()=>{if(location.hash===target)align();}));
}
addEventListener('hashchange',restore);

// Set a single source during the reader's tap so the record never preloads
// either MP4. Finishing the film invites a rewrite, closing it preserves a draft.
play.onclick=()=>{
  if(!theatre.showModal){location.href=play.dataset.fallback;return;}
  const portrait=matchMedia('(max-width: 640px) and (orientation: portrait)').matches;
  const cut=portrait?cuts.vertical:cuts.wide;
  theatre.dataset.cut=portrait?'vertical':'wide';
  video.poster=cut.poster;
  if(video.getAttribute('src')!==cut.src)video.src=cut.src;
  if(video.ended)video.currentTime=0;
  theatre.showModal();
  video.play().catch(()=>{ /* The native play control remains available. */ });
};
get('[data-return]').onclick=()=>theatre.close();
theatre.addEventListener('close',()=>video.pause());
video.onended=()=>{
  if(!theatre.open)return;
  theatre.close();
  proof.hidden=true;
  toggle.setAttribute('aria-expanded','false');
  toggle.querySelector('span').textContent='+';
  show(7);
  align();
  words[0].focus({preventScroll:true});
};
window.addEventListener('pagehide',()=>{silence();video.pause();});
get('[data-plain]').hidden=true;
get('.moz-body').hidden=false;
show(0,undefined,{write:false});
restore();
new ResizeObserver(()=>draw()).observe(score);
