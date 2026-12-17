import { CLUSTER } from './fe4s4-figures.mjs';

const tau = Math.PI * 2;
const {sin,cos,abs,hypot,exp,max} = Math;
const colors = ['#ad8aff','#ffae5c'];
const core = CLUSTER.atoms.slice(0,8);
const edges = CLUSTER.bonds.filter(([a,b]) => a < 8 && b < 8);

function haze(ctx,x,y,r,color) {
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
}

// Shade two reusable sphere textures with studio strip lights and a fine brushed surface.
function material(iron) {
  const stamp=document.createElement('canvas');
  const n=192;
  stamp.width=stamp.height=n;
  const c=stamp.getContext('2d');
  const data=c.createImageData(n,n);
  const base=iron?[96,73,164]:[199,92,21];
  for (let i=0;i<n*n;i++) {
    const x=2*(i%n+.5)/n-1,y=2*(Math.floor(i/n)+.5)/n-1;
    if(x*x+y*y>=1) continue;
    const z=Math.sqrt(1-x*x-y*y);
    const shine=exp(-((x+.38)**2*16+(y+.52)**2*40));
    const band=exp(-((y+.42-.24*x+.44*x*x)**2)*150);
    const rim=(1-z)**2;
    const grain=sin(823*x+257*y+sin(x*1400)*12)*6;
    const light=.18+.85*max(0,-y*.87-x*.31+z*.27)+.22*sin(y*6+x*2)**4;
    const blue=max(0,-x+.1*y)**7, fire=max(0,x+.25*y)**9;
    for(let k=0;k<3;k++){
      data.data[4*i+k]=base[k]*light + 217*shine + 70*band +
        [155,164,205][k]*rim + [116,97,253][k]*blue + [263,170,90][k]*fire + grain;
    }
    data.data[4*i+3]=255;
  }
  c.putImageData(data,0,0);
  return stamp;
}

function molecule(ctx,unit,angle) {
  const tilt=.33+.13*sin(angle);
  const atoms=core.map(({el,p:[x,y,z]})=>{
    const u=x*cos(angle)-z*sin(angle), v=z*cos(angle)+x*sin(angle);
    const yy=y*cos(tilt)-v*sin(tilt), depth=v*cos(tilt)+y*sin(tilt);
    const scale=unit*(1+depth*.036);
    return {x:(u*.97-yy*.24)*scale,y:(yy*.97+u*.24)*scale,z:depth,r:(el==='Fe' ? .61 : .53)*scale,el};
  });
  const parts=atoms.map(a=>({z:a.z,draw(){
    const {x,y,r,el}=a;
    haze(ctx,x,y,r*1.53,el==='Fe'?'#8e79ff69':'#ff962e57');
    ctx.drawImage(textures[el],x-r,y-r,r*2,r*2);
  }}));
  for(const [a,b] of edges) {
    const A=atoms[a],B=atoms[b];
    parts.push({z:(A.z+B.z)/2,draw(){
      const dx=B.x-A.x,dy=B.y-A.y,len=hypot(dx,dy),r=unit*.098;
      ctx.save();ctx.translate(A.x,A.y);ctx.rotate(Math.atan2(dy,dx));
      const g=ctx.createLinearGradient(0,-r,0,r);
      ['#e3cdf3','#56426b','#998bab','#fff6ec','#836579','#28253d','#bc9bae'].forEach((tone,i)=>g.addColorStop(i/6,tone));
      ctx.fillStyle=g;ctx.fillRect(0,-r,len,r*2);ctx.restore();
    }});
  }
  parts.sort((a,b)=>a.z-b.z).forEach(p=>p.draw());
}

const textures={Fe:material(true), S:material(false)};

