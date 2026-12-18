'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const canvas=$('#view'),explore=$('#explore'),info=$('#info'),pad=$$('#pad button'),stairLinks=$('#links');
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const groups=[
 [['Entrance & dining',8,9,6,7,16,15],['Gallery & living',10,14,11,12,13],['Parents’ suite',3,4,5],['Master suite',0,1,2]],
 [['Family living · half-landing',26,27,29,28],['Bedroom level',23,24,25],['Abhiraami’s suite',20,21,22],['Arundhati’s suite',17,18,19]],
 [['Study & cinema',30,31,32],['Lower landing',34,33,35]]
];
groups[0].push(['Entrance & garden',36,37,38,39],['Kitchen & utility details',40,41,45]);
groups[1].push(['Zen garden',42]);
groups[2].push(['Porch & garden',43,44]);
groups[3]=[['Roof terrace',51,52,53,54,55,56]];groups[0].push(['Outside',46,57]);groups[1].push(['Family garden',47],['Garage terrace',58]);groups[2].push(['Outside',49,50]);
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
 styleButton.onclick=()=>openStyles(stylesMenu.hidden);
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
 6:[[40,'Breakfast counter'],[41,'Fridge & racks']],7:[[38,'Utility entrance'],[45,'Porch view']],
 9:[[16,'Patio basin'],[39,'Garden steps']],15:[[16,'Patio basin']],16:[[15,'Powder room'],[39,'Garden steps']],
 24:[[25,'Garden entry'],[42,'Zen garden']],25:[[42,'Zen garden'],[24,'Paludarium']],42:[[24,'Paludarium']],
 35:[[43,'Lower porch'],[44,'Lower garden']],43:[[35,'Sit-out'],[44,'Lower garden']],44:[[35,'Sit-out'],[43,'Lower porch']],
 36:[[37,'Upper porch'],[38,'Utility entrance']],37:[[36,'Entrance lobby'],[38,'Utility entrance']],38:[[45,'Porch view'],[7,'Utility']],45:[[37,'Upper porch'],[38,'Utility entrance']],
 39:[[16,'Patio basin'],[9,'Dining']],40:[[41,'Fridge & racks'],[6,'Kitchen']],41:[[40,'Breakfast counter'],[7,'Utility']]
};
const angles={
 2:[[3.625,-1.469,2.532,-.543,-.297,1.412],[4.947,-1.604,4.583,-.263,.106,1.59]],
 5:[[-5.201,9.955,-4.503,10.853,-.317,1.49],[-5.974,9.885,-5.789,11.243,.055,1.554]],
 19:[[3.625,-1.469,2.532,-.543,-.297,1.412],[4.916,-1.585,4.657,-.263,.112,1.603]],
 22:[[-1.839,-3.453,-.942,-2.152,-.304,1.272],[-1.871,-3.467,-2.083,-2.145,.105,1.593]],
 33:[[3.807,-1.524,2.958,-.316,-.33,1.355],[4.954,-1.541,4.717,-.302,.055,1.57]]
};
function focusBath(index,mode){
 let [x,z,tx,tz,pitch,fov]=angles[index][mode];
 turnOff();selected=index;activeName=stops[index][1];
 Object.assign(cam,{x,z,pitch,fov,yaw:Math.atan2(tx-x,z-tz),eyeAdjust:mode?-.18:-.184});
 $('#inspection').textContent=mode===0?'Countertop basin and western WC':index===2?'Rain shower, twin shoulder sprays and six body jets. The slim unit with a blue display controls the steam.':(index===19||index===22)?'Rain and shoulder showers, four body jets, hand shower, spout and six thermostatic controls':'Shower area with a glass partition';
 mark();update();canvas.focus({preventScroll:true})
}
function actuate(i){
  turnOff();
  let open=1-mechanics.target[i];
  if(i===0&&open)Object.assign(cam,{x:-.767,z:8.235,yaw:Math.atan2(-1.24,-.21),pitch:.042,fov:1.145});
  if(i===1&&open&&Math.abs(cam.x)<.239&&cam.z> -3.45&&cam.z<-.7){
   let x=cam.x>0?.296:-.296;if(allowed(cam.floor,x,cam.z))cam.x=x;else visit(31)
  }
  mechanics.clock=performance.now();mechanics.target[i]=open;lastLink='!';update();mark();canvas.focus({preventScroll:true})
}
function contextualLinks(){
 let index=selected>=0?selected:stops.findIndex(v=>v[1]===locate(cam.floor,cam.x,cam.z));
 if(index===-1&&cam.floor===0&&cam.z>9.6&&cam.z<13.11&&cam.x> -2.09&&cam.x<.13)return [[37,'Upper porch'],[38,'Utility entrance']];
 if(angles[index])return [[-1,'Basin & WC',index],[-2,index===2?'Jets & steam':index===19||index===22?'Rain & jets':'Shower',index]];
 if(cam.floor===0&&!cam.stair&&cam.z>6.9&&cam.z<9.59&&cam.x> -2.09&&cam.x<1.85)
  return [[-3,mechanics.target[0]?'Close picture':'Reveal DB'],...(nearby[index]||[])];
 if(cam.floor===-6.3&&cam.z<-.1&&(cam.x<1.76||cam.z<-1.86))
  return [[-4,mechanics.target[1]?'Open partition':'Close partition'],[-5,mechanics.target[2]?'Lower screen':'Raise screen']];
 return nearby[index]||null;
}

