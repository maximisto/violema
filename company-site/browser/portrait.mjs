// A procedural, decorative study of the Violema profile. All counts, controls
// and inferences live in the HTML. No point or strand represents a participant.
const tau = 2*Math.PI;
function randomSequence(seed) {
  return () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
}
const violet='#ac83ff', ice='#d8cfff', copper='#ffab71', gold='#ffd6ac';
function glow(c,x,y,r,color,alpha=1) {
  const fade=c.createRadialGradient(x,y,0,x,y,r);
  fade.addColorStop(0,color);fade.addColorStop(.19,color+'87');fade.addColorStop(1,color+'00');
  c.globalAlpha=alpha;c.fillStyle=fade;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;
}
function line(c,path,color,width=1,alpha=1) {
  c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=alpha;c.stroke(path);c.globalAlpha=1;
}
function dot(c,x,y,r,color,alpha=1) {
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.globalAlpha=alpha;c.fill();c.globalAlpha=1;
}
function orbit(c,x,y,r,h,tilt,color,alpha,dash=[]) {
  const p=new Path2D();p.ellipse(x,y,r,h,tilt,0,tau);
  c.setLineDash(dash);line(c,p,color,.84,alpha);c.setLineDash([]);
}
function bezier([a,b,d,e],t){
  const u=1-t;
  return [0,1].map(i=>u*u*u*a[i]+3*t*u*u*b[i]+3*t*t*u*d[i]+t*t*t*e[i]);
}
function curve(points) {
  const p=new Path2D();p.moveTo(...points[0]);p.bezierCurveTo(...points[1],...points[2],...points[3]);return p;
}

function portrait(c,rng) {
  // Coordinates are relative to the centre of the orbital field.
  glow(c,-30,-28,174,'#7d32f0',.45);
  glow(c,79,9,103,'#de754e',.22);
  orbit(c,0,0,153,153,0,violet,.36,[1,5]);
  orbit(c,0,0,145,145,0,ice,.2);
  orbit(c,0,0,184,65,-.58,copper,.38);
  orbit(c,0,0,175,90,.74,ice,.18);
  for(let i=0;i<72;i++) {
    const a=i*tau/72,r=i%6?151:157;
    const p=new Path2D();p.moveTo(147*Math.cos(a),147*Math.sin(a));p.lineTo(r*Math.cos(a),r*Math.sin(a));
    line(c,p,ice,.7,i%6 ? .2 : .6);
  }
  const profile=new Path2D('M-98 117 Q-72 92 -69 69 C-68 25 -121 15 -109 -52 C-100 -119 -16 -151 51 -111 C82 -93 88 -56 87 -36 Q87 -29 82 -21 Q80 -16 89 -4 L104 14 Q108 21 96 22 L88 24 Q86 29 90 33 Q92 38 81 41 Q92 47 85 51 Q78 54 80 61 C88 85 63 80 39 78 Q17 79 24 113 L36 141 C15 137 -61 113 -98 117Z');
  c.save();c.clip(profile);
  const g=c.createLinearGradient(-103,-50,105,0);
  g.addColorStop(0,'#392563');g.addColorStop(.5,'#201937');g.addColorStop(.92,'#382442');g.addColorStop(1,'#ae674a');
  c.fillStyle=g;c.fillRect(-120,-150,242,305);
  glow(c,46,-36,103,'#aa6bac',.43);
  glow(c,16,40,93,'#6551ef',.42);
  const nodes=[];
  for(let i=0;i<3550;i++){
    const x=rng()*224-113, y=rng()*287-137;
    const color=x>42?gold:rng()<.45?violet:ice;
    const shine=Math.sin(.037*x-.026*y+1.26*Math.sin(.04*y));
    dot(c,x,y,rng()*.82+.14,color,(.3+.2*shine)*rng()+.07);
    if(i%8===0)nodes.push([x,y,color]);
  }
  nodes.forEach(([x,y,col],i)=>{
    for(let j=i+1;j<nodes.length;j++){
      const [a,b]=nodes[j];
      if((x-a)**2+(y-b)**2>395) continue;
      const p=new Path2D();p.moveTo(x,y);p.lineTo(a,b);line(c,p,col,.62,rng()*.45+.08);
    }
    dot(c,x,y,.45+rng()*1.17,col,.73);
    if(i%10===0)glow(c,x,y,6,col,.7);
  });
  for(let j=0;j<23;j++){
    const p=new Path2D(`M${100-3*j} -100 Q${26-4*j} -42 ${65-2*j} 4 T${25-j*3} 140`);
    line(c,p,ice,.56,.15);
  }
  c.restore();
  c.shadowBlur=9;c.shadowColor=copper;
  line(c,profile,gold,1.36,.96);c.shadowBlur=0;
  // Threads sweep back from the brow and dissolve into discrete points.
  c.save();c.globalCompositeOperation='lighter';
  for(let strand=0;strand<148;strand++){
    const v=strand/147,k=rng(),bias=5*Math.sin(v*41);
    const path=[[69-v*96,-77+v*117+bias],[-24,-186+245*v],[-47-88*k,68-200*Math.cos(v*4.85)+bias],[-149-104*k,-109+225*v+19*Math.sin(v*13)]];
    const color=v<.19?ice:v>.81?copper:v>.56?'#a644c7':'#835cff';
    line(c,curve(path),color,.34+k*.7,.052+.105*k);
    for(let j=0;j<39;j++){
      const s=rng(),[x,y]=bezier(path,s);
      dot(c,x,y+(rng()-.5)*4,.17+rng()*.68,color,.25+rng()*.43);
    }
    if(strand%9===0){
      const [x,y]=path[3];dot(c,x,y,1.9,color,.8);glow(c,x,y,9,color,.52);
      orbit(c,x,y,3.8,3.8,0,color,.63);
    }
  }
  c.restore();
  // The inner eye and the rim are the brightest details.
  const eye=new Path2D('M39 -13 Q53 -30 76 -18 Q57 -4 39 -13Z');
  c.fillStyle='#16112e';c.fill(eye);line(c,eye,gold,.85,.86);
  line(c,new Path2D('M32 -31 Q55 -44 76 -30 M52 42 Q69 37 82 41 M70 19 Q76 16 85 21'),gold,.95,.77);
  line(c,new Path2D('M-28 7 C-48 -38 -72 14 -38 32 Q-27 34 -28 17'),ice,.8,.78);
  for(const [x,y,r,col] of [[61,-17,4,gold],[-29,-88,2.5,ice],[-112,62,2,violet],[87,-35,1.7,copper],[19,90,2,ice],[99,15,1.6,gold],[-126,-71,2,ice]]){
    glow(c,x,y,r*7,col,.77);dot(c,x,y,r,'#fffbef');
  }
}

