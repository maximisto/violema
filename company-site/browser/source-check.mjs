// Illustration coordinates match the three HTML labels, including at text zoom.
// The static weave is painted only on selection or resize. Motion is a short
// overlay along the selected path, never a continuous animation of the page.
const view = document.getElementById('exp-source');
const find = selector => view.querySelector(selector);
const canvas = find('canvas');
const context = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const controls = [...view.querySelectorAll('[data-pick]')];
const routes = [
  { id:'state', x:540, y:128, radius:92, sign:-1, count:+find('.sc-same b').textContent, tint:'#59ffdc' },
  { id:'year', x:540, y:377, radius:79, sign:1, count:+find('.sc-changed b').textContent, tint:'#ff9850' },
];
const origin = { x:136, y:250, radius:113, tint:'#ba82ff', count:+find('.sc-start b').textContent };
const tau = 2 * Math.PI;
const painting = document.createElement('canvas');
let animation = 0;
let lastWidth = 0;
function paint(animate = false) {
  if (!context || !canvas.clientWidth || view.hidden) return;
  if (!animate && canvas.clientWidth === lastWidth) return;
  lastWidth = canvas.clientWidth;
  const width = Math.min(1800, Math.ceil(canvas.clientWidth * Math.max(2,devicePixelRatio)));
  const scale = width / 700;
  painting.width = canvas.width = width;
  painting.height = canvas.height = Math.round(width * 5/7);
  const c = painting.getContext('2d');
  if (!c) return;
  c.scale(scale,scale);
  let seed = 89;
  function random() { seed = seed * 16807 % 2147483647; return seed/2147483647; }
  function point(x,y,r,color) {
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  }
  function glow(x,y,r,color,opacity) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(.35,color+'66'); g.addColorStop(1,color+'00');
    c.globalAlpha=opacity; point(x,y,r,g); c.globalAlpha=1;
  }
  c.globalCompositeOperation='lighter';
  for (let i=0;i<570;i++) {
    const x=random()*700,y=random()*500;
    const fade=Math.sin(x/700*Math.PI)*Math.sin(y/500*Math.PI);
    c.globalAlpha=fade*random()*.65;
    point(x,y,.26+random()*.8,'#d5bbff');
  }
  c.globalAlpha=1;
  for(const node of [origin,...routes])glow(node.x,node.y,node.radius*1.66,node.tint,.13);
  // One strand for each affected comparison. Give each bundle a half twist
  // so the trace crosses the same narrow focus before the two outcomes split.
  for(const {sign,count,tint,y,radius,id} of routes){
    const spectrum=c.createLinearGradient(195,0,505,0);
    spectrum.addColorStop(0,'#7b32ff'); spectrum.addColorStop(.38,'#ad64ff');
    spectrum.addColorStop(.72,tint); spectrum.addColorStop(1,tint+'44');
    c.strokeStyle=spectrum;
    for(let i=0;i<count;i++){
      const a=i/count, depth=Math.sin(a*tau), turn=Math.cos(a*tau);
      const jitter=()=>random()-.5;
      const from=.1+1.47*a, to=.05+1.47*a;
      const x0=136+113*Math.cos(from),y0=250+sign*113*Math.sin(from);
      const x1=540-radius*Math.sin(to),y1=y-sign*radius*Math.cos(to);
      const bend=depth*15+jitter()*14;
      c.globalAlpha=(.047+random()*.11)*(view.dataset.price===id?1:.68);
      c.lineWidth=.36+random()*.63;
      c.beginPath(); c.moveTo(x0,y0);
      c.bezierCurveTo(x0+83+turn*24,y0+sign*(18+turn*24),280+turn*43,250-sign*(30+bend),
        326,250+sign*(5+turn*10+jitter()*10));
      c.bezierCurveTo(403-depth*38,250+sign*(42+bend),x1-62,y1+sign*(86*turn+24),x1,y1);
      c.stroke();
    }
    c.globalAlpha=1;
  }
  glow(327,250,61,'#bf73ff',.42);
  glow(327,250,19,'#e1b5ff',.72);

  // The perimeter of each lens holds one pin of light per comparison.
  for(const {x,y,radius:r,tint,count,id} of [origin,...routes]){
    const active=view.dataset.price===id || (!id && view.dataset.price==='original');
    for(let j=0;j<48;j++){
      const theta=tau*j/48;
      const offset=5+Math.sin(theta)*6;
      c.globalAlpha=(.045+.17*random())*(active?1:.73);
      c.lineWidth=.4+random()*.49;
      c.strokeStyle=tint;
      c.beginPath(); c.ellipse(x+offset*Math.cos(theta),y+offset*Math.sin(theta),
        r+7+4*Math.sin(theta*3),r-6+4*Math.sin(theta*4),theta,0,tau); c.stroke();
    }
    c.globalAlpha=1;
    c.globalCompositeOperation='source-over';
    const shade=c.createRadialGradient(x,y,0,x,y,r);
    shade.addColorStop(0,'#100b21');shade.addColorStop(.7,'#110d22f7');shade.addColorStop(1,'#110b1c00');
    point(x,y,r,shade);
    c.globalCompositeOperation='lighter';
    for(let j=0;j<count;j++){
      const t=tau*j/count - Math.PI/2;
      const rad=r+6*Math.sin(3*t)+3*Math.cos(5*t);
      const px=x+rad*Math.cos(t),py=y+rad*Math.sin(t);
      const ray=2+random()**3*15;
      c.strokeStyle=tint; c.globalAlpha=.18+random()*.4; c.lineWidth=.52;
      c.beginPath(); c.moveTo(px,py); c.lineTo(px+ray*Math.cos(t+.52),py+ray*Math.sin(t+.52)); c.stroke();
      c.globalAlpha=.56+random()*.44;point(px,py,.4+random()*.84,tint);
    }
    c.globalAlpha=1;
    const start=id==='year'?-.47:id==='state'?Math.PI+.47:-1.04;
    const px=x+r*Math.cos(start),py=y+r*Math.sin(start);
    glow(px,py,active?46:26,tint,active?.78:.32);
    glow(px,py,8,tint,.82);point(px,py,1.92,'#fff');
    c.strokeStyle=active?'#ffffffab':tint+'70';c.lineWidth=active?1.22:.72;
    c.beginPath();c.arc(x,y,r*.86,0,tau);c.stroke();
  }
  cancelAnimationFrame(animation);
  const render = () => {
    context.clearRect(0,0,canvas.width,canvas.height);
    context.drawImage(painting,0,0);
  };
  render();
  if (!animate || motion.matches) return;
  const start=performance.now();
  const forward=view.dataset.price!=='original';
  function frame(now) {
    render();
    const progress=Math.min(1,(now-start)/1070);
    if (progress>=1 || motion.matches || view.hidden || document.hidden) return;
    context.save(); context.scale(scale,scale);context.globalCompositeOperation='lighter';
    for(const {id,sign,tint,radius} of routes){
      if(forward && view.dataset.price!==id)continue;
      const path=new Path2D();
      path.moveTo(231,250+sign*59);
      path.bezierCurveTo(280,250+sign*102,289,250-sign*30,326,250+sign*5);
      path.bezierCurveTo(410,250+sign*58,396,250+sign*130,545-radius,250+sign*152);
      context.lineCap='round';
      context.strokeStyle=tint;
      const head=forward?progress:1-progress;
      for(const [width,alpha,len] of [[15,.18,96],[6,.38,67],[2,1,48],[4,1,5]]){
        context.globalAlpha=alpha*Math.sin(progress*Math.PI)**.4;
        context.lineWidth=width;context.setLineDash([len,700]);
        context.lineDashOffset=-head*317+(forward?len:0);
        context.stroke(path);
      }
    }
    context.restore();
    animation=requestAnimationFrame(frame);
  }
  animation=requestAnimationFrame(frame);
}

