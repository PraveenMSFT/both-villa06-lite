'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const canvas=$('#view'),explore=$('#explore'),info=$('#info'),pad=$$('#pad button'),stairLinks=$('#links');
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const groups=[
 [['Entrance & dining',8,9,6,7,16,15],['Gallery & living',10,14,11,12,13],['Parents’ suite',3,4,5],['Master suite',0,1,2]],
 [['Family living · half-landing',26,27,29,28],['Bedroom level',23,24,25],['Abhiraami’s suite',20,21,22],['Arundhati’s suite',17,18,19]],
 [['Study & cinema',30,31,32],['Lower landing',34,33,35]]
];
groups[0].push(['Entrance & garden',36,37,38,39],['Kitchen & utility details',40,41,45,64]);
groups[1].push(['Balinese Garden',42]);
groups[2].push(['Porch & garden',43,44]);
groups[3]=[['Roof terrace',51,55,60,66,52,53,63,59,62,54,67,56]];groups[0].push(['Outside',46,57]);groups[1].push(['Family garden',47],['Garage terrace',58,65]);groups[2].push(['Outside',49,61,50]);
const styleNames=['Sapiens','Kerala / Bali','Mediterranean','Minimalist','Indian Rustic'];
const stylesMenu=$('#stylesMenu'),styleButton=$('#stylesButton');
function openStyles(show){
 stylesMenu.hidden=!show;styleButton.setAttribute('aria-expanded',String(show));
 if(show){turnOff();$('#stylesMenu [aria-pressed=true]').focus({preventScroll:true})}
}
function pickStyle(i){
 openStyles(false);
 if(i===sceneHost.active&&!sceneHost.busy)applyStyle(i);
 else sceneHost.style(i)
}
function applyStyle(i){
 cam.theme=i;
 styleButton.querySelector('span').textContent=styleNames[i];
 styleButton.setAttribute('aria-label','Interior style, '+styleNames[i]);
 $$('#stylesMenu .option').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 openStyles(false);canvas.focus({preventScroll:true});mark()
}
function initStyles(){
 styleButton.onclick=()=>{if(driver&&!driver.paused)pause8(true);openStyles(stylesMenu.hidden)};
 $('#closeStyles').onclick=()=>{openStyles(false);styleButton.focus()};
 $$('#stylesMenu .option').forEach((b,i)=>b.onclick=()=>pickStyle(i));
 document.addEventListener('pointerdown',e=>{
  if(!stylesMenu.hidden&&!stylesMenu.contains(e.target)&&!styleButton.contains(e.target))openStyles(false)
 });
 document.addEventListener('focusin',e=>{
  if(!stylesMenu.hidden&&!stylesMenu.contains(e.target)&&e.target!==styleButton)openStyles(false)
 });
}
const nearby={
 6:[[40,'Breakfast counter'],[41,'Fridge & racks']],7:[[64,'Vacuum dock'],[38,'Utility entrance'],[45,'Porch view']],
 64:[[7,'Utility'],[6,'Kitchen']],9:[[16,'Patio basin'],[39,'Garden steps']],15:[[16,'Patio basin']],16:[[15,'Powder room'],[39,'Garden steps']],
 24:[[25,'Garden entry'],[42,'Balinese Garden']],25:[[42,'Balinese Garden'],[24,'Paludarium']],42:[[24,'Paludarium']],
 35:[[43,'Lower porch'],[44,'Lower garden']],43:[[35,'Sit-out'],[44,'Lower garden']],44:[[35,'Sit-out'],[43,'Lower porch']],
 36:[[37,'Upper porch'],[38,'Utility entrance']],37:[[36,'Entrance lobby'],[38,'Utility entrance']],38:[[45,'Porch view'],[7,'Utility']],45:[[37,'Upper porch'],[38,'Utility entrance']],
 40:[[41,'Fridge & racks'],[6,'Kitchen']],41:[[40,'Breakfast counter'],[7,'Utility']]
};
const rooms17={2:'main',19:'arun',22:'abhi'};
const outlets17=[
 ['all','All outlets'],['rain','Rain shower'],['shoulder','Shoulder shower'],
 ['j0','Massage jet 1'],['j1','Massage jet 2'],['j2','Focused jet 1'],['j3','Focused jet 2'],
 ['hand','Hand shower'],['spout','Bath spout'],['steam','Steam']
];
let bathPanel17=null;
function clear17(){
 if(bathPanel17||cam.flow){bathPanel17=null;cam.flow=null;$('#inspection').textContent='';lastLink=''}
}
function setFlow17(key,id,t,duration){
 const rig=house.hydro.find(q=>q.key===key);
 if(!rig||id==='steam'&&!rig.steam)throw Error('Unavailable outlet');
 const phase=Math.min(.9999,Math.max(0,t/duration));
 let label=outlets17.find(e=>e[0]===id)[1];
 const modes={rain:['Rain','Drops','Mist'],hand:['Mist','Focused','Diffused'],shoulder:['Drops','Cascade'],all:['Rain and shoulder drops','Heavy drops and cascade','Mist and diffused spray']};
 const list=modes[id];
 if(list)label+=(id==='all'?'  ·  ':'  /  ')+list[Math.floor(phase*list.length)];
 cam.flow={rig,id,t,duration,phase};
 return label
}
function play17(index,id){
 if(driver||shot9||doorStep||!rooms17[index])return;
 const steam=id==='steam';
 if(steam&&index!==2)return;
 focusBath(index,steam?2:1);
 bathPanel17.id=id;
 const q=house.hydro.find(v=>v.key===rooms17[index]);
 const tap=id[0]==='j'?q.jets[+id[1]]:q[id];
 if(tap&&!steam){
  const [x,y,z]=tap;
  cam.yaw=Math.atan2(x-cam.x,cam.z-z);
  cam.pitch=id==='spout'?-.733:id==='rain'?.07:id==='shoulder'?-.16:id==='hand'?-.246:id==='j2'||id==='j3'?-.596:-.26;
  cam.fov=id==='rain'?1.61:id==='spout'?1.06:1.235;
 }
 lastLink='';update();
 // The demonstration starts only after closing the last pane.
 const glass=named.steamGlass.id;
 if(steam){mechanics.target[glass]=0;lastDoor=null}
 const delay=steam?mechanics.state[glass]/1.39+.08:0;
 const duration=(id==='all'||id==='hand'||id==='rain')?8.4:6.5;
 const label=setFlow17(rooms17[index],id,-delay,duration);
 $('#inspection').textContent=delay>.12?'Closing shower glass':label;
 mark()
}
function tickFlow17(dt){
 const f=cam.flow;
 if(!f||driver)return false;
 if(!bathPanel17||cam.fixed||cam.stair||cam.floor!==f.rig.f||selected!==bathPanel17.index){clear17();return true}
 const t=f.t+dt;
 if(t>=f.duration||(f.id==='steam'&&mechanics.target[named.steamGlass.id])){
  cam.flow=null;$('#inspection').textContent='';return true
 }
 const label=setFlow17(f.rig.key,f.id,t,f.duration);
 if(t>=0&&$('#inspection').textContent!==label)$('#inspection').textContent=label;
 mark();return true
}
function controls17(index){
 const wrap=document.createElement('div'),select=document.createElement('select'),run=document.createElement('button');
 wrap.className='water17';
 select.setAttribute('aria-label','Shower outlet');
 for(let [id,name] of outlets17){
  if(id==='steam'&&index!==2)continue;
  const q=document.createElement('option');q.value=id;q.textContent=name;select.append(q)
 }
 select.value=bathPanel17.id;
 run.textContent='Run';run.title='Run the selected outlet once';
 run.onclick=()=>play17(index,select.value);
 wrap.append(select,run);stairLinks.append(wrap)
}

const angles={
 2:[[3.41,-1.358,2.41,-.788,-.134,1.337],[4.714,-1.393,4.751,-.18,-.056,1.762],[3.93,-.968,4.642,-1.677,-.383,1.39]],
 5:[[-4.882,9.988,-4.503,10.853,-.317,1.49],[-5.974,9.885,-5.789,11.243,.055,1.554]],
 19:[[3.41,-1.358,2.41,-.788,-.134,1.337],[4.714,-1.393,4.751,-.18,-.056,1.762]],
 22:[[-1.411,-2.23,-1.925,-3.375,-.276,1.356],[-.587,-2.246,-.569,-3.57,-.064,1.704]],
  33:[[3.807,-1.524,2.958,-.316,-.33,1.355],[4.954,-1.541,4.717,-.302,.055,1.57]]
};
function focusBath(index,mode){clear17();release9();
 if(mode&&rooms17[index])bathPanel17={index,id:mode===2?'steam':'all'};
 doorStep=null;
 let [x,z,tx,tz,pitch,fov]=angles[index][mode];
 turnOff();selected=index;activeName=stops[index][1];
 Object.assign(cam,{x,z,pitch,fov,yaw:Math.atan2(tx-x,z-tz),eyeAdjust:mode===2?-.246:mode?-.18:-.184});
 $('#inspection').textContent=mode===0?'Countertop basin and western WC':mode===2?'Brushed bronze steam outlet and thermostat inside the sliding glass enclosure':rooms17[index]?'Choose an outlet and press Run to preview its flow.':'Shower area with a glass partition';
 mark();update();canvas.focus({preventScroll:true})
}
function actuate(i){
  if(driver||shot9||doorStep)return;
  let item=goods.find(a=>a.id===i);
  lookAt9(i,1-mechanics.target[i],item)
 }
