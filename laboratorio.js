'use strict';
const get = id => document.getElementById(id);
const number = value => typeof value === 'number'
  ? value.toLocaleString('pt-BR',{maximumSignificantDigits:5})
  : value;
const featured = [
  {title:'Plano inclinado',href:'plano-inclinado.html',description:'Forças, atrito e decomposição do peso.'},
  {title:'Lançamento horizontal e oblíquo',href:'lancamento.html',description:'Trajetória, vetores e arrasto do ar.'}
];
let active, values, outputs, started, origin, elapsed=0, frame=null;
function element(tag, parent, content) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  parent.append(node);
  return node;
}

for (const [index,name] of groups.entries()) {
  const group=element('section',get('groups'));
  group.className='group';
  element('h2',group,name);
  const cards=element('div',group);
  cards.className='cards';
  const items=experiments.filter(item=>item.group===index);
  if(index===0) items.unshift(...featured);
  for(const item of items){
    const link=element('a',cards);
    link.className='card';
    link.href=item.href??'#'+item.id;
    element('strong',link,item.title);
    element('p',link,item.description);
  }
}

function canvas(index, label, scene=false) {
  const container=get('plots');
  const node=container.children[index]??element('canvas',container);
  node.className=scene?'scene':'';
  node.setAttribute('role','img');
  node.setAttribute('aria-label',label);
  const {width,height}=node.getBoundingClientRect();
  const density=window.devicePixelRatio||1;
  const w=Math.round(width*density),h=Math.round(height*density);
  if(node.width!==w||node.height!==h){node.width=w;node.height=h;}
  const ctx=node.getContext('2d');
  ctx.setTransform(density,0,0,density,0,0);
  ctx.clearRect(0,0,width,height);
  return {ctx,width,height};
}

function duck(ctx,x,y,color='#ffdd68') {
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(0,4,14,8,0,0,2*PI);ctx.fill();
  ctx.beginPath();ctx.arc(8,-4,7,0,2*PI);ctx.fill();
  ctx.fillStyle='#ff963b';ctx.beginPath();ctx.moveTo(14,-3);ctx.lineTo(23,0);ctx.lineTo(14,2);ctx.fill();
  ctx.fillStyle='#162331';ctx.beginPath();ctx.arc(10,-6,1.35,0,2*PI);ctx.fill();
  ctx.restore();
}

function segment(ctx,x1,y1,x2,y2,color='#667c98',width=1.5) {
  ctx.strokeStyle=color;ctx.lineWidth=width;
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
}

function scene(data) {
  const {ctx,width,height}=canvas(0,active.title+' · representação do fenômeno',true);
  const center=width/2;
  if(data.ray){
    const [a,b]=data.ray.map(angle=>angle===null?null:angle*PI/180);
    const mid=height/2, size=56;
    ctx.fillStyle='#294664';ctx.fillRect(0,mid,width,mid);
    segment(ctx,0,mid,width,mid);
    ctx.setLineDash([4,4]);segment(ctx,center,4,center,height-4);ctx.setLineDash([]);
    segment(ctx,center-size*Math.sin(a),mid-size*Math.cos(a),center,mid,colors[0],3);
    segment(ctx,center,mid,center+size*Math.sin(a),mid-size*Math.cos(a),colors[1],3);
    if(b!==null) segment(ctx,center,mid,center+size*Math.sin(b),mid+size*Math.cos(b),colors[2],3);
    ctx.font='13px system-ui';ctx.fillStyle='#e2eaf5';
    ctx.fillText('Incidente e refletido',14,22);
    ctx.fillText(b===null?'Reflexão total':'Raio refratado',14,height-15);
    return;
  }
  if(data.orbit!==undefined){
    const r=51,y=height/2;
    ctx.strokeStyle='#667c98';ctx.beginPath();ctx.arc(center,y,r,0,2*PI);ctx.stroke();
    const xDuck=center+r*Math.cos(data.orbit),yDuck=y-r*Math.sin(data.orbit);
    segment(ctx,xDuck,yDuck,center,y,colors[0],2);
    duck(ctx,xDuck,yDuck);return;
  }
  if(data.pendulum!==undefined){
    const angle=data.pendulum,r=98;
    const x=center+r*Math.sin(angle),y=16+r*Math.cos(angle);
    segment(ctx,center-27,16,center+27,16);
    segment(ctx,center,16,x,y,colors[0],2);
    duck(ctx,x,y);return;
  }
  if(data.vertical){
    segment(ctx,center,22,center,height-23);
    const fraction=(data.positions[0]-data.min)/(data.max-data.min);
    duck(ctx,center,height-23-fraction*(height-45));
    return;
  }
  segment(ctx,26,height-40,width-26,height-40);
  for(const [index,value] of data.positions.entries()){
    const x=36+(value-data.min)/(data.max-data.min)*(width-72);
    duck(ctx,x,height-53,index===0?'#ffdd68':'#90e9d5');
  }
}

function ticks(min,max,target) {
  const rough=(max-min)/target;
  const base=10**Math.floor(Math.log10(rough));
  const step=([1,2,2.5,5,10].find(n=>n*base>=rough))*base;
  const result=[];
  for(let i=Math.ceil(min/step-1e-9);i<=Math.floor(max/step+1e-9);i++) result.push(i*step);
  return result;
}