function choose(button) {
  const d=button.dataset;
  view.dataset.price=d.pick;
  for(const option of controls) option.setAttribute('aria-pressed', String(option===button));
  find('[data-from]').textContent=d.origin;
  find('[data-feb]').textContent=d.value;
  find('[data-delta-value]').textContent=d.delta;
  find('[data-answer]').textContent=d.verdict;
  find('[data-why-text]').textContent=d.why;
  paint(true);
  const bottom = find('.sc-answer').getBoundingClientRect().bottom;
  if (bottom > innerHeight - 22 && innerWidth <= 920) {
    const room = find('.sc-choices').getBoundingClientRect().top - 105;
    scrollBy({top: Math.max(0, Math.min(room, bottom - innerHeight + 28)), behavior: motion.matches ? 'instant' : 'smooth'});
  }
}
for (const option of controls) option.addEventListener('click',()=>choose(option));
find('.sc-choices').hidden=false;


const notes = find('.sc-notes');
let openGroup;
function inspector({series,records}) {
  const dataset = find('[data-dataset]');
  const outcome = find('[data-outcome]');
  const slider = find('[data-sc-seek]');
  const before = find('[data-sc-prev]');
  const after = find('[data-sc-next]');
  for (const [id,{name}] of Object.entries(series)) dataset.add(new Option(name,id));
  let matches;
  function show(index) {
    const [key,kind,work,original,inputs,op] = matches[index];
    const {name,target,unit,links,publisher} = series[key];
    const signs = {H:'>',L:'<',E:'='};
    const formula = (i,sign) => {
      const part = inputs.map(row=>row[i]);
      const separator = ' ' + op + ' ';
      const half = part.length / 2;
      return part.slice(0,half).join(separator) + ' ' + signs[sign] + ' ' + part.slice(half).join(separator);
    };
    before.disabled=index===0;
    after.disabled=index===matches.length-1;
    slider.value=String(index+1);
    slider.setAttribute('aria-valuetext',(index+1)+' of '+matches.length);
    find('[data-sc-position]').textContent=(index+1)+' of '+matches.length+' · Wrong '+kind;
    const label=find('[data-outcome-label]');
    label.textContent=work===original?'Unchanged':'Changed';
    label.style.color=work===original?'var(--mint)':'var(--apricot)';
    find('[data-sc-subject]').textContent=name+' · '+target;
    const relation=find('[data-relation]');
    relation.replaceChildren();
    for(const [caption,text] of [['Copy',formula(1,work)],['Original',formula(2,original)]]) {
      const line=document.createElement('span');
      line.textContent=caption+'  '+text;
      relation.append(line);
    }
    const body=find('[data-lines]');
    body.replaceChildren();
    for(const [field,value,source,from] of inputs){
      const row=body.insertRow();
      for(const text of [field,value,source,from||'Unchanged'])row.insertCell().textContent=text;
      if(from)row.className='sc-altered';
    }
    find('[data-sc-unit]').textContent='Unit · '+unit;
    find('[data-sc-publisher]').textContent=publisher;
    const citations=find('[data-links]');
    citations.replaceChildren();
    for (const [text,url] of Object.entries(links)) {
      const a=document.createElement('a');
      a.href=url; a.target='_blank'; a.rel='noreferrer'; a.textContent=text+' ↗';
      citations.append(a);
    }
  }
  function filter() {
    const subset = records.filter(([key]) => !dataset.value || dataset.value === key);
    const tie = ([, , copy, original]) => copy !== original && (copy === 'E' || original === 'E');
    const ties = outcome.querySelector('[value=tie]');
    ties.disabled = !subset.some(tie);
    if (ties.disabled && outcome.value === 'tie') outcome.value = '';
    matches = subset.filter(record => {
      if (!outcome.value) return true;
      if (outcome.value === 'tie') return tie(record);
      return (record[2] === record[3] ? 'same' : 'changed') === outcome.value;
    });
    slider.max = String(matches.length);
    show(0);
  }
  before.addEventListener('click',()=>show(+slider.value-2));
  after.addEventListener('click',()=>show(+slider.value));
  slider.addEventListener('input',()=>show(+slider.value-1));
  dataset.addEventListener('change',filter);
  outcome.addEventListener('change',filter);
  function followExample() {
    dataset.value=outcome.value='';
    filter();
    show(view.dataset.price==='year'?1:0);
  }
  followExample();
  for(const option of controls)option.addEventListener('click',followExample);
  find('.sc-missing').hidden=true;
  find('.sc-inspect').hidden=false;
  return group => {
    dataset.value='';
    outcome.value=group;
    filter();
    dataset.focus({preventScroll:true});
    notes.scrollIntoView({block:'start', behavior:motion.matches?'instant':'smooth'});
  };
}
function loadDetails() {
  if (!openGroup) openGroup=import('./comparisons.mjs').then(m=>inspector(m.default)).catch(()=>{
    find('.sc-missing').hidden=false;
    openGroup=null;
  });
  return openGroup;
}
notes.addEventListener('toggle',() => { if (notes.open) loadDetails(); });
if (notes.open) loadDetails();

// The totals are shortcuts into the same data as the disclosure. Create them
// only when navigation is available so the non-script version remains legible.
for(const [selector,group] of [['.sc-start',''],['.sc-same','same'],['.sc-changed','changed']]) {
  const label=find(selector);
  const button=document.createElement('button');
  button.type='button';
  button.className=label.className;
  button.setAttribute('aria-label','Inspect '+label.querySelector('b').textContent+' comparisons'+
    (group==='same'?' with unchanged results':group==='changed'?' with changed results':''));
  button.append(...label.childNodes);
  label.replaceWith(button);
  button.addEventListener('click',async()=>{
    notes.open=true;
    const showGroup=await loadDetails();
    if (!notes.open || view.hidden) return;
    if (showGroup) showGroup(group);
    else notes.scrollIntoView({block:'start'});
  });
}
find('figcaption').append(' Select a count to trace the planted errors.');

new ResizeObserver(() => paint()).observe(canvas);
paint(true);