function contextualLinks(){
 let index=selected>=0?selected:stops.findIndex(v=>v[1]===locate(cam.floor,cam.x,cam.z));
 if(index===-1&&cam.floor===0&&cam.z>9.6&&cam.z<13.11&&cam.x> -2.09&&cam.x<.13)return [[37,'Upper porch'],[38,'Utility entrance']];
 if(!cam.stair&&!cam.fixed){
  const opt=(n,a,b)=>[-3-n,mechanics.target[n]?b:a];
  if(cam.floor===0&&index===64)return [opt(named.docking.id,'Raise shutter','Lower shutter'),...nearby[64]];
  if(cam.floor===0&&(index===6||index===40||index===41||cam.x>1.85&&cam.x<3.55&&cam.z>8.32&&cam.z<10.82))
   return [opt(3,'Open seat','Close seat'),opt(4,'Open cabinet','Close cabinet'),...(nearby[index]||[])];
  if(cam.floor===0&&(index===4||index===1))return [opt(index===4?named.parentsWear.id:named.masterWear.id,'Slide wardrobe','Close wardrobe'),[index===4?5:2,'Bathroom']];
  if(cam.floor===0&&(index===3||cam.x< -3.42&&cam.z<6.99&&cam.z>5.49))return [opt(5,'Raise leg rest','Lower leg rest'),[5,'Bathroom']];
  if(cam.floor===-3.15&&(index===17||index===18))return [opt(named.arunWear.id,'Slide wardrobe','Close wardrobe'),[18,'Dressing'],[19,'Bathroom']];
 }
 if(bathPanel17&&bathPanel17.index===index)return [[-901,bathPanel17.id,index],[-1,'Basin & WC',index],...(index===2?[[-3-named.steamGlass.id,mechanics.target[named.steamGlass.id]?'Close glass':'Open glass']]:[])];
 if(angles[index])return [[-1,'Basin & WC',index],[-2,index===2||index===19||index===22?'Rain & jets':'Shower',index],...(index===2?[[ -900,'Steam station',2]]:[])];
 if(cam.floor===0&&!cam.stair&&cam.z>6.9&&cam.z<9.59&&cam.x> -2.09&&cam.x<1.85)
  return [[-3,mechanics.target[0]?'Close picture':'Reveal DB'],...(nearby[index]||[])];
 if(cam.floor===-6.3&&cam.z<-.005&&(cam.x<1.80||cam.z<-1.861))
  return [[-4,mechanics.target[1]?'Open partition':'Close partition'],[-5,mechanics.target[2]?'Lower screen':'Raise screen']];
 return nearby[index]||null;
}

const homes=[8,26,30],names=['GF   /   Ground floor','GF-1   /   Half-landing','GF-1   /   Bedroom level','GF-2   /   Lower floor','TERRACE   /   Roof level'];
let cam={x:0,z:0,floor:0,yaw:0,pitch:0,night:0,fov:1.145};
let tick=0,dirty=true,prev=0,lastMove=0,speed=1,drag=null,keys=new Set(),tap=null,render,stage=0,targetNight=0,vel=0,selected=-1,activeName='',lastLabel='',mapFloor=0,frameTimer,fadeTimer,lastLink='';
const homeView=()=>getLevel(cam.floor);
const turnOff=()=>{keys.clear();drag=null;tap=null;pad.forEach(b=>b.classList.remove('down'))};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function visit(index,initial=false){clear17();release9();doorStep=null;if(driver)stop8();lastDoor=null;cam.fixed=false;cam.stair=null;cam.ladder=null;mechanics.ride=0;
 const [floor,name,x,z,yaw,pitch]=stops[index];
 openStyles(false);$('#inspection').textContent='';cam.eyeAdjust=0;
 turnOff();selected=index;activeName=name;lastLabel='';
 if(explore.open)explore.close();if(info.open)info.close();
 Object.assign(cam,{x,z,yaw,pitch,floor,fov:1.145});
 if(!initial&&!reduced){let f=$('#veil');f.style.transition='none';f.style.opacity='.74';void f.offsetWidth;f.style.transition='opacity .25s';f.style.opacity='0'}
 mark();update();canvas.focus({preventScroll:true});
}
function changeLight(t,instant=false){
 targetNight=t;if(reduced||instant)cam.night=t;
 $('#day').setAttribute('aria-pressed',!t);$('#night').setAttribute('aria-pressed',!!t);mark()
}
function linksFor(){
 let {floor:y,x,z}=cam;
 if(y===0&&x> -1.92&&x<.051&&z>-.34&&z<2.45)return [[26,'Family living'],[23,'Bedroom level']];
 if(y===-1.65)return x>3.1&&z<2.578?[[10,'Upper gallery'],[23,'Bedrooms']]:[[23,'Bedroom level']];
 if(y===-3.15&&x>-2.35&&x<.01&&z>-.19&&z<2.641)return [[26,'Family living'],[34,'GF-2 landing']];
 if(y===-6.3&&z>-.12&&x>-2.16)return [[23,'Bedroom level']];
 return []
}
const outsideStops=[46,47,48,49,50],gardenNames=['Front garden','Family garden','Balinese Garden','Lower porch','MPR garden'];
function sector(c){
 if(c.ladder)return c.floor===0?0:-1;
 if(c.floor===3.15||c.stair||c.fixed)return -1;
 let {x,z,floor:y}=c;
 if(y===0&&((x<.13&&z>11.55)||(x>=.13&&x<3.59&&z>14.25)||(x>=3.59&&z>13.08)||(x>5.31&&z>7.4)||(x< -6.45&&z>5.45)||x>5.37&&z>5.5||x> -2.09&&x<.13&&z>9.6))return 0;
 if(y===-1.65&&x>4.86)return 1;
 if(y===-3.15&&(x< -4.16&&(z>2.42||x< -6.46)||x< -4.39&&z< -2.58||x< -2.21&&z< -3.8))return 2;
 if(y===-6.3){
 if(z< -5.53&&x>-.1||x>5.30||x>4.29&&z>0||x>4.31&&z< -1.87||x> -.5&&z< -4.73&&x<0)return 4;
 if(x< -2.18&&!(x> -6.283&&z>.372)||z< -3.89&&x<-.1)return 3
 }
 return -1
}
let returnView=null;
function openCamera(i){clear17();release9();doorStep=null;if(driver)stop8();
 turnOff();openStyles(false);if(explore.open)explore.close();
 if(!cam.fixed)returnView=[{...cam},selected,activeName];
 let [name,x,y,z,tx,ty,tz,fov,type]=house.cameras[i];
 mechanics.ride=0;Object.assign(cam,{x,z,ladder:null,stair:null,eyeAdjust:0,floor:y-1.536,yaw:Math.atan2(tx-x,z-tz),pitch:Math.atan2(ty-y,Math.hypot(tx-x,tz-z)),fov,fixed:true,lens:i});
 selected=-1;lastLabel='';lastLink='!';$('#inspection').textContent=type+'  ·  Simulated field of view';
 mark();update();canvas.focus({preventScroll:true})
}
function closeCamera(){
 let [c,i,n]=returnView;let t=cam.theme,l=cam.night;
 Object.assign(cam,c,{theme:t,night:l,fixed:false});selected=i;activeName=n;lastLabel='';lastLink='!';
 $('#inspection').textContent='';mark();update()
}
function viewMode(){return cam.fixed?4:cam.floor===3.15?5:sector(cam)>=0?3:homeView()}
function ride(sign){
 mechanics.clock=performance.now();
 if(cam.ladder){turnOff();mechanics.ride=sign;cam.yaw=cam.ladder.turn+(sign<0?Math.PI:0);cam.pitch=sign*.29}
 else{visit(sign>0?57:56,true);mechanics.ride=sign}
 mark()
}
function externalControls(){
 let mode=viewMode(),section=sector(cam);
 let ladder=cam.floor===3.15?cam.x< -5.42&&Math.abs(cam.z-climb14.deck)<.77:cam.x< -6.471&&Math.abs(cam.z-climb14.z)<1.12;
 let key=[mode,cam.fixed?cam.lens:section,selected,ladder,!!cam.ladder].join('/');
 if(key===lastLink)return;
 lastLink=key;stairLinks.innerHTML='';$('#guide').style.opacity='0';
 function add(label,action,on){
  let b=document.createElement('button');b.textContent=label;
  b.onclick=action;b.setAttribute('aria-pressed',!!on);stairLinks.append(b);return b
 }
 if(cam.fixed){
  let n=house.cameras.length;
  add('‹ Previous',()=>openCamera((cam.lens+n-1)%n));
  let select=document.createElement('select');select.setAttribute('aria-label','Camera view');
  house.cameras.forEach(([name],i)=>select.add(new Option(('0'+(i+1)).slice(-2)+'  '+name,i)));
  select.value=cam.lens;select.onchange=()=>openCamera(+select.value);stairLinks.append(select);
  add('Next ›',()=>openCamera((cam.lens+1)%n));add('Return to walk',closeCamera,true);
 }else if(cam.ladder){
 add('Climb',()=>ride(1));add('Descend',()=>ride(-1))
 }else if(mode===5){
 for(let i of groups[3][0].slice(1))add(stops[i][1],()=>visit(i),selected===i);
 if(ladder)add('Descend',()=>ride(-1))
 }else{
 gardenNames.forEach((name,i)=>add(name,()=>visit(outsideStops[i]),i===section));
 if(section===0)add(ladder?'Climb':'Ladder access',()=>ladder?ride(1):visit(57));
 if(section===3||section===4)add('Pond steps & seating',()=>visit(61),selected===61);
 if(section===2){add('Garage terrace',()=>visit(58),selected===58);add('Bay window walk',()=>visit(65),selected===65)}
 }
}
function touches(){
 let pts=new Map,init;
 function dist(){let [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')return;
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){tap=null;drag=null;canvas.setPointerCapture(e.pointerId);init=[dist(),cam.fov];e.stopImmediatePropagation()}
 },true);
 canvas.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2&&init){zoom(init[1]*init[0]/Math.max(7,dist())-cam.fov);e.stopImmediatePropagation()}
 },true);
 for(let k of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(k,e=>{pts.delete(e.pointerId);init=null},true)
}


