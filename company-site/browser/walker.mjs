// A schematic walker, drawn from rings around a jointed form. The dots
// show a pose, not patient measurements. Geometry is fixed across reports.
function random(seed) {
  return () => {
    seed = Math.imul(seed,1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  };
}

function figure() {
  const canvas = document.createElement('canvas');
  canvas.width=520; canvas.height=660;
  const c=canvas.getContext('2d'), rnd=random(29);
  c.scale(2,2);
  c.translate(134,6);
  // Section centers, projected radius and depth. Far limbs are drawn first.
  const sections = [
    [.56,[[3,71,10,12],[9,77,13,12],[16,93,11,10],[23,106,8,8],[25,116,8,8],[29,122,9,8],[42,132,6,5],[52,137,4,4],[59,141,6,5],[67,144,4,3],[68,148,1,1]]],
    [.63,[[6,144,12,10],[14,151,17,16],[28,172,16,14],[39,194,11,11],[44,207,9,9],[46,216,10,9],[46,233,11,11],[47,249,9,9],[50,277,5.5,6],[51,290,5,6],[52,297,8,7],[57,304,7,7]]],
    [.65,[[46,301,5,5],[51,304,8,8],[62,304,6,8],[75,302,5,8],[80,302,3,4]]],
    [.95,[[7,57,9,8],[9,49,10,10],[8,37,10,11],[9,26,7,7]]],
    [1,[[7,1,2,3],[8,3,9,11],[9,9,15,15],[10,18,16,17],[11,25,15,16],[12,30,14,15],[15,37,11,12],[18,43,7,8],[20,45,3,4]]],
    [.96,[[23,20,1,2],[25,25,2,3],[27,29,3,2],[24,32,2,3]]],
    [1,[[6,47,10,10],[6,52,16,16],[5,62,21,21],[5,76,23,24],[5,88,22,23],[3,104,18,19],[1,118,17,18],[0,130,20,21],[-2,143,23,22],[-2,151,24,20],[-1,160,22,16],[-1,167,13,10]]],
    [1,[[-9,137,12,13],[-9,150,18,17],[-12,165,17,16],[-15,185,14,14],[-20,202,10,10],[-23,212,9,9],[-30,224,11,11],[-42,239,12,12],[-55,256,8,8],[-69,272,5,6],[-73,278,6,6],[-77,283,5,5]]],
    [1,[[-78,279,4,4],[-74,284,7,7],[-70,294,5,6],[-63,303,6,6],[-55,308,4,5],[-52,309,2,2]]],
    [1,[[0,58,6,8],[-5,63,12,12],[-10,73,13,13],[-17,88,10,10],[-27,101,9,9],[-34,112,7,7],[-39,121,9,9],[-44,137,7,7],[-49,151,4,5],[-50,158,5,5],[-51,163,6,4],[-49,171,4,4],[-46,175,2,2]]],
  ];
  for(const [light,points] of sections) {
    const rows=[];
    for(let i=1;i<points.length;i++) {
      const [x,y,r,d]=points[i-1], [x2,y2,r2,d2]=points[i];
      const len=Math.ceil(Math.hypot(x2-x,y2-y)/1.85);
      for(let j=0;j<len;j++) {
        const t=j/len, p=points[Math.max(0,i-2)], n=points[Math.min(points.length-1,i+1)];
        const a=Math.atan2((y2-p[1])*(1-t)+(n[1]-y)*t,(x2-p[0])*(1-t)+(n[0]-x)*t);
        const row=[];
        for(let k=0;k<=18;k++){
          const phi=Math.PI*k/18;
          const offset=Math.cos(phi)*(r+(r2-r)*t), z=Math.sin(phi)*(d+(d2-d)*t);
          row.push([x+(x2-x)*t+Math.sin(a)*offset-z*.15,y+(y2-y)*t-Math.cos(a)*offset+z*.12]);
        }
        rows.push(row);
      }
    }
    const boundary=[...rows.map(z=>z[0]),...rows.map(z=>z[18]).reverse()];
    c.beginPath(); for(const p of boundary)c.lineTo(...p);
    c.closePath(); c.fillStyle=light<.8?'#201744':'#2f1b58';c.fill();
    c.globalCompositeOperation='lighter';
    for(const [i,row] of rows.entries()){
      c.beginPath();for(const p of row)c.lineTo(...p);
      c.strokeStyle=`rgba(135,98,235,${.25*light})`;c.lineWidth=.54;c.stroke();
      for(const [k,[x,y]] of row.entries()){
        const rim=Math.abs(k-9)/9;
        const intensity=(.26+.72*rim**3+.24*rnd())*light;
        if(i&&k%2===0){
          c.beginPath();c.moveTo(...rows[i-1][k]);c.lineTo(x,y);
          c.lineWidth=.43;c.strokeStyle=`rgba(174,157,255,${intensity*.6})`;c.stroke();
        }
        if (rnd()>.86)continue;
        c.fillStyle=`rgba(${k<7?'121,218,255':'219,160,254'},${intensity})`;
        const sz=.43+rnd()*.82+rim*.28;
        c.beginPath();c.arc(x+(rnd()-.5)*.58,y,sz/1.55,0,Math.PI*2);c.fill();
      }
    }
    c.globalCompositeOperation='source-over';
  }
  c.globalCompositeOperation='lighter';
  for(let i=0;i<500;i++){
    const x=rnd(), y=rnd()*295+10;
    c.fillStyle=`rgba(161,124,255,${rnd()*.65})`;
    c.beginPath();c.arc(-24-91*x*x-Math.max(0,y-182)*.32,y,.2+rnd()*.85,0,7);c.fill();
  }
  return canvas;
}

// Render only at activation and during the reader's short date transition.
export function drawTimeline(canvas) {
  const c=canvas.getContext('2d');
  const pose=figure();
  const backdrop=document.createElement('canvas');
  backdrop.width=canvas.width;backdrop.height=canvas.height;
  const b=backdrop.getContext('2d'), rnd=random(58);
  b.scale(2,2);
  function haze(ctx,x,y,r,color){
    const fill=ctx.createRadialGradient(x,y,0,x,y,r);
    fill.addColorStop(0,color);fill.addColorStop(1,'transparent');
    ctx.fillStyle=fill;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  b.globalCompositeOperation='lighter';
  haze(b,320,216,269,'#4917904b');
  for(let i=0;i<980;i++){
    const x=rnd()*600,y=rnd()*288;
    b.fillStyle=`rgba(173,147,255,${rnd()*.53})`;
    b.beginPath();b.arc(x,y,.18+rnd()**5*1.1,0,7);b.fill();
  }
  for(let i=-29;i<=29;i++){
    b.beginPath();b.moveTo(300+i*8,257);b.lineTo(300+i*54,322);
    b.strokeStyle='#af86ff37';b.lineWidth=.6;b.stroke();
  }
  for(let i=0;i<=9;i++){
    b.fillStyle='#967ae332';b.fillRect(0,257+.76*i*i,600,.63);
  }
  // A plane at the hypothetical cutoff separates the two reports.
  const beam=b.createLinearGradient(0,0,0,320);
  beam.addColorStop(0,'transparent');beam.addColorStop(1,'#ffbc6e');
  b.strokeStyle=beam;b.lineWidth=1.4;b.shadowColor='#ffbd82';b.shadowBlur=15;
  b.beginPath();b.moveTo(300,0);b.lineTo(300,320);b.stroke();b.shadowBlur=0;
  const mist=b.createLinearGradient(266,0,320,0);
  mist.addColorStop(0,'transparent');mist.addColorStop(.65,'#ffa45927');mist.addColorStop(1,'transparent');
  b.fillStyle=mist;b.fillRect(266,23,54,297);
  function draw(t){
    c.resetTransform();c.clearRect(0,0,1200,640);c.globalCompositeOperation='source-over';c.drawImage(backdrop,0,0);c.scale(2,2);
    const x=477-354*t;
    c.globalCompositeOperation='lighter';
    haze(c,x,172,168,'#6124d166'); haze(c,x,279,66,'#643bff93');
    // Long strands share their path, regardless of the selected report.
    for(let i=-16;i<=16;i++){
      c.beginPath();c.moveTo(2,190+i*2.7);
      c.bezierCurveTo(140,61-i*4,203,249+i*3,300,183);
      c.bezierCurveTo(398,116-i*5,437,127+i*2,590,181-i*.6);
      c.strokeStyle=i===0?'#e6caffbd':i>0?'#7e6cff50':'#6fdcff43';c.lineWidth=i===0?1.18:.66;c.stroke();
    }
    haze(c,300,183,22,'#ffc585da');
    for (const [at,opacity] of [[123,.1+.9*t],[477,1-.9*t]]) {
      c.globalAlpha=opacity;
      c.drawImage(pose,at-114,23,230,292);
    }
    c.globalAlpha=1;
    haze(c,x,307,12,'#a58bff');
    c.fillStyle='#bda3ff';c.fillRect(x-.55,294,1.1,26);
    const f=1-Math.abs(2*t-1);
    if(f>0){
      haze(c,x,182,50,'#b493ffd4');haze(c,x,182,14,'#e8f7ff');
      c.fillStyle=`rgba(255,255,255,${f})`;c.fillRect(x-1,177,2,135);
    }
  }
  let pos=0,frame;
  draw(pos);
  return function move(goal,animate) {
    cancelAnimationFrame(frame);
    if (!animate||pos===goal) {pos=goal;draw(pos);return}
    const last=pos,start=performance.now();
    function paint(now){
      const t=Math.min(1,Math.max(0,(now-start)/940));
      pos=last+(goal-last)*t*t*(3-2*t);
      draw(pos);
      if (t<1) frame=requestAnimationFrame(paint);
    }
    frame=requestAnimationFrame(paint);
  };
}