function drawPlot(p,index,cursor) {
  const {ctx,width,height}=canvas(index,p.y+' em função de '+p.x);
  const left=69,right=width-16,top=32,bottom=height-56;
  const xs=Array.from({length:241},(_,i)=>p.min+(p.max-p.min)*i/240);
  const data=p.series.map(series=>xs.map(series.fn));
  const finite=data.flat().filter(Number.isFinite);
  let [min,max]=p.bounds??[Math.min(0,...finite),Math.max(0,...finite)];
  if(min===max){min-=1;max+=1;}
  const px=x=>left+(x-p.min)/(p.max-p.min)*(right-left);
  const py=y=>bottom-(y-min)/(max-min)*(bottom-top);
  ctx.font='12px system-ui';ctx.textBaseline='middle';ctx.fillStyle='#c6d0e0';
  ctx.textAlign='right';
  for(const y of ticks(min,max,4)){
    segment(ctx,left,py(y),right,py(y),'#344660',1);
    ctx.fillText(number(y),left-6,py(y),61);
  }
  ctx.textAlign='center';
  for(const x of ticks(p.min,p.max,width<380?3:5)){
    segment(ctx,px(x),top,px(x),bottom,'#344660',1);
    ctx.fillText(number(x),px(x),bottom+13);
  }
  ctx.textAlign='left';ctx.fillText(p.y,12,14,width-24);
  ctx.textAlign='right';ctx.fillText(p.x,right,bottom+31,right-left);
  ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
  data.forEach((ys,i)=>{
    ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.beginPath();
    let connected=false;
    ys.forEach((y,j)=>{
      if(!Number.isFinite(y)||Math.abs(y)>(Math.max(Math.abs(min),Math.abs(max))*4)){connected=false;return;}
      if(connected)ctx.lineTo(px(xs[j]),py(y));
      else{ctx.moveTo(px(xs[j]),py(y));connected=true;}
    });
    ctx.stroke();
  });
  if (p.x==='Tempo (s)' && cursor!==undefined && cursor>=p.min && cursor<=p.max){
    segment(ctx,px(cursor),top,px(cursor),bottom,'#e6eef8',1);
    p.series.forEach((series,i)=>{
      const y=series.fn(cursor);
      if(!Number.isFinite(y))return;
      ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(px(cursor),py(y),4,0,2*PI);ctx.fill();
    });
  }
  ctx.restore();
  ctx.textAlign='left';
  const available=(width-24)/p.series.length;
  p.series.forEach((series,i)=>{
    ctx.fillStyle=colors[i];
    ctx.fillText('● '+series.label,12+i*available,height-10,available-5);
  });
}

function update() {
  const {readings,plots,scene:visual}=active.run(values,elapsed);
  const panel=get('readings');
  if(panel.children.length!==readings.length){
    panel.replaceChildren();
    for(const [label] of readings){
      const box=element('div',panel);
      element('span',box,label);element('strong',box);
    }
  }
  readings.forEach(([,value,unit],i)=>{panel.children[i].lastChild.textContent=number(value)+(unit?' '+unit:'');});
  if(visual)scene(visual);
  plots.forEach((plot,i)=>drawPlot(plot,i+(visual?1:0),active.duration?elapsed:undefined));
  const time=get('time');
  if(active.duration){
    time.max=active.duration(values);
    time.value=elapsed;
    get('clock').value=number(elapsed)+' '+(active.timeUnit??'s');
  }
}

function stop() {
  if(frame!==null) cancelAnimationFrame(frame);
  frame=null;
  get('animate').textContent='Animar';
}

function reset() {
  stop();elapsed=0;
  for(const param of active.params){
    values[param.key]=param.value;
    outputs[param.key].input.value=param.value;
    outputs[param.key].display.value=number(param.value)+(param.unit?' '+param.unit:'');
  }
  update();
}

function route() {
  stop();
  active=experiments.find(item=>'#'+item.id===location.hash);
  get('catalog').hidden=Boolean(active);
  get('lab').hidden=!active;
  get('catalogLink').hidden=!active;
  document.title=active?active.title+' | Física em Movimento':'Física em Movimento';
  if(!active)return;
  get('category').textContent=groups[active.group];
  get('title').textContent=active.title;
  get('description').textContent=active.description;
  get('activity').textContent=active.activity;
  get('equation').textContent=active.equation;
  get('play').hidden=!active.duration;
  get('params').replaceChildren();
  get('plots').replaceChildren();
  get('readings').replaceChildren();
  outputs={};values={};
  for(const param of active.params){
    const label=element('label',get('params'));
    label.className='param';
    const row=element('span',label,param.label);
    const display=element('output',row);
    const input=element('input',label);
    input.type='range';input.min=param.min;input.max=param.max;input.step=param.step;
    outputs[param.key]={input,display};
    input.addEventListener('input',()=>{
      stop();elapsed=0;
      values[param.key]=Number(input.value);
      display.value=number(values[param.key])+(param.unit?' '+param.unit:'');
      update();
    });
  }
  reset();window.scrollTo(0,0);
}

function animate(now) {
  started ??= now;
  const duration=active.duration(values);
  elapsed=Math.min(duration,origin+(now-started)*duration/5500);
  update();
  if(elapsed>=duration)stop();
  else frame=requestAnimationFrame(animate);
}

get('animate').addEventListener('click',()=>{
  if(frame!==null){stop();return;}
  if(elapsed>=active.duration(values))elapsed=0;
  origin=elapsed;started=null;
  get('animate').textContent='Pausar';
  frame=requestAnimationFrame(animate);
});
get('time').addEventListener('input',()=>{stop();elapsed=Number(get('time').value);update();});
get('reset').addEventListener('click',reset);
get('catalogLink').addEventListener('click',()=>{location.hash='';});
window.addEventListener('hashchange',route);
window.addEventListener('resize',()=>{if(active)update();});
route();