function update(){
 refresh8();
 let mode=viewMode(),name=cam.fixed?house.cameras[cam.lens][0]:cam.ladder?'Terrace ladder':cam.stair?'Staircase':selected===57||selected===58||selected===61||selected===65?activeName:mode===3?gardenNames[sector(cam)]:selected>=0?activeName:locate(cam.floor,cam.x,cam.z);
 let idTag=name+mode+cam.floor;
 if(lastLabel!==idTag){
 $('#room').textContent=name;
 $('#tag').textContent=cam.fixed?'CAMERA '+String(cam.lens+1).padStart(2,'0')+'   /   '+house.cameras.length:mode===3?'OUTSIDE   /   0'+(sector(cam)+1):names[levels.indexOf(cam.floor)];
 $$('#tabs button').slice(0,6).forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
 document.body.classList.toggle('external',mode>=3);document.body.classList.toggle('fixed',mode===4);
 lastLabel=idTag
 }
 if(mode>=3){externalControls();return}
 let localLinks=contextualLinks(),list=localLinks||linksFor(),id=String(list);
 if(id!==lastLink){
 stairLinks.innerHTML='';list.forEach(([i,t,room])=>{
 if(i===-901){controls17(room);return}
 let b=document.createElement('button');b.innerHTML='<svg><use href="#'+(localLinks?'look':'steps')+'"/></svg>'+t;b.onclick=()=>i===-900?focusBath(2,2):i<=-3?actuate(-3-i):i<0?focusBath(room,-1-i):visit(i);stairLinks.append(b)});
 lastLink=id
 }
 $('#guide').style.opacity=(list.length||stage)?'0':'1'
}
function mapPlan(f){
 mapFloor=f;
 $$('#mapTabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===f));
 let available=groups[f],ids=available.flatMap(g=>g.slice(1)),here=selected>=0?selected:stops.findIndex(v=>v[1]===locate(cam.floor,cam.x,cam.z));
 const slabs=house.floors.filter(q=>getLevel(q[0])===f);
 let mini=Math.min(...slabs.map(v=>v[1])),maxi=Math.max(...slabs.map(v=>v[3])),minz=Math.min(...slabs.map(v=>v[2])),maxz=Math.max(...slabs.map(v=>v[4]));
 const scale=30,W=(maxi-mini)*scale+38,H=(maxz-minz)*scale+40;
 const X=x=>(x-mini)*scale+19,Y=z=>(z-minz)*scale+20;
 function rect(x,z,r,s,fill,stroke='none',width=1){
 return '<rect x="'+X(x)+'" y="'+Y(z)+'" width="'+Math.max(.3,(r-x)*scale)+'" height="'+Math.max(.3,(s-z)*scale)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'}
 let svg='<svg viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Choose a room on the floor plan">';
 for(let [y,x,z,r,s,m] of slabs)svg+=rect(x,z,r,s,(x===-8.41||x===-8.42||x===5.786||x===-6.459&&z>.3)?'#d1deca':m==='758c481'?'#bed5af':m.startsWith('ac5')?'#e1c8ad':y===-1.65?'#ccdbcc':'#fffcf5','#948975',1.12);
 if(f===3){
   svg+='<polygon points="'+house.roof16.shade.map(([x,z])=>X(x)+','+Y(z)).join(' ')+'" stroke="#267260" fill="#d7ece2"><title>Solar canopy</title></polygon>';
   for(let q of house.roof16.racks)svg+=rect(...q,'#a0c193','#5c885e');
 }
 for(let [y,x,z,r,s,kind] of house.obstacles){
 if(getLevel(y)!==f)continue;
 svg+=rect(x,z,r,s,kind===0?'#48574e':'#e0d6c4',kind===0?'#48574e':'#b5a995',kind===0?1.14:.5)}
 if(f!==3){svg+=rect(.013,.06,4.189,2.29,'#dedace','#708076',1.15);
 for(let i=0;i<11;i++)svg+=rect(.01+i*.299,.078,.033+i*.299,2.29,'#877f6c');
 svg+=rect(.012,1.141,3.176,1.206,'#5b655b');}
 const label=(x,z,txt)=>'<text x="'+X(x)+'" y="'+Y(z)+'" text-anchor="middle" font-size="10" letter-spacing="1.55" fill="#776d59" font-weight="600">'+txt+'</text>';
 if(f==0)svg+=label(2.035,4.174,'OPEN BELOW');
 
 // V3. Services sit under the same numbered tour stops.
 const serveFloor=y=>y < -4 ? 2 : getLevel(y);
 for(let [y,name,x,z,u,v] of house.soffits){
   if(serveFloor(y)!==f)continue;
   svg+='<g stroke-dasharray="3 2" fill-opacity=".21"><title>'+name+' · Concealed services</title>'+rect(x,z,u,v,'#82c3b4','#367d72',.95)+'</g>';
 }
 for(let [y,what,x,z,h,name,notes,rotation] of house.services){
   if(serveFloor(y)!==f)continue;
   if(what=='data'&&name.endsWith(' camera')){
    let ci=house.cameras.findIndex(q=>q[0]+' camera'===name);
    svg+='<g class="camera" transform="translate('+X(x)+' '+Y(z)+')" data-cam="'+ci+'" role="button" tabindex="0" style="cursor:pointer"><title>'+name+'</title><circle r="8" fill="#753647" stroke="white"/><text y="3" font-size="9" fill="white" text-anchor="middle">'+(ci+1)+'</text></g>';continue;
   }
   const col=({light:'#c27915',wall:'#c27915',water:'#4275ae',air:'#007375',fan:'#388478',extract:'#388478',switch:'#7c4f36',power:'#7c4f36',data:'#485778',box:'#485778'})[what];
   let shape=({light:'<circle r="3.25" fill="#f8ca68"/><path d="M-2 -2L2 2 M-2 2L2 -2"/>',
   wall:'<path d="M-3 0H3 M0 0V2"/><circle cy="3" r="2" fill="#ffce71"/>',
   fan:'<circle r="6"/><path d="M0 -5L0 0 4 2 M0 0L-4 2" stroke-width="1.8"/>',
   extract:'<circle r="3.5"/><path d="M0 -3V3 M-3 0H3"/>',
   water:'<path d="M0 -5 Q-6 1 -3 4 Q0 7 3 4 Q6 1 0 -5Z"/>',air:'<path d="M-9 0H9 M-9 2H9 M0 2V8 M-2 6L0 8 2 6" stroke-width="1.6"/>',
   switch:'<rect x="-2" y=".3" width="4" height="3"/>',
   power:'<circle cy="2" r="2.6"/><path d="M-1 1V3 M1 1V3"/>',
   box:'<rect x="-3" y=".3" width="6" height="3.4"/>',
   data:'<path d="M0 0L3 3 0 6 -3 3Z"/>'})[what];
   svg+='<g transform="translate('+X(x)+' '+Y(z)+') rotate('+(rotation*180/Math.PI)+')" stroke="'+col+'" fill="#fffaf1" stroke-width="1.03"><title>'+name+(notes?' · '+notes:'')+'</title>'+shape+'</g>';
 }

 let listing=$('#listing');listing.innerHTML='';
 let n=0;
 for(let [title,...items] of available){
 let h=document.createElement('h3');h.textContent=title;listing.append(h);
 for(let id of items){
 let v=stops[id],b=document.createElement('button'),num=++n;
 let on=here===id?'on':'';
 b.innerHTML='<span>'+String(num).padStart(2,'0')+'</span>'+v[1];b.onclick=()=>visit(id);b.className=on;
 b.onmouseenter=()=>$('#pin'+id)?.classList.add('on');
 b.onmouseleave=()=>{if(id!==here)$('#pin'+id)?.classList.remove('on')};
 listing.append(b);
 let x=X(v[6]),z=Y(v[7]),rad=f===0?15.1:f===3?10.3:12.5;
 svg+='<g role="button" tabindex="0" id="pin'+id+'" class="pin '+on+'" data-id="'+id+'" aria-label="'+v[1]+'" transform="translate('+x+' '+z+')"><title>'+v[1]+'</title><circle r="'+rad+'"/><text y="4.3">'+num+'</text></g>'
 }}
 if(f===homeView()){
 let x=X(cam.x),z=Y(cam.z);
 svg+='<g pointer-events="none" transform="translate('+x+' '+z+') rotate('+(cam.yaw*180/Math.PI)+')" fill="#e17c31" stroke="#fff9ed" stroke-width="1.6"><path d="M0 -14 6 -2 0 -4 -6 -2 Z"/><circle r="5.5"/></g>'
 }
 $('#svgwrap').innerHTML=svg+'</svg>';
 for(let b of $$('.camera')){b.onclick=()=>openCamera(+b.dataset.cam);b.onkeydown=e=>{if(e.key==='Enter')b.click?.()||openCamera(+b.dataset.cam)}}
 for(let b of $$('.pin')){
 b.onclick=()=>visit(+b.dataset.id);
 b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.onclick()}}
 }
 listing.scrollTop=0
}
function showMap(){if(driver)pause8(true);if(cam.fixed)closeCamera();openStyles(false);if(explore.open){explore.close();return}turnOff();mapPlan(homeView());explore.showModal();$('#listing .on')?.scrollIntoView({block:'nearest'})}
function mark(){dirty=true;if(!tick&&!document.hidden)tick=requestAnimationFrame(draw)}
function draw(now){
 tick=0;if(document.hidden)return;const dt=Math.min(.067,(now-prev)/1000||.016);prev=now;
 let before=dirty;dirty=false;if(glide8(now)||align9(now))before=true;
 let key=k=>keys.has(k)?1:0;
 let dz=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown'),dx=key('KeyD')-key('KeyA');
 let da=key('ArrowRight')-key('ArrowLeft'),dp=key('KeyQ')-key('KeyE');
 let moving=!cam.fixed&&(dx||dz||da||dp||tap);
 if(driver&&!driver.paused){play8(Math.min(.125,dt*rate13));before=true}
 if(moving&&!driver){
 cam.yaw+=da*dt*1.55;cam.pitch=clamp(cam.pitch+dp*dt*1.085,-1.39,1.39);
 let step=dt*(key('ShiftLeft')||key('ShiftRight')?2.68:1.57)/Math.max(1,Math.hypot(dx,dz));
 if(dx||dz||tap){
 clear17();if(cam.eyeAdjust){cam.eyeAdjust=0;cam.fov=1.145;$('#inspection').textContent=''}
 selected=-1;let a=cam.yaw;
 if(tap){
 let pace=Math.min(tap.l,1.82*dt);tap.l-=pace;
 moveBy(cam,Math.sin(tap.a)*pace,-Math.cos(tap.a)*pace);if(tap.l<.001)tap=null
 }else moveBy(cam,step*(Math.cos(a)*dx+Math.sin(a)*dz),step*(Math.sin(a)*dx-Math.cos(a)*dz))
 }
 lastMove=now;before=true;stage=1;update()
 }
 if(cam.night!==targetNight){
 cam.night+=clamp(targetNight-cam.night,-dt*2.35,dt*2.35);
 if(Math.abs(cam.night-targetNight)<.003)cam.night=targetNight;before=true
 }
 const elapsed=driver?0:clamp((now-(mechanics.clock??now))/1000,.001,.91);
 mechanics.clock=now;
 if(mechanics.ride&&!cam.fixed&&!explore.open&&!info.open){
  const up=mechanics.ride>0;
  if(dx||dz||tap)mechanics.ride=0;
  else{
   selected=-1;
   const start=cam.ladder?.p??(up?0:1);
   const step=reduced?10:elapsed*1.367;
   const lead=cam.ladder?0:Math.max(0,up?cam.z-climb14.z:cam.x-climb14.entry);
   let t=up?0:Math.PI/2;
   if(lead>step){if(up)cam.z-=step;else cam.x-=step}
   else t=onClimb14(cam,start*climb14.length+(up?1:-1)*(step-lead));
   cam.yaw=t+(up?0:Math.PI);
   cam.pitch=up?.376-.52*t/(Math.PI/2):-.395-.23*(1-t/(Math.PI/2));
   if(!cam.ladder&&cam.floor===(up?3.15:0)){mechanics.ride=0;cam.pitch=-.118}
   else mark();
   update();before=true;
  }
 }
 for(let i=0;i<mechanics.state.length;i++){
  const t=mechanics.target[i],p=mechanics.state[i];
  if(t!==p&&elapsed){mechanics.state[i]=reduced&&!driver?t:p+clamp(t-p,-elapsed*changeRate18(i),elapsed*changeRate18(i));before=true;mark()}
 }
 if(tickFlow17(dt))before=true;
 if(before){
 if(!driver)refresh8();
 render(cam);

 }
 if(moving||cam.night!==targetNight)mark();
}
function zoom(v){cam.fov=clamp(cam.fov+v,.402,1.741);mark()}