// The incoming particles use the real plotted curves, including changes of size and claim.
const geometry = new WeakMap();
export const portraitGeometry = canvas => geometry.get(canvas);

export function createPortrait(canvas) {
  const c=canvas.getContext('2d');
  if(!c)return ()=>{};
  const stage=canvas.parentElement, still=document.createElement('canvas');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let state, paths=[], visible=false, raf=0, last=0, start=0, W,H,scale,center,hub;
  // Reuse the rendered field when a swipe takes it out of view and back.
  // Only a new evidence state or layout needs the full procedural drawing.
  let dirty=true;
  function invalidate(){
    dirty=true;
    if(visible)render();
  }
  function render(){
    if(!state||!canvas.clientWidth) return;
    if(!dirty && W===canvas.clientWidth && H===canvas.clientHeight) {
      if(visible)restart();
      return;
    }
    dirty=false;
    const rng=randomSequence(7103);
    W=canvas.clientWidth; H=canvas.clientHeight;
    const ratio=Math.min(2,devicePixelRatio||1);
    const ctx=still.getContext('2d');
    for (const bitmap of [still,canvas]){bitmap.width=Math.round(W*ratio);bitmap.height=Math.round(H*ratio);}
    ctx.scale(ratio,ratio);
    const mobile=matchMedia('(max-width: 670px)').matches;
    scale=Math.min(H/358,W/(mobile?530:1050));
    center=[W*(mobile ? .456 : .506),H*.49];
    const rect=canvas.getBoundingClientRect();
    function pos(node,edge=false) {
      const b=node.getBoundingClientRect();
      return [b.left-rect.left+(edge?b.width:b.width/2),b.top-rect.top+b.height/2];
    }
    hub=pos(stage.querySelector('.obs-tally'));
    paths=[];
    for(let i=0;i<W*H/420;i++) {
      const x=rng()*W,y=rng()*H;
      dot(ctx,x,y,rng()**3*1.05+.18,rng()<.3?gold:ice,.12+rng()*.54);
    }
    const [x,y]=center;
    const colors=[violet,copper];
    for(const [i,button] of [...stage.querySelectorAll('[data-paper]')].entries()){
      const from=pos(button,true),active=button.getAttribute('aria-pressed')==='true',col=colors[i%2];
      const offset=Math.min(80,Math.max(-80,(from[1]-y)/scale*.58));
      const end=[x-92*scale,y+offset*scale];
      const path=[from,[from[0]+(x-from[0])*.28,from[1]],[x-210*scale,end[1]+offset*1.4*scale],end];
      const p=curve(path);
      if(!active){ctx.setLineDash([3,7]);line(ctx,p,col,1,.26);ctx.setLineDash([]);continue;}
      for(let j=0;j<36;j++){
        const arc=path.map(pt=>[...pt]);
        arc[1][1]+=scale*(rng()-.5)*96;
        arc[2][1]+=scale*(rng()-.5)*129;
        line(ctx,curve(arc),col,.75,rng()*.28);
      }
      line(ctx,p,col,1.25,.98);
      glow(ctx,...from,25,col,.65);paths.push({path,col});
    }
    const endColor=!state.independent?ice:!state.primary?gold:state.result==='conflicts'?'#ff9779':state.result==='agrees'?'#7cedd3':gold;
    if(state.reports){
      const end=[x+61*scale,y-17*scale];
      for(let n=0;n<(state.visit?2:1);n++){
        const path=[end,[x+177*scale,y+(n?77:-78)*scale],[hub[0]-105*scale,hub[1]+(n?-80:52)*scale],hub];
        for(let j=0;j<42;j++){
          const arc=path.map(pt=>[...pt]);
          arc[1][1]+=scale*(rng()-.5)*122;arc[2][1]+=scale*(rng()-.5)*110;
          line(ctx,curve(arc),n?copper:ice,.65,rng()*.27);
        }
        line(ctx,curve(path),n?copper:ice,1,.97);paths.push({path,col:n?copper:ice});
      }
    }
    if(state.independent){
      const source=[hub[0]-scale*79,Math.max(24,hub[1]-scale*124)];
      const path=[source,[hub[0]+scale*17,source[1]-scale*30],[hub[0]+scale*88,y-99*scale],hub];
      glow(ctx,...source,26,endColor,.7);dot(ctx,...source,3.5,gold);
      orbit(ctx,...source,8,8,0,endColor,.9);
      line(ctx,curve(path),endColor,1.5,.9);paths.push({path,col:endColor});
      ctx.fillStyle=endColor;ctx.font='600 '+(mobile?11:14)+'px system-ui';ctx.textAlign='center';ctx.fillText(state.general?'+ Signal':'+ Trial',source[0],source[1]-13);
    }
    const radius=stage.querySelector('.obs-tally').clientWidth/2;
    glow(ctx,...hub,radius*1.85,endColor,.22);
    for(let i=0;i<3;i++)orbit(ctx,...hub,radius+5+i*7,radius+5+i*7,0,endColor,i===0 ? .7 : .32,i===1?[1,4]:[]);
    if(state.independent)orbit(ctx,...hub,radius*1.55,radius*.82,-.68,endColor,.72);
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    if(!state.reports)ctx.globalAlpha=.28;
    portrait(ctx,rng);ctx.restore();
    if(!state.reports) {
      ctx.fillStyle='#09081999';ctx.beginPath();ctx.ellipse(x,y,142*scale,145*scale,0,0,tau);ctx.fill();
    }
    geometry.set(canvas,{paths,center,scale,hub,radius});
    if(visible)restart();
    else c.drawImage(still,0,0);
  }
  function restart(){
    start=performance.now();last=0;cancelAnimationFrame(raf);frame(start);
  }
  function frame(now){
    const t=(now-start)*.001;
    if(!visible||document.hidden)return;
    const motion=!reduce.matches&&t<4.8;
    if(motion)raf=requestAnimationFrame(frame);
    if(motion&&now-last<33)return;
    last=now;
    c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(still,0,0);
    if(!motion)return;
    c.save();c.scale(canvas.width/W,canvas.height/H);
    const opacity=Math.min(1,(4.8-t)*1.7);
    for(const {path,col} of paths){
      for(let j=0;j<2;j++){
        const u=(t*.39+j*.5)%1;
        const pt=bezier(path,u);
        const a=opacity*Math.sin(Math.PI*u);
        glow(c,...pt,17*scale,col,a);dot(c,...pt,2.3*scale,'#ffffff',a);
      }
    }
    c.translate(...center);c.scale(scale,scale);
    for(let n=0;n<3;n++) {
      const angle=n*2+t*.62;
      const pt=[145*Math.sin(angle),145*Math.cos(angle)];
      glow(c,...pt,12,ice,opacity*.7);dot(c,...pt,2,gold,opacity);
    }
    c.restore();
  }
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)render();else cancelAnimationFrame(raf);
  },{rootMargin:'80px'}).observe(stage);
  // Prime the first still before the lights enter the viewport.
  const prepare=new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){
      prepare.disconnect();
      if(!visible)render();
    }
  },{rootMargin:'1450px 0px'});
  prepare.observe(stage);
  new ResizeObserver(invalidate).observe(canvas);
  reduce.addEventListener('change',invalidate);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)invalidate()});
  return next=>{state=next;invalidate()};
}