export function orbit(canvas) {
  const ctx=canvas.getContext('2d');
  const sky=document.createElement('canvas');
  let w,h,rx,ry,unit,scale;
  function resize() {
    w=canvas.clientWidth;h=canvas.clientHeight;
    if (!w||!h) return;
    scale=Math.min(2,devicePixelRatio||1);
    sky.width=canvas.width=Math.round(w*scale);
    sky.height=canvas.height=Math.round(h*scale);
    rx=Math.min(w*(matchMedia('(max-width:760px)').matches ? .416 : .292),h*1.15);
    ry=Math.min(rx*.415,h*.32);
    unit=Math.min(ry*.34,h*.115);
    const c=sky.getContext('2d');
    c.scale(scale,scale);
    c.fillStyle='#070614';c.fillRect(0,0,w,h);
    c.translate(w*.5,h*.5);
    haze(c,-rx*.67,-ry*.34,rx*1.17,'#47269bb0');
    haze(c,rx*.68,ry*.5,rx,'#a83a1480');
    haze(c,0,0,rx*.72,'#05061aff');
    let seed=385;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<w*h*.004;i++) {
      const x=(rand()-.5)*w,y=(rand()-.5)*h,brightness=rand()**4;
      c.globalAlpha=.08+brightness*.72;
      c.fillStyle=x>0?'#ffdeb8':'#ccc4ff';
      const r=.37+brightness*1.08;
      c.fillRect(x,y,r,r);
      if(brightness>.92) haze(c,x,y,4,x>0?'#ffac7140':'#aa9aff50');
    }
    c.globalAlpha=1;
    c.rotate(-.155);
    // Fine luminous guide paths surround each of the two timing lanes.
    for(let k=0;k<2;k++) {
      const [a,b]=axes(k);
      for(let j=-8;j<=8;j++){
        c.strokeStyle=colors[k];c.globalAlpha=j===0 ? .89 : .16/(abs(j)*.35+1);
        c.lineWidth=j===0?1.45:.7;
        c.beginPath();c.ellipse(0,0,a+j*1.52,b+j*1.16,0,0,tau);c.stroke();
      }
      for(let j=0;j<1100;j++){
        const t=rand()*tau, offset=(rand()-.5)*ry*.35;
        c.globalAlpha=rand()*.62;
        c.fillStyle=colors[k]; c.fillRect(cos(t)*(a+offset),sin(t)*(b+offset),1,1);
      }
    }
    c.globalAlpha=1;
    for(let j=0;j<120;j++){
      const t=j*tau/120, r=j%10?3:9;
      c.strokeStyle=j%10?'#e8d4ff46':'#f5eaffad';
      c.beginPath();c.moveTo((rx+13)*cos(t),(ry+14)*sin(t));c.lineTo((rx+13+r)*cos(t),(ry+14+r)*sin(t));c.stroke();
    }
    // The inner lane reaches its halfway point opposite the start line.
    c.strokeStyle='#fff2be';c.lineWidth=2;
    c.beginPath();c.moveTo(0,-ry*.81-8);c.lineTo(0,-ry*.81+8);c.stroke();
    c.rotate(.155);
    c.fillStyle='#ffe0af';c.textAlign='center';c.font='600 12px "Inter", sans-serif';
    c.fillText('½ lap',-ry*.125,-ry-18);
    c.rotate(-.155);
    for(let y=0;y<8;y++) for(let x=0;x<3;x++) {
      c.fillStyle=(x+y)%2?'#f9f4ff':'#231933';
      const cell=ry*.045;
      c.fillRect((x-1.5)*cell,ry*.74+cell*y,cell,cell);
    }
  }

  function axes(k) {return k===0?[rx,ry]:[rx-ry*.19,ry*.81]}

  function comet(k,progress,done) {
    const [a,b]=axes(k),direction=k?-1:1;
    const angle=Math.PI/2+progress*tau*direction;
    const x=a*cos(angle),y=b*sin(angle);
    const color=colors[k];
    ctx.save();ctx.rotate(-.155);
    ctx.globalCompositeOperation='lighter';
    for (let i=0;i<48;i++) {
      const t=angle-direction*i*.032;
      ctx.globalAlpha=(1-i/48)**2*(done ? .35 : 1);
      ctx.beginPath();ctx.ellipse(0,0,a,b,0,t,t-.036*direction,direction>0);
      ctx.strokeStyle=color+'39';ctx.lineWidth=13;ctx.stroke();
      ctx.strokeStyle=color;ctx.lineWidth=3.5;ctx.stroke();
    }
    ctx.globalAlpha=1;
    haze(ctx,x,y,ry*.54,color+'8a');
    haze(ctx,x,y,ry*.23,color);
    ctx.fillStyle='white';
    ctx.beginPath();ctx.arc(x,y,Math.max(3.5,ry*.047),0,tau);ctx.fill();
    ctx.translate(x,y);ctx.scale(3.4,.075);haze(ctx,0,0,ry*.21,'#fff7ffb0');
    ctx.restore();
  }

  function draw(time,score,angle) {
    if(!w||!h) return;
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(sky,0,0);
    ctx.setTransform(scale,0,0,scale,w*.5*scale,h*.5*scale);
    molecule(ctx,unit,angle);
    if (time !== null && time >= score.quantum) {
      // Hold the classical position at the instant the quantum lap ended.
      const t = Math.PI/2-tau*score.quantum/score.classical;
      const [a,b]=axes(1);
      ctx.save();ctx.rotate(-.155);ctx.translate(a*cos(t),b*sin(t));
      ctx.strokeStyle='#ffdf9f';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(0,0,8,0,tau);ctx.stroke();
      ctx.restore();
    }
    comet(0,time===null ? .315 : Math.min(1,time/score.quantum),time>=score.quantum);
    comet(1,time===null ? .205 : Math.min(1,time/score.classical),time>=score.classical);
  }
  return {resize,draw};
}