// The walkthrough and free walk share the same camera and movable fittings.
const wrap8=t=>Math.atan2(Math.sin(t),Math.cos(t)), lerp8=(a,b,t)=>a+(b-a)*t, ease8=t=>t*t*(3-2*t);
let driver=null,nearKey='',focused=null,lastDoor=null,focusUntil=0;
function candidates(){
 if(cam.fixed||cam.stair||cam.ladder||driver)return [];
 let list=[];
 for(let a of goods){
  if(a.f!==cam.floor)continue;
  const door=a.kind==='door';
  let dx=a.x-cam.x,dz=a.z-cam.z,d=Math.hypot(dx,dz);
  if(d>(door?2.86:2.43)||!door&&!(a.chair&&cam.z<-1.91&&cam.x>.11)&&a.key!=='seat'&&a.key!=='ledge'&&dx*a.s-dz*a.c<-.109)continue;
  let dir=Math.abs(wrap8(Math.atan2(dx,-dz)-cam.yaw));
  let p=Math.atan2(a.y-1.536-(cam.eyeAdjust||0),d),dp=Math.abs(p-cam.pitch);
  if(dir>(door?1.15:1.08)&&d>.42||dp>(door?1.36:1.39)&&d>.52)continue;
  let blocked=false;
  for(let t=.1;t<d-.14;t+=.09){
   let x=cam.x+t*dx/d,z=cam.z+t*dz/d;
   if(areas[levels.indexOf(cam.floor)].blocks.some(q=>!q[5]&&inside(x,z,q[1],q[2],q[3],q[4]))||doorList.some(b=>b!==a&&b.f===cam.floor&&doorHits(b,mechanics.state[b.id],x,z,.006))){blocked=true;break}
  }
  if(!blocked)list.push([dir+dp*.84+d*.138-(door?.155:0),a])
 }
 list.sort((a,b)=>a[0]-b[0]);
 if(lastDoor&&lastDoor.f===cam.floor&&mechanics.target[lastDoor.id]&&Math.hypot(cam.x-lastDoor.x,cam.z-lastDoor.z)<3.5&&!list.some(t=>t[1]===lastDoor))list.push([1,lastDoor]);
 return list.map(q=>q[1])
}
function refresh8(){
 let box=$('#focus8'),sel=$('#pick8'),act=$('#act8');
 if(!box||shot9)return;
 let list=candidates(),key=list.map(a=>a.id+'.'+mechanics.target[a.id]).join(',');
 if(sticky9){
   let [x,z,y,p]=anchor9;
   if(cam.fixed||driver||cam.floor!==sticky9.f||Math.hypot(cam.x-x,cam.z-z)>.024||Math.abs(wrap8(y-cam.yaw))>.088||Math.abs(cam.pitch-p)>.079){sticky9=null;nearKey=''}
   else{list=[sticky9,...list.filter(o=>o!==sticky9)];key='s'+list.map(a=>a.id+'.'+mechanics.target[a.id]).join(',')}
  }
  box.hidden=!list.length;
 if(!list.length){nearKey='';focused=null;return}
 if(key!==nearKey){
  const same=nearKey.replace(/\.[01]/g,'')===key.replace(/\.[01]/g,'');
  nearKey=key;sel.innerHTML='';sel.hidden=list.length<2;
  for(let a of list){
   let opt=document.createElement('option');opt.value=a.id;
   opt.textContent=(a.rack?'Type '+a.rack+' hanger':a.name)+(list.filter(b=>b.name===a.name).length>1?' · '+(1+list.filter(b=>b.name===a.name&&b.id<a.id).length):'');
   sel.append(opt)
  }
  focused=same&&list.includes(focused)?focused:list[0];sel.value=String(focused.id);
  if(list.length===1)$('#label8').textContent=focused.rack?'Type '+focused.rack+' hanger':focused.name;
  $('#label8').hidden=list.length>1
 }
 if(!focused)return;
 if(performance.now()>focusUntil)act.textContent=focused.chair?(mechanics.target[focused.id]?'Straighten':'Recline'):focused.gate?(mechanics.target[focused.id]?'Close & lock':'Unlock & open'):focused.key==='docking'?(mechanics.target[focused.id]?'Lower shutter':'Raise shutter'):(mechanics.target[focused.id]?'Close':'Open')+(focused.kind==='door'?' door':'');
}

