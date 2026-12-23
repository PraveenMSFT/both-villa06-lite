;(function(){
// V19 | The Full vertex shader normalizes normals before interpolation.
// Check the packed leaves directly so a collapsed tip cannot blacken a face.
'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),dir=process.argv[2]||'.';
const M=JSON.parse(fs.readFileSync(dir+'/scene.js','utf8').slice(12,-1));
const broad=new Set([0x3a7951,0x779e42,0x7a3b43,0x296a48,0x99b84a,0x256757,0x646831]);
const velvet=new Set([0x852446,0x713536,0xb04444,0x65223c,0x173936,0x1e292b,0x254637,0x192f29]);
const seen=new Set(),count=[0,0,0];
let invalid=0,first='';
for(const p of M.parts){
 if(p.group>0)continue;
 const b=require('./packets.cjs')(dir,M,p),s=M.stride,d=M.lite?2:4,rgb=M.lite?14:32;
 const pos=i=>M.lite?b.readInt16LE(i)*.001:b.readFloatLE(i);
 const normal=i=>M.lite?b.readInt8(i)/127:b.readFloatLE(i);
 const h=M.lite?1:4;
 for(let i=0;i<s*p.vertices;i+=s){
  if((b[i+(M.lite?9:42)]&15)!==6||b[i+rgb+9]!==25)continue;
  const x=pos(i),z=pos(i+2*d);
  if(x<.2||x>3.59||z<14.12||z>15.8)continue;
  const y=pos(i+d);if(y<-.55||y>3.13)continue;
  const c=b.readUIntBE(i+rgb,3),k=broad.has(c)?1:velvet.has(c)?2:0;
  count[k]++;if(k)seen.add(c);
  const j=i+3*d,n=Math.hypot(normal(j),normal(j+h),normal(j+2*h));
  if(!Number.isFinite(n)||n<.92||(k&&Math.abs(n-1)>.015)){
    invalid++;
    if(!first)first=' at '+[x,y,z].map(t=>t.toFixed(4)).join(', ')+' (#'+c.toString(16)+')';
  }
 }
}
A.equal(invalid,0,invalid+' bad kitchen planter normals, first'+first);
A.equal(seen.size,broad.size+velvet.size,'missing leaf colours on the two planter tiers');
A(count[0]>1000&&count[1]>1100&&count[2]>1600,'missing kitchen planting');
console.log('Kitchen planter passed. '+count.reduce((a,b)=>a+b,0)+' finite foliage normals, including all broad and velvet leaf tips.');

})();

;(function(){
// Decode the finished packets. The roof rack must remain fixed, taut and clear of the route.
'use strict';
const A=require('node:assert/strict'),F=require('node:fs'),root=process.argv[2]||'.';
const load=n=>F.readFileSync(root+'/'+n+'.js','utf8');
const H=JSON.parse(load('plan').slice(12).split(';')[0]),M=JSON.parse(load('scene').slice(12,-1));
const eps=.0015,close=(x,a,t=eps)=>Math.abs(x-a)<t;
const posts=[1.32,3.43].map(x=>({x,ends:new Set(),clamp:0,base:0,mount:0}));
const lines=Array.from({length:4},(_,i)=>({x:1.48+i*(1.79/3),samples:[],a:0,b:0}));
for(const part of M.parts){
 if(part.group>0)continue;
 const b=require('./packets.cjs')(root,M,part),axis=M.lite?2:4,offset=M.lite?14:32;
 const pos=i=>M.lite?b.readInt16LE(i)/1000:b.readFloatLE(i);
 for(let i=0;i<part.vertices*M.stride;i+=M.stride){
  const x=pos(i);if(x<1.24||x>3.51)continue;
  const z=pos(i+2*axis);if(z<2.37||z>5.39)continue;
  const y=pos(i+axis)-3.15;if(y<-.001||y>1.98)continue;
  const c=b.readUIntBE(i+offset,3);
  for(const p of posts){
   if(c===0x374546&&close(z,5.32,.0275)&&close(Math.abs(x-p.x),.026)){
    if(close(y,.018))p.ends.add(0);
    if(close(y,1.867))p.ends.add(1)
   }
   if(c===0x687978&&close(z,2.453)&&close(Math.abs(x-p.x),.037)&&y>1.72)p.clamp++;
   if(c===0x414b4c&&close(z,2.453)&&close(Math.abs(x-p.x),.038))p.mount++;
   if(c===0x687978&&close(z,5.32,.069)&&close(Math.abs(x-p.x),.067)&&close(y,0))p.base++
  }
  if(c===0x657478){
   const k=lines.find(q=>close(q.x,x,.006));A(k,'unexpected free wire');
   A.equal(b[i+offset+9],25,'line lost fixed outside material');
   A(y>1.875&&y<1.899,'wire outside tension envelope');k.samples.push(z)
  }
  if(c===0xacb7b6&&close(y,1.891,.019)){
   const k=lines.find(q=>close(q.x,x,.012));
   if(k&&close(z,2.546,.021))k.a++;
   if(k&&close(z,5.252,.021))k.b++
  }
 }
}
for(const q of lines){
 const a=q.samples.sort((x,y)=>x-y);
 A(q.a&&q.b,'missing terminal eye at '+q.x);
 A(close(a[0],2.606)&&close(a.at(-1),5.109),'wire does not reach terminals at '+q.x);
 for(let i=1;i<a.length;i++)A(a[i]-a[i-1]<.316,'discontinuous terrace wire')
}
for(const p of posts){
 A(p.clamp&&p.mount&&p.base&&p.ends.size===2,'incomplete terrace fixing at '+p.x);
 const obs=H.obstacles.filter(r=>r[0]===3.15&&r[1]<p.x&&r[3]>p.x&&r[2]<5.32&&r[4]>5.32);
 A.equal(obs.length,1,'rack post obstacle missing or overlapped');
 const r=obs[0];
 A(close(r[3]-r[1],.134)&&close(r[4]-r[2],.134),'footing mismatch')
}
function clearance(){
 for(const x of [1.86,2.11,2.49])for(let i=0;i<=90;i++)
  A(allowed(3.15,x,2.14+i*.039,.17),'obstruction in open drying aisle')
}
eval(load('plan')+';'+load('walk')+';('+clearance.toString()+')()');
console.log('Four fixed terrace lines, eight eyes, two canopy clamps, both footings and clear access below verified.');

})();