const homes=[8,26,30],names=['GF   /   Ground floor','GF-1   /   Half-landing','GF-1   /   Bedroom level','GF-2   /   Lower floor','TERRACE   /   Roof level'];
let cam={x:0,z:0,floor:0,yaw:0,pitch:0,night:0,fov:1.145};
let tick=0,dirty=true,prev=0,lastMove=0,speed=1,drag=null,keys=new Set(),tap=null,render,stage=0,targetNight=0,vel=0,selected=-1,activeName='',lastLabel='',mapFloor=0,frameTimer,fadeTimer,lastLink='';
const homeView=()=>getLevel(cam.floor);
const turnOff=()=>{keys.clear();drag=null;tap=null;pad.forEach(b=>b.classList.remove('down'))};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function visit(index,initial=false){cam.fixed=false;cam.stair=null;cam.ladder=null;mechanics.ride=0;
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
const outsideStops=[46,47,48,49,50],gardenNames=['Front garden','Family garden','Zen garden','Lower porch','MPR garden'];
function sector(c){
 if(c.ladder)return c.floor===0?0:-1;
 if(c.floor===3.15||c.stair||c.fixed)return -1;
 let {x,z,floor:y}=c;
 if(y===0&&((x<.13&&z>11.55)||(x>=.13&&x<3.59&&z>14.25)||(x>=3.59&&z>13.08)||(x>5.31&&z>7.4)||(x< -6.45&&z>5.45)||x>5.37&&z>5.5||x> -2.09&&x<.13&&z>9.6))return 0;
 if(y===-1.65&&x>4.86)return 1;
 if(y===-3.15&&(x< -4.16&&(z>2.42||x< -6.46)||x< -2.21&&z< -3.8))return 2;
 if(y===-6.3){
 if(z< -5.53&&x>-.1||x>5.30||x>4.29&&z>0||x>4.31&&z< -1.87||x> -.5&&z< -4.73&&x<0)return 4;
 if(x< -2.18&&!(x> -5.38&&z>.372)||z< -3.89&&x<-.1)return 3
 }
 return -1
}
let returnView=null;
function openCamera(i){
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
 if(cam.ladder){turnOff();mechanics.ride=sign;cam.yaw=sign*Math.PI*.5;cam.pitch=sign*.29}
 else{visit(sign>0?57:56,true);mechanics.ride=sign}
 mark()
}
function externalControls(){
 let mode=viewMode(),section=sector(cam);
 let ladder=cam.x< -5.42&&Math.abs(cam.z-6.303)<.77;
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
 for(let i=51;i<=56;i++)add(stops[i][1],()=>visit(i),selected===i);
 if(ladder)add('Descend',()=>ride(-1))
 }else{
 gardenNames.forEach((name,i)=>add(name,()=>visit(outsideStops[i]),i===section));
 if(section===0)add(ladder?'Climb':'Ladder access',()=>ladder?ride(1):visit(57));
 if(section===2)add('Garage terrace',()=>visit(58),selected===58);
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
 let mode=viewMode(),name=cam.fixed?house.cameras[cam.lens][0]:cam.ladder?'Terrace ladder':cam.stair?'Staircase':selected===57||selected===58?activeName:mode===3?gardenNames[sector(cam)]:selected>=0?activeName:locate(cam.floor,cam.x,cam.z);
 let idTag=name+mode+cam.floor;
 if(lastLabel!==idTag){
 $('#room').textContent=name;
 $('#tag').textContent=cam.fixed?'CAMERA '+String(cam.lens+1).padStart(2,'0')+'   /   '+house.cameras.length:mode===3?'OUTSIDE   /   0'+(sector(cam)+1):names[levels.indexOf(cam.floor)];
 $$('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
 document.body.classList.toggle('external',mode>=3);document.body.classList.toggle('fixed',mode===4);
 lastLabel=idTag
 }
 if(mode>=3){externalControls();return}
 let localLinks=contextualLinks(),list=localLinks||linksFor(),id=String(list);
 if(id!==lastLink){
 stairLinks.innerHTML='';list.forEach(([i,t,room])=>{
 let b=document.createElement('button');b.innerHTML='<svg><use href="#'+(localLinks?'look':'steps')+'"/></svg>'+t;b.onclick=()=>i<=-3?actuate(-3-i):i<0?focusBath(room,-1-i):visit(i);stairLinks.append(b)});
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
   const col=({light:'#c27915',wall:'#c27915',air:'#007375',fan:'#388478',extract:'#388478',switch:'#7c4f36',power:'#7c4f36',data:'#485778',box:'#485778'})[what];
   let shape=({light:'<circle r="3.25" fill="#f8ca68"/><path d="M-2 -2L2 2 M-2 2L2 -2"/>',
   wall:'<path d="M-3 0H3 M0 0V2"/><circle cy="3" r="2" fill="#ffce71"/>',
   fan:'<circle r="6"/><path d="M0 -5L0 0 4 2 M0 0L-4 2" stroke-width="1.8"/>',
   extract:'<circle r="3.5"/><path d="M0 -3V3 M-3 0H3"/>',
   air:'<path d="M-9 0H9 M-9 2H9 M0 2V8 M-2 6L0 8 2 6" stroke-width="1.6"/>',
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
 let x=X(v[6]),z=Y(v[7]),rad=f===0?15.1:12.5;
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
function showMap(){if(cam.fixed)closeCamera();openStyles(false);if(explore.open){explore.close();return}turnOff();mapPlan(homeView());explore.showModal();$('#listing .on')?.scrollIntoView({block:'nearest'})}
function mark(){dirty=true;if(!tick&&!document.hidden)tick=requestAnimationFrame(draw)}
function draw(now){
 tick=0;if(document.hidden)return;const dt=Math.min(.067,(now-prev)/1000||.016);prev=now;
 let before=dirty;dirty=false;
 let key=k=>keys.has(k)?1:0;
 let dz=key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown'),dx=key('KeyD')-key('KeyA');
 let da=key('ArrowRight')-key('ArrowLeft'),dp=key('KeyQ')-key('KeyE');
 let moving=!cam.fixed&&(dx||dz||da||dp||tap);
 if(moving){
 cam.yaw+=da*dt*1.55;cam.pitch=clamp(cam.pitch+dp*dt*1.085,-1.39,1.39);
 let step=dt*(key('ShiftLeft')||key('ShiftRight')?2.68:1.57)/Math.max(1,Math.hypot(dx,dz));
 if(dx||dz||tap){
 if(cam.eyeAdjust){cam.eyeAdjust=0;cam.fov=1.145;$('#inspection').textContent=''}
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
 const elapsed=clamp((now-(mechanics.clock??now))/1000,.001,.91);
 mechanics.clock=now;
 if(mechanics.ride&&!cam.fixed&&!explore.open&&!info.open){
  const up=mechanics.ride>0;
  if(dx||dz||tap)mechanics.ride=0;
  else{
   selected=-1;let remain=cam.ladder?3.88*(up?1-cam.ladder.p:cam.ladder.p):(up?-7.08-cam.x:cam.x+6.17)+3.88;
   moveBy(cam,Math.min(remain+.032,reduced?5:elapsed*1.67)*mechanics.ride,0);
   if(!cam.ladder&&cam.floor===(up?3.15:0)){mechanics.ride=0;cam.pitch=-.118}
   else mark();
   update();before=true;
  }
 }
 for(let i=0;i<3;i++){
  const t=mechanics.target[i],p=mechanics.state[i];
  if(t!==p){mechanics.state[i]=reduced?t:p+clamp(t-p,-elapsed*1.39,elapsed*1.39);before=true;mark()}
 }
 if(before){

 render(cam);

 }
 if(moving||cam.night!==targetNight)mark();
}
function zoom(v){cam.fov=clamp(cam.fov+v,.402,1.741);mark()}
function bind(){
 initStyles();touches();
 $$('#tabs button').forEach((b,i)=>b.onclick=()=>i===3?visit(46):i===4?openCamera(0):i===5?visit(51):visit(homes[i]));
 $$('#mapTabs button').forEach((b,i)=>b.onclick=()=>mapPlan(i));
 $('#showMap').onclick=showMap;$('#day').onclick=()=>changeLight(0);$('#night').onclick=()=>changeLight(1);
 $('#helpButton').onclick=()=>{openStyles(false);turnOff();info.showModal()};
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
 if(cam.fixed||e.button!==0||drag)return;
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
 drag=null;mark()
 };
 canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;mark()};
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.sign(e.deltaY)*.049)},{passive:false});

}
function issue(e){let b=$('#loading');b.style.opacity=1;b.style.pointerEvents='auto';b.textContent=e.message||String(e)}
try{
 render=sceneHost.render;bind();
 let [index,night,map,style]=location.hash.slice(1).split(',');
 pickStyle(clamp(Math.floor(+style||0),0,4));
 visit(index!==''&&stops[+index]?+index:8,true);changeLight(+night===1?1:0,true);
 render(cam);
 if(map==='camera')openCamera(Math.max(0,Math.min(10,Math.floor(+index||0))));if(map==='styles')openStyles(true);if(angles[selected]&&(map==='shower'||map==='basin'))focusBath(selected,map==='shower'?1:0);if(map==='map')showMap();if(map==='help')info.showModal();
 requestAnimationFrame(()=>{let l=$('#loading');l.style.opacity=0;l.style.pointerEvents='none'});
}catch(e){issue(e);console.error(e)}