// Approach the selected fitting first, then start its mechanism with the camera at rest.
let shot9=null,sticky9=null,anchor9=null;
function release9(){
 shot9=null;sticky9=null;anchor9=null;
 if($('#act8'))$('#act8').disabled=false
}
function commit9(id,value,a){
 mechanics.clock=performance.now();mechanics.target[id]=value;
 if(a?.kind==='door')lastDoor=value?a:null;
 if(a){
  sticky9=a;anchor9=[cam.x,cam.z,cam.yaw,cam.pitch];
  nearKey=''
 }
 $('#act8').disabled=false;
 lastLink='!';focusUntil=0;update();mark();
 canvas.focus({preventScroll:true})
}
function lookAt9(id,value,a,from){
 if(driver||shot9)return;
 turnOff();sticky9=null;
 const p=from||{x:cam.x,z:cam.z},door=a?.kind==='door';
 let focus=a;
 if(id===0)focus={x:-1.891,z:7.789,y:1.478,w:.872,h:1.115};
 if(id===1)focus={x:.175,z:-1.986,y:1.216,w:2.157,h:2.426};
 if(id===2)focus={x:4.157,z:-3.742,y:1.479,w:2.763,h:1.788};
 if(id===5)focus={x:-5.075,z:6.057,y:.581,w:1.685,h:1.212};
 if(!focus){commit9(id,value,a);return}
 if(id===0)Object.assign(p,{x:-.767,z:7.609});
 if(id===5)Object.assign(p,{x:-3.678,z:6.494});
 if(id===3||id===4)Object.assign(p,{x:2.069,z:9.195});
 if(id===1&&value){
  const side=cam.x>.032&&cam.z< -1.833;
  if((Math.abs(cam.x-.028)<.245&&cam.z> -2.985&&cam.z< -1.602)||(Math.abs(cam.z+1.824)<.238&&cam.x>-.197&&cam.x<1.104)){
   Object.assign(p,side?{x:.346,z:-2.299}:{x:-.36,z:-1.678})
  }
 }
 let x=focus.x,z=focus.z,y=focus.y;
 if(a&&(a.kind==='storage'||a.rack||a.chair)&&id>5){
  // Use the accessible face of the cabinet. Only take a step back when the floor is clear.
  const sep=()=>Math.hypot(x-p.x,z-p.z);
  let cx=p.x,cz=p.z,front=(p.z-z)*a.c-(p.x-x)*a.s;
  const side=(p.x-x)*a.c+(p.z-z)*a.s;
  let goal=Math.max(.729,Math.min(1.46,.41+.418*Math.max(a.h,a.w)));
  if(front>0&&front<goal){
   let gap=Math.min(.74,goal-front);
   const tx=cx-gap*a.s-clamp(side,-.34,.34)*a.c,tz=cz+gap*a.c-clamp(side,-.34,.34)*a.s;
   for(let k=1;k<=30;k++){
    let u=lerp8(cx,tx,k/30),v=lerp8(cz,tz,k/30);
    if(!allowed(a.f,u,v,.143)||a.f===-6.3&&v>1.045&&u>-.18||[0,-3.15].includes(a.f)&&u>-.21&&u<0&&v>0&&v<2.39)break;
    p.x=u;p.z=v
   }
  }
  if(a.key==='landingRight'){x=3.068;z=1.496}
  if(a.key==='kit26'&&sep()<.6)y=2.477;
  // Check the entire short move, including opened leaves, before choosing a less oblique view.
  function position(u,v){
   if(Math.hypot(cam.x-u,cam.z-v)>(a.key==='kit26'||a.chair?2.64:1.55))return false;
   for(let j=1;j<=50;j++){
    if(!allowed(a.f,lerp8(cam.x,u,j/50),lerp8(cam.z,v,j/50),.138))return false
   }
   p.x=u;p.z=v;return true
  }
  if(a.chair){
   // Frame the moving leg rest as well as the top of the backrest.
   if(cam.x<.601)position(.317,a.chair===1?-2.229:-4.89);
   else if(!position(3.26,a.chair===1?-4.57:-2.885))position(3.211,z);
   x=1.38
  }
  if(a.rack){
   // The mechanism can sweep across the user's eye line. First find a
   // clear view from the path on this side of the same wall.
   if(!position(...a.watch)){
    const gap=a.reach+.42;
    position(a.x-gap*a.s,a.z+gap*a.c)
   }
   if(value&&hangerSweep19(a,p.x,p.z,.142)){
    $('#act8').textContent='Step clear';focusUntil=performance.now()+1080;
    setTimeout(()=>{focusUntil=0;refresh8()},1140);return
   }
   const reach=a.rack===1?.36:.24;
   x-=a.s*reach;z+=a.c*reach;
  }
  if(a.key==='gasBay'){
   // Position the observer off the travel path, keeping the castors and ledge in frame.
   position(4.692,14.83);
   if(value&&inside(p.x,p.z,3.41,14.21,4.23,15.45)){
    $('#act8').textContent='Step clear';focusUntil=performance.now()+1080;
    setTimeout(()=>{focusUntil=0;refresh8()},1140);return
   }
  }
  if(a.key==='kit26'){if(!position(1.418,11.959))position(1.704,11.812);y=a.y}
  if(a.key==='arunWear'||a.key==='masterWear'){
   if(!position(1.164,-2.278)&&!position(1.079,-2.039)){
    if(cam.z> -1.66)position(.862,-1.425);
    else position(1.128,-1.993)
   }
  }
 }
 const h=Math.hypot(x-p.x,z-p.z),height=a?.gate?(a.h>1.4?.995:.668):door?1.05:y;
 const low=height<.86;
 const ey=a?.chair&&p.x<.601?.14:a?.rack?(a.rack===1?(a.f===0?.612:.474):.258):door?-.065:low?-.264:id===5?-.221:height>2.2?.047:-.054;
 const eye=1.536+ey;
 let tilt=Math.atan2(height-eye,Math.max(h,.003)),yaw=Math.atan2(x-p.x,p.z-z);
 if(id===0){yaw=Math.atan2(-1.156,-.491);tilt=.023}
 const aspect=(typeof innerWidth==='number'&&innerHeight)?innerWidth/innerHeight:1.6;
 const scale=Math.max(1,Math.min(1.35,1/aspect));
 const span=Math.hypot(h,height-eye);
 const size=Math.max(Math.min(a?.gate?(a.h>1.4?2.02:1.26):door?1.86:focus.h,2.42),Math.min(focus.w,3.1)/aspect);
 let lens=clamp(Math.max(1.042,2*Math.atan2(size*.645,span)/scale),1.012,1.649);
 if(id===1||id===2)lens=1.41;
 if(a?.chair)lens=rackLens19(h>1.75?1.05:1.35,aspect);
 if(id===3||id===4)lens=1.354;
 if(a?.key==='gasBay'){tilt=Math.atan2(.05-(eye-.486),Math.max(.37,h-.135));lens=aspect<1?1.53:1.345}
 if(a?.rack){
   const drop=a.f===0?.45:a.f===-3.15?.15:p.x>6.1?.15:0;
   tilt=Math.atan2(height-(a.rack===1?.03:0)-eye+drop,Math.max(.31,h));
   lens=rackLens19(a.rack===1?.787:a.w>1.4?1.318:1.173,aspect)
  }
  let travel=Math.hypot(cam.x-p.x,cam.z-p.z),ang=wrap8(yaw-cam.yaw);
 // Cap the tilt when looking almost vertically at a high loft.
 tilt=clamp(tilt,-1.353,1.353);
 let ms=reduced?1:Math.min(1380,213+320*Math.max(Math.abs(ang),Math.abs(tilt-cam.pitch),travel*1.46));
 shot9={a,id,value,when:performance.now(),ms,start:[cam.x,cam.z,cam.yaw,cam.pitch,cam.fov,cam.eyeAdjust||0],end:[p.x,p.z,cam.yaw+ang,tilt,lens,ey]};
 $('#act8').disabled=true;
 if(a)$('#act8').textContent='Framing…';
 mark()
}
function align9(now){
 const t=shot9;
 if(!t)return false;
 if(driver||cam.fixed||keys.size||drag||tap||info.open||explore.open||!stylesMenu.hidden){release9();nearKey='';return false}
 const u=clamp((now-t.when)/t.ms,0,1);
 const f=ease8(u);
 [cam.x,cam.z,cam.yaw,cam.pitch,cam.fov,cam.eyeAdjust]=t.start.map((s,i)=>lerp8(s,t.end[i],f));
 if(u===1&&now>t.when+t.ms+(reduced?0:98)){
  shot9=null;commit9(t.id,t.value,t.a)
 }
 mark();return true
}
function operate9(){
 if(driver||!focused||doorStep||shot9)return;
 let a=focused,id=a.id,target=1-mechanics.target[id];
 if(a.kind==='door'){
  for(let k=0;k<=20;k++)if(doorHits(a,k/20,cam.x,cam.z,.145)){
   if(queue8(a,target))return;
   $('#act8').textContent='Step clear';focusUntil=performance.now()+1080;
   setTimeout(()=>{focusUntil=0;refresh8()},1140);return
  }
 }
 lookAt9(id,target,a)
}
function rackLens19(lens,aspect){
 return Math.min(2.115,2*Math.atan(Math.tan(lens*.5)*Math.max(1,(lens<1?1.57:1.28)/(aspect*Math.max(1,Math.min(1.35,1/aspect))))))
}
function frame9(d,v,yaw,pitch){
 let [angle,p,lens,hold,seconds]=v,change=wrap8(angle-yaw),f0=cam.fov;
 if(v[5]===19)lens=rackLens19(lens,typeof innerWidth==='number'&&innerHeight?innerWidth/innerHeight:1.6);
 let t=Math.max(seconds,Math.abs(change)/1.52);
 return {time:t+hold,frame(s){
  let r=ease8(Math.min(1,s/t));
  cam.yaw=yaw+change*r;cam.pitch=lerp8(pitch,p,r);cam.fov=lerp8(f0,lens,r);if(v[5]===19)cam.eyeAdjust=r*(v[6]||0)
 }}
}