;(function(){
// Exercise the four actual interactive wall racks, including seek and reversal.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),root=process.argv[2]||'.';
const read=n=>fs.readFileSync(root+'/'+n+'.js','utf8');
const M=JSON.parse(read('scene').slice(12,-1)),tour=read('tour'),view=read('view');
const racks=Array.from({length:4},()=>new Map());
for(const p of M.parts){
 if(p.group>0)continue;
 const q=require('./packets.cjs')(root,M,p),s=M.stride;
 const value=i=>M.lite?q.readInt16LE(i)*.001:q.readFloatLE(i);
 for(let i=0;i<p.vertices*s;i+=s){
  const f=q[i+(M.lite?23:41)]-6;
  if(f<0||f>3)continue;
  const role=q[i+(M.lite?9:42)]>>4;
  if(!racks[f].has(role))racks[f].set(role,[]);
  racks[f].get(role).push([value(i),value(i+(M.lite?2:4)),value(i+(M.lite?4:8))])
 }
}
const document={body:null,hidden:false,createElement:el,querySelector:get,querySelectorAll:()=>[]};
function el(tag){return {tag,hidden:true,open:false,children:[],classList:{add(){},remove(){},toggle(){}},append(...items){this.children.push(...items)},set innerHTML(v){this.children=[];this.html=v},get innerHTML(){return this.html},setAttribute(){},focus(){},style:{},close(){this.open=false}}}
const els={};function get(k){return els[k]??=el(k)}
document.body=el('body');
const innerWidth=390,innerHeight=844,matchMedia=()=>({matches:false}),requestAnimationFrame=()=>1;
assert(view.includes('gl.uniform4fv(u.hang19,racksPose19(mechanics.state))'));
eval(read('plan')+';'+read('walk')+';'+read('journey')+';'+tour.slice(0,tour.indexOf('function bind()'))+';('+verify19.toString()+')()');
function verify19(){
 render=()=>{};
 const wanted=[['lineKitchen',1,0,5.30,10.32],['linePowder',2,0,5.38,6.53],['lineFamily',1,-1.65,4.937,3],['lineBali',2,-3.15,-3.025,5.397]];
 assert.equal(drying19.length,4);
 const same=(x,z,e=.0017)=>Math.abs(x-z)<e;
 const corners=[];
 for(const [id,[key,type,f,x,z]] of wanted.entries()){
  const a=named[key],map=racks[id];
  assert.deepEqual([a.slot,a.rack,a.f,a.x,a.z],[id,type,f,x,z]);
  assert.deepEqual([...map.keys()].sort((a,b)=>a-b),type===1?[0,1,2,3,15]:[0,1,4,5,6,7,8,9,15]);
  const point=(x,z)=>[(x-a.x)*a.c+(z-a.z)*a.s,(z-a.z)*a.c-(x-a.x)*a.s];
  const fixed=map.get(15).map(([u,y,v])=>point(u,v)[1]);assert(same(Math.min(...fixed),0),'floating wall mount');
  const pieces=corners[id]=[];
  for(let [role,verts] of map){
    const range=i=>{let v=verts.map(q=>q[i]);return [Math.min(...v),Math.max(...v)]};
    for(const X of range(0))for(const Y of range(1))for(const Z of range(2))pieces.push([role,X,Y,Z])
  }
  const moving=()=>{
   const m=racksPose19(mechanics.state),b=a.slot*16;
   return pieces.map(([r,x,y,z])=>{
    if(r<4){
     let j=b+4*r;
     return [r,m[j]*x-m[j+1]*z+m[j+2],y,m[j+1]*x+m[j]*z+m[j+3]]
    }
    if(r<10)return [r,x+m[b+10]+(r-4)*m[b+14],y,z+m[b+11]+(r-4)*m[b+15]];
    return [r,x,y,z]
   })
  };
  // Sample the continuous sweep. Check nesting, extension and the jamb clearance.
  for(let i=0;i<=100;i++){
   mechanics.state[a.id]=i/100;
   const projected=moving().map(([r,u,y,v])=>[r,...point(u,v)]);
   const outer=Math.max(...projected.map(q=>q[2]));
   if(i===0)assert(outer<.19,key+' not stowed');
   if(i===100)assert(outer>(type===1?.79:a.w/2+.075),key+' not projected');
   if(type===2&&i===100){
    const tracks=Array.from({length:6},(_,j)=>Math.min(...projected.filter(q=>q[0]===j+4).map(q=>q[2])));
    for(let j=1;j<6;j++)assert(tracks[j]-tracks[j-1]>.076,'bar overlap')
   }
   for(const [r,t,h] of projected){
    assert(h>-.002&&h<a.reach+.012,key+' outside travel '+[i,t,h]);
    assert(Math.abs(t)<(type===2?a.w/2+.01:.493),key+' across jamb '+[i,t,h]);
   }
  }
  assert(!allowed(a.f,x-.25*a.s,z+.25*a.c,.13),'walk through open rack');
  mechanics.state[a.id]=0;
  assert(allowed(a.f,...a.watch,.17),key+' blocked inspection position');
  const home=stops.findIndex(v=>v[0]===a.f);
  visit(home,true);Object.assign(cam,{x:a.watch[0],z:a.watch[1],yaw:Math.atan2(a.x-a.watch[0],a.watch[1]-a.z),pitch:0});
  update();assert(candidates().includes(a),'not focusable '+key);
  for(const target of [1,0]){
   focused=a;operate9();assert(shot9&&shot9.id===a.id);align9(shot9.when+shot9.ms+250);
   assert.equal(mechanics.target[a.id],target);mechanics.state[a.id]=target;
   assert(allowed(a.f,cam.x,cam.z));assert.equal(get('#act8').disabled,false)
  }
  a.probe=moving
 }
 start8();
 let frames=0;
 for(const a of drying19){
  const demos=driver.line.parts.filter(p=>itinerary[p.n][1]==='event'&&itinerary[p.n][2][0]===a.id);
  assert.deepEqual(demos.map(q=>itinerary[q.n][2][1]),[1,0]);
  for(const [i,part] of demos.entries()){
   const pose=()=>[cam.x,cam.z,cam.yaw,cam.pitch,cam.eyeAdjust];
   seek13(part.at+.002);const at=pose();
   assert.deepEqual([cam.x,cam.z],a.watch);
   for(let j=0;j<=36;j++){
    seek13(part.at+.001+(part.step.time-.002)*j/36);
    assert.deepEqual(pose(),at);assert.equal(cam.floor,a.f);
    const h=cam.yaw,p=cam.pitch,cy=cam.floor+1.536+cam.eyeAdjust-(a.f===0?.45:.15);
    const aspect=innerWidth/innerHeight,Y=Math.tan(cam.fov*.5)*1.35;
    for(const [r,x,y,z] of a.probe()){
     const dx=x-cam.x,dz=z-cam.z,dy=y-cy,along=dx*Math.sin(h)-dz*Math.cos(h);
     const distance=along*Math.cos(p)+dy*Math.sin(p);
     const u=(dx*Math.cos(h)+dz*Math.sin(h))/(distance*Y*aspect);
     const v=(dy*Math.cos(p)-along*Math.sin(p))/(distance*Y);
     assert(distance>.04&&Math.abs(u)<1&&Math.abs(v)<1,a.key+' off screen '+[r,j,u,v])
    }
    frames++;
   }
   assert.equal(mechanics.state[a.id],i?0:1);
   seek13(part.at+.84);assert(same(mechanics.state[a.id],.5));
   const before=pose();pause8(true);play8(.49);assert.deepEqual(pose(),before);
   assert(same(mechanics.state[a.id],.5));pause8(false);
   seek13(part.at+part.step.time-.003);assert.equal(mechanics.state[a.id],i?0:1)
  }
 }
 assert(itinerary.some(r=>r[3]==='Permanent terrace drying lines'));stop8();
 console.log('All four wall racks verified. Four open/close pairs, hinges and bar travel, manual focus, pause and seek, '+frames+' portrait tour frames.')
}

})();