function tourUI(){
 const d=driver;
 $('#trip8').hidden=!d;$('#start8').setAttribute('aria-pressed',!!d);
 document.body.classList.toggle('guided8',!!d);
 if(!d){scrub13=hover13=null;nearKey='';lastLabel=lastLink='!';return}
 $('#hold8').textContent=d.paused?'Resume':'Pause';
 $('#stage8').textContent=itinerary[d.n]?.[0]||'Terrace';
 paintTimeline13(d);
 $('#speed8').textContent=d.speed+'×';
 $('#detail8').textContent=d.detail||'';
}
function stop8(){clear17();
 if(!driver)return;
 if(lastDoor&&!mechanics.target[lastDoor.id])lastDoor=null;
 driver=null;turnOff();cam.eyeAdjust=0;selected=-1;mechanics.ride=0;
 tourUI();update();mark();canvas.focus({preventScroll:true})
}
function pause8(value){
 if(!driver)return;
 hover13=null;driver.paused=value??!driver.paused;
 if(!driver.paused){
   driver.reframe=null;
   if(driver.clock>=driver.line.total)seek13(0);
   let a=driver.pose;
   if(a&&(Math.abs(wrap8(a[0]-cam.yaw))>.002||Math.abs(a[1]-cam.pitch)>.002||Math.abs(a[2]-cam.fov)>.002))
    driver.reframe={y:cam.yaw,p:cam.pitch,f:cam.fov,u:0};
  }
 turnOff();tourUI();mark()
}
function start8(){
 if(driver){pause8();return}
 clear17();if(cam.fixed)closeCamera();
 release9();doorStep=null;openStyles(false);turnOff();lastDoor=null;selected=-1;lastLabel='';lastLink='!';
 if(explore.open)explore.close();if(info.open)info.close();
 mechanics.ride=0;mechanics.state.fill(0);mechanics.target.fill(0);
 mechanics.state[5]=mechanics.target[5]=1;
 Object.assign(cam,{floor:0,x:-3.15,z:18.494,yaw:.117,pitch:.02,eyeAdjust:0,fov:1.166,stair:null,ladder:null,fixed:false});
 scrub13=hover13=null;
 driver={n:0,step:null,clock:0,elapsed:0,paused:false,speed:1,detail:'',line:timeline13()};
 initRange13(driver);seek13(0);
 $('#inspection').textContent='';tourUI();update();mark();canvas.focus({preventScroll:true})
}
function tripSegment(d,rec){
 let [name,k,v,note]=rec,yaw=cam.yaw,pitch=cam.pitch;
 d.detail=note||'';
 if(k==='flow')return {time:v[2],frame(){}};
 if(k==='frame')return frame9(d,v,yaw,pitch);
 if(k==='look'){
  let delta=wrap8(v[0]-yaw),turn=Math.max(.28,Math.abs(delta)/1.43,Math.abs(pitch-v[1])/.91);
  return {time:turn+v[2],frame(t){let f=ease8(Math.min(1,t/turn));cam.yaw=yaw+delta*f;cam.pitch=lerp8(pitch,v[1],f)}}
 }
 if(k==='event'){
  let [id,target,duration,label]=v;
  d.detail=label+' · '+(label==='Theatre recliners'?target?'Recline':'Straighten':id===2?target?'Raise':'Lower':id===5?target?'Extend':'Fold':id===1?target?'Close':'Open':target?'Open':'Close');
  let a=goods.find(q=>q.id===id);if(a?.kind==='door')lastDoor=target?a:null;
  for(let key of (Array.isArray(id)?id:[id]))mechanics.target[key]=target;
  return {time:duration,frame(){}}
 }
 if(k==='ladder'){
  d.detail='Climbing the garden stair to the terrace';
  return {time:7.11,frame(t){
   const r=clamp(t/7.11,0,1),d=r<.1?r*r/.2:r>.9?.9-(1-r)*(1-r)/.2:r-.05;
   const u=onClimb14(cam,climb14.length*d/.90);
   cam.yaw=1.571*ease8(clamp((d/.9-.678)/.306,0,1));
   cam.pitch=.386-.60*ease8(clamp((d/.9-.283)/.43,0,1))+.08*u/(Math.PI/2)
  }}
 }
 let fInitial=cam.fov,lift19=cam.eyeAdjust>.15?cam.eyeAdjust:0;
 let [f,pts]=v,steps=k==='stair',lens=[0],total=0;
 for(let i=1;i<pts.length;i++){
  let a=pts[i-1],b=pts[i];total+=Math.hypot(a[0]-b[0],a[1]-b[1],steps?b[4]-a[4]:0);lens.push(total)
 }
 function at(s){
  let j=1;while(j<lens.length-1&&lens[j]<s)j++;
  let q=pts[j-1],r=pts[j],g=clamp((s-lens[j-1])/(lens[j]-lens[j-1]||1),0,1);
  return [lerp8(q[0],r[0],g),lerp8(q[1],r[1],g),g<.5?q:r,steps?lerp8(q[4],r[4],g):0]
 }
 function heading(s){
  if(k==='pond'){let a=at(s);return Math.atan2(-1.052-a[0],a[1]+4.562)}
  let x=at(s-.115),z=at(s+Math.min(.56,total*.66));
  return Math.atan2(z[0]-x[0],x[1]-z[1])
 }
 let delta=wrap8(heading(0)-yaw),turn=Math.max(.145,Math.abs(delta)/1.56),pace=steps?.826:k==="pond"?.686:1.164,duration=total/pace+.38;
 return {time:duration+turn,frame(t,dt){
  cam.fov=lerp8(fInitial,1.166,ease8(Math.min(1,t/.642)));
  let r=clamp((t-turn)/duration,0,1),e=Math.min(.175,.36/duration);
  let l=total*(r<e?r*r/(2*e):r>1-e?1-e-(1-r)*(1-r)/(2*e):r-e/2)/(1-e);
  let [x,z,p,h]=at(l);
  cam.x=x;cam.z=z;cam.floor=steps?p[2]:f;
  cam.stair=steps&&p[3]!==null?{upper:p[3],y:h}:null;
  let tilt=k==='pond'?Math.atan2(-1.426+.483*clamp((-x-.11)/1.086,0,1),Math.hypot(x+1.052,z+4.562)):steps?(at(l+.47)[3]<at(l-.37)[3]?-.327:.041):-.127;
  if(t<=turn){let u=ease8(t/turn);cam.yaw=yaw+delta*u;cam.pitch=lerp8(pitch,tilt,u)}
  else{cam.yaw+=clamp(wrap8(heading(l)-cam.yaw)*(1-Math.exp(-dt*7.4)),-dt*2.275,dt*2.275);cam.pitch+=(tilt-cam.pitch)*(1-Math.exp(-dt*5))}
  cam.eyeAdjust=lift19*(1-ease8(Math.min(1,t/.737)))+.014*Math.sin(l*8.34)*Math.sin(Math.PI*r);
 }}
}

// Build the timeline on the first tour only. A segment carries a small start
// snapshot and its analytic animation, never images or additional model data.
let line13=null,scrub13=null,hover13=null;
const rate13=1.085;
function pose13(){
 const {x,z,floor,yaw,pitch,fov,stair,ladder,eyeAdjust}=cam;
 return {x,z,floor,yaw,pitch,fov,stair,ladder,eyeAdjust};
}
function timeline13(){
 if(line13)return line13;
 const parts=[],chapters=[],saved=pose13(),initial=mechanics.state.slice();
 let total=0,previous='',sim={};
 for(let n=0;n<itinerary.length;n++){
  let rec=itinerary[n],start=pose13(),from=mechanics.state.slice(),step=tripSegment(sim,rec);
  if(rec[0]!==previous){chapters.push(total);previous=rec[0]}
  const to=mechanics.target.slice(),moving=[];
  for(let i=0;i<to.length;i++)if(from[i]!==to[i]){
   moving.push(i);mechanics.state[i]=from[i]+clamp(to[i]-from[i],-changeRate18(i)*step.time,changeRate18(i)*step.time)
  }
  // Yaw and pitch during motion have a damped response. Sample just those
  // two channels so the view is independent of frame rate and seek history.
  let angles=null;
  if(['walk','stair','pond'].includes(rec[1])){
   let count=Math.max(1,Math.ceil(40*step.time)),dt=step.time/count;
   angles=new Float64Array(2*count+2);angles[0]=cam.yaw;angles[1]=cam.pitch;
   for(let i=1;i<=count;i++){
    step.frame(i===count?step.time:i*dt,dt);angles[i*2]=cam.yaw;angles[i*2+1]=cam.pitch
   }
  }else step.frame(step.time,step.time);
  parts.push({n,start,from,to,moving,step,angles,at:total,door:lastDoor,detail:sim.detail});
  total+=step.time
 }
 Object.assign(cam,saved);lastDoor=null;
 for(let i=0;i<initial.length;i++)mechanics.target[i]=mechanics.state[i]=initial[i];
 line13={parts,total,chapters};return line13
}
function part13(t){
 let a=0,b=line13.parts.length;
 while(a+1<b){let j=(a+b)>>1;if(line13.parts[j].at<=t)a=j;else b=j}
 return line13.parts[a]
}
function sample13(part,elapsed){
 Object.assign(cam,part.start);
 part.step.frame(elapsed,0);
 const a=part.angles;
 if(a){
  const n=a.length/2-1,k=clamp(n*elapsed/part.step.time,0,n),i=Math.min(n-1,Math.floor(k)),r=k-i;
  cam.yaw=lerp8(a[2*i],a[2*i+2],r);cam.pitch=lerp8(a[2*i+1],a[2*i+3],r)
 }
}
function position13(d,t,force=false){
 const part=part13(t),changed=force||part.n!==d.n||!d.step;
 d.clock=t;d.n=part.n;d.step=part.step;d.elapsed=clamp(t-part.at,0,d.step.time);
 if(changed){
  d.detail=part.detail;lastDoor=part.door;
  for(let i=0;i<part.from.length;i++){mechanics.state[i]=part.from[i];mechanics.target[i]=part.to[i]}
 }
 for(const i of part.moving)mechanics.state[i]=part.from[i]+clamp(part.to[i]-part.from[i],-changeRate18(i)*d.elapsed,changeRate18(i)*d.elapsed);
 sample13(part,d.elapsed);
 const rec17=itinerary[part.n];
 if(rec17[1]==='flow'){
   const [key,id,duration]=rec17[2],label=setFlow17(key,id,d.elapsed,duration);
   if(label!==d.detail){d.detail=label;$('#detail8').textContent=label}
 }else cam.flow=null;
 d.pose=[cam.yaw,cam.pitch,cam.fov];
 if(changed)tourUI();else paintTimeline13(d);
 update();mark()
}
function seek13(t){
 if(!driver||!Number.isFinite(t))return;
 driver.reframe=null;mechanics.ride=0;
 position13(driver,clamp(t,0,driver.line.total),true)
}
function play8(dt){
 const d=driver;
 if(!d||d.paused||info.open||explore.open||!stylesMenu.hidden)return;
 if(d.reframe){
  let a=d.reframe;a.u=Math.min(1,a.u+dt*1.225);let u=ease8(a.u);
  cam.yaw=a.y+wrap8(d.pose[0]-a.y)*u;cam.pitch=lerp8(a.p,d.pose[1],u);cam.fov=lerp8(a.f,d.pose[2],u);
  if(a.u>=1)d.reframe=null;mark();return
 }
 if(d.clock>=d.line.total){stop8();return}
 position13(d,Math.min(d.line.total,d.clock+dt*d.speed))
}
function stamp13(t){
 const s=Math.floor(t/rate13+1e-5);
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
function initRange13(d){
 const marks=$('#ticks13');
 marks.innerHTML='';
 for(const at of d.line.chapters.slice(1)){
  const i=document.createElement('i');i.style.left=(at/d.line.total*100)+'%';marks.append(i)
 }
 $('#seek13').max=String(d.line.total/rate13);
 $('#total13').textContent=stamp13(d.line.total)
}
function place13(c,n){
 const zone=sector(c),title=itinerary[n][0];
 const room=c.ladder?'Terrace ladder':c.stair?'Staircase':zone>=0?gardenNames[zone]:locate(c.floor,c.x,c.z);
 return !room||title.toLowerCase().includes(room.toLowerCase())?title:title+' · '+room
}
function tooltip13(d){
 const tip=$('#preview13');
 if(!d||!d.paused&&hover13===null&&!scrub13){tip.hidden=true;return}
 const t=hover13??d.clock,part=part13(t);
 let label;
 if(t===d.clock)label=place13(cam,part.n);
 else{
  const live=cam;
  // Predict the actual room for this timestamp on a temporary camera.
  try{cam={};sample13(part,t-part.at);label=place13(cam,part.n)}finally{cam=live}
 }
 const f=(100*t/d.line.total)+'%';
 tip.style.left=f;tip.style.transform='translateX(-'+f+')';
 tip.textContent=stamp13(t)+'  ·  '+label;tip.hidden=false
}
function paintTimeline13(d){
 const bar=$('#seek13'),p=(100*d.clock/d.line.total)+'%';
 $('#bar8').style.width=p;$('#thumb13').style.left=p;
 bar.value=String(d.clock/rate13);
 const seconds=stamp13(d.clock);
 if(seconds!==d.shown||d.n!==d.shownPart||d.paused){
  $('#elapsed13').textContent=seconds;
  bar.setAttribute('aria-valuetext',seconds+' of '+stamp13(d.line.total)+' · '+place13(cam,d.n));
  d.shown=seconds;d.shownPart=d.n
 }
 if(hover13===null||scrub13)tooltip13(d)
}
function bindRange13(){
 const rail=$('#seek13');
 function at(e){
  const rect=$('#bar8').parentElement.getBoundingClientRect();
  return clamp((e.clientX-rect.left)/Math.max(1,rect.width),0,1)*driver.line.total
 }
 function preview(e){
  if(!driver||scrub13||e.pointerType==='touch')return;
  hover13=at(e);tooltip13(driver)
 }
 rail.onpointerdown=e=>{
  if(!driver||scrub13||e.button!==0)return;
  e.preventDefault();e.stopPropagation();rail.focus({preventScroll:true});rail.setPointerCapture(e.pointerId);
  scrub13={id:e.pointerId,resume:!driver.paused};hover13=null;
  pause8(true);seek13(at(e))
 };
 rail.onpointermove=e=>{
  if(!driver)return;
  if(!scrub13){preview(e);return}
  if(e.pointerId===scrub13.id){e.preventDefault();seek13(at(e))}
 };
 rail.onpointerenter=preview;
 rail.onpointerleave=()=>{hover13=null;tooltip13(driver)};
 function release(e){
  if(!driver||scrub13?.id!==e.pointerId)return;
  const resume=scrub13.resume&&e.type==='pointerup';
  if(e.type==='pointerup')seek13(at(e));
  scrub13=hover13=null;
  if(resume&&driver.clock<driver.line.total)pause8(false);else tooltip13(driver)
 }
 rail.onpointerup=rail.onpointercancel=rail.onlostpointercapture=release;
 rail.oninput=e=>{
  if(!driver||scrub13)return;
  const pos=+e.target.value*rate13;hover13=null;seek13(pos);
  if(driver.clock>=driver.line.total)pause8(true)
 };
 rail.onkeydown=e=>{
  if(!driver||e.altKey||e.metaKey||e.ctrlKey)return;
  const jumps={ArrowRight:5,ArrowUp:5,ArrowDown:-5,ArrowLeft:-5,PageUp:30,PageDown:-30};
  const code=e.code||e.key;
  if(!(code in jumps)&&code!=='Home'&&code!=='End')return;
  e.preventDefault();e.stopPropagation();hover13=null;
  seek13(code==='Home'?0:code==='End'?driver.line.total:driver.clock+rate13*jumps[code]);
  if(driver.clock>=driver.line.total)pause8(true)
 };
 rail.oncontextmenu=e=>e.preventDefault()
}

function bind8(){
 bindRange13();
 $('#start8').onclick=start8;$('#hold8').onclick=()=>pause8();$('#stop8').onclick=stop8;
 $('#speed8').onclick=()=>{if(driver){driver.speed=({1:1.5,1.5:2,2:.75,.75:1})[driver.speed];tourUI()}};
 $('#act8').onclick=operate9;
 $('#pick8').onchange=e=>{if(shot9||doorStep)return;focused=goods.find(a=>a.id===+e.target.value);refresh8()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&driver){scrub13=hover13=null;pause8(true)}if(!document.hidden){tick=0;mark()}})
}

let doorStep=null;
function queue8(a,target){
 const sx=cam.x,sz=cam.z,side=(sz-a.z)*a.c-(sx-a.x)*a.s;
 let best=null,score=Infinity;
 for(let j=0;j<40;j++){
  let dx=Math.cos(j*Math.PI/20),dz=Math.sin(j*Math.PI/20);
  for(let i=1;i<=35;i++){
   let r=i*.04,x=sx+r*dx,z=sz+r*dz;
   if(r>score||((z-a.z)*a.c-(x-a.x)*a.s)*side<0||!allowed(cam.floor,x,z,.132))break;
   let clear=true;
   for(let k=0;k<=24;k++)if(doorHits(a,k/24,x,z,.195)){clear=false;break}
   if(!clear)continue;
   let cost=r*(1+.32*(1+Math.sin(cam.yaw)*dx-Math.cos(cam.yaw)*dz))+.23*Math.abs(wrap8(Math.atan2(a.x-x,z-a.z)-cam.yaw));
   if(cost<score){score=cost;best={a,target,sx,sz,x,z,begin:performance.now(),duration:reduced?1:190+680*r}}
   break
  }
 }
 if(!best)return false;
 turnOff();doorStep=best;mark();return true
}
function glide8(now){
 let step=doorStep;
 if(!step)return false;
 if(driver||cam.fixed||cam.floor!==step.a.f||keys.size||drag||tap||info.open||explore.open||!stylesMenu.hidden){doorStep=null;return false}
 let r=clamp((now-step.begin)/step.duration,0,1),t=ease8(r);
 cam.x=lerp8(step.sx,step.x,t);cam.z=lerp8(step.sz,step.z,t);
 if(r===1){
  lookAt9(step.a.id,step.target,step.a);
  focusUntil=0;doorStep=null
 }
 update();mark();return true
}


function bind(){
 bind8();
 initStyles();touches();
 $$('#tabs button').slice(0,6).forEach((b,i)=>b.onclick=()=>i===3?visit(46):i===4?openCamera(0):i===5?visit(51):visit(homes[i]));
 $$('#mapTabs button').forEach((b,i)=>b.onclick=()=>mapPlan(i));
 $('#showMap').onclick=showMap;$('#day').onclick=()=>changeLight(0);$('#night').onclick=()=>changeLight(1);
 $('#helpButton').onclick=()=>{if(driver)pause8(true);openStyles(false);turnOff();info.showModal()};
 for(const d of [explore,info]){
 d.querySelector('.close').onclick=()=>d.close();d.onclose=()=>{canvas.focus({preventScroll:true});mark()};
 d.addEventListener('click',e=>{let r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()})
 }
 const full=$('#full');
 if(!document.fullscreenEnabled)full.style.display='none';
 full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
 document.addEventListener('fullscreenchange',()=>{full.querySelector('use').setAttribute('href',document.fullscreenElement?'#shrink':'#expand');mark()});
 window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.code;
 if(!explore.open&&!info.open&&e.target.tagName!=='SELECT'){
  if(driver&&k==='Escape'){stop8();e.preventDefault();return}
  if(k==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();if(driver)pause8();else operate9();return}
  if(k==='KeyT'&&!e.repeat){start8();return}
  if(driver&&['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','KeyA','KeyW','KeyS','KeyD','KeyE','KeyQ'].includes(k)){e.preventDefault();return}
 }
 if(explore.open||info.open){if(k==='KeyM'&&explore.open)explore.close();return}
 if(k==='Escape'&&!stylesMenu.hidden){openStyles(false);styleButton.focus();return}
 if(k==='Digit4'){visit(46);return}
 if(k==='Digit6'){visit(51);return}
 if(k==='Digit5'){openCamera(0);return}
 if(cam.fixed&&k==='Escape'){closeCamera();return}
 if(cam.fixed&&['ArrowLeft','ArrowRight'].includes(k)&&e.target.tagName!=='SELECT'){openCamera((cam.lens+(k==='ArrowRight'?1:house.cameras.length-1))%house.cameras.length);return}
 if(cam.fixed&&e.target.tagName==='SELECT')return;
 if(k==='KeyV'&&!e.repeat){pickStyle((cam.theme+1)%5);return}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyS','KeyD','KeyW','KeyQ','KeyE','ShiftLeft','ShiftRight'].includes(k)){
 e.preventDefault();if(!stylesMenu.hidden)openStyles(false);tap=null;keys.add(k);for(let b of pad)if(b.dataset.move===k)b.classList.add('down');mark();return}
 if(k==='Minus'||k==='Equal'||k==='NumpadAdd'||k==='NumpadSubtract'){zoom(k==='Minus'||k==='NumpadSubtract'?.05:-.05);return}
 if(e.repeat)return;
 if(k==='KeyM')showMap();else if(k==='KeyF')full.click();else if(k==='KeyN')changeLight(1-targetNight);else if(k==='Home'){e.preventDefault();visit(8)}
 else if(k==='Slash'||k==='F1'){$('#helpButton').click();e.preventDefault()}
 else if(/^Digit[123]$/.test(k))visit(homes[+k.at(-1)-1])
 });
 window.addEventListener('keyup',e=>{keys.delete(e.code);for(let b of pad)if(b.dataset.move===e.code)b.classList.remove('down');mark()});
 window.addEventListener('blur',turnOff);window.addEventListener('resize',mark);
 for(let b of pad){
 b.onpointerdown=e=>{e.preventDefault();tap=null;b.setPointerCapture(e.pointerId);b.classList.add('down');keys.add(b.dataset.move);mark()};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{b.classList.remove('down');keys.delete(b.dataset.move);mark()};
 b.oncontextmenu=e=>e.preventDefault()
 }
 canvas.onpointerdown=e=>{
 if(cam.fixed||e.button!==0||drag)return;if(driver&&!driver.paused)pause8(true);
 tap=null;canvas.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,a:cam.yaw,p:cam.pitch,id:e.pointerId,moved:false}
 };
 canvas.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<3.5)return;
 drag.moved=true;let k=cam.fov*1.66/Math.min(950,innerHeight);
 cam.yaw=drag.a-dx*k;cam.pitch=clamp(drag.p+dy*k,-1.39,1.39);
 stage=1;update();mark()
 };
 canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.moved){
 let a=cam.yaw+Math.atan((e.clientX*2-innerWidth)/innerHeight*Math.tan(cam.fov/2));
 tap={a,l:.79};stage=1
 }
 if(driver)tap=null;drag=null;mark()
 };
 canvas.onpointercancel=canvas.onlostpointercapture=()=>{if(driver)tap=null;drag=null;mark()};
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*.049)},{passive:false});

}
function issue(e){let b=$('#loading');b.style.opacity=1;b.style.pointerEvents='auto';b.textContent=e.message||String(e)}
try{
 render=sceneHost.render;bind();
 let [index,night,map,style]=location.hash.slice(1).split(',');
 pickStyle(clamp(Math.floor(+style||0),0,4));
 visit(index!==''&&stops[+index]?+index:8,true);changeLight(+night===1?1:0,true);
 render(cam);
 if(map==='camera')openCamera(Math.max(0,Math.min(10,Math.floor(+index||0))));if(map==='styles')openStyles(true);if(angles[selected]&&(map==='shower'||map==='basin'||map==='steam'&&selected===2))focusBath(selected,map==='shower'?1:map==='steam'?2:0);if(map==='map')showMap();if(map==='help')info.showModal();
 requestAnimationFrame(()=>{let l=$('#loading');l.style.opacity=0;l.style.pointerEvents='none'});
}catch(e){issue(e);console.error(e)}
