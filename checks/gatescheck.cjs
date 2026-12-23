// Run node checks/gates.cjs <extracted application directory>
// Verify the rendered mesh after packing, plus the actual walk and lock code.
'use strict';
const fs=require('node:fs'),path=require('node:path'),check=require('node:assert/strict');
const dir=process.argv[2]||'.',read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const M=JSON.parse(read('scene.js').slice(12,-1)),plan=JSON.parse(read('plan.js').slice(12,-1));
const unpack=require(path.resolve(dir,'checks/packets.cjs'));
const nodes=[],ids=new Map(),graph=[],edges=new Map(),stems=new Set(),wing=[new Set(),new Set()];
function point(x,y,z){
 const key=[x,y,z].map(q=>Math.round(q*100000)).join(',');
 if(!ids.has(key)){ids.set(key,nodes.length);nodes.push([x,y,z]);graph.push(new Set())}
 return ids.get(key)
}
function link(a,b){
 graph[a].add(b);graph[b].add(a);
 const key=Math.min(a,b)+','+Math.max(a,b);
 edges.set(key,(edges.get(key)||0)+1);
}
const gates=[
 ['ladderGate',0,11.773,-8.235,-6.431,-7.13,1.79,-.45],
 ['patioGate',0,13.026,5.329,7.074,5.944,1.79,-.45],
 ['loungeGate',3.15,2.83,-2.033,-.952,-1.49,1.132,0]
];
const ids17=new Map();
for(const [key] of gates){
 const a=plan.actions.find(a=>a.key===key);
 check(a?.gate,key+' is absent');
 for(const k of [5,6]){
  const i=plan.rigs.findIndex(r=>r[0]===a.id&&r[1]===k);
  check(i>=0&&i<221,key+' missing hinge or lock rig');
  ids17.set(35+i,{key,k,lo:1e9,hi:-1e9,x:1e9,X:-1e9,count:0})
 }
}
for(const p of M.parts){
 if(p.group>0)continue;
 const b=unpack(dir,M,p),ptr=M.stride*p.vertices;
 const index=new Int32Array(p.vertices).fill(-1);
 let found=false;
 for(let i=0,j=0;i<ptr;i+=M.stride,j++){
  const col=b.readUIntBE(i+(M.lite?14:32),3),id=b[i+(M.lite?23:41)],m=b[i+(M.lite?9:42)]%16;
  if(!ids17.has(id)&&m!==10&&col!==0x7e4927&&col!==0x302926&&col!==0x394140)continue;
  const pos=k=>M.lite?b.readInt16LE(i+2*k)/1000:b.readFloatLE(i+4*k);
  const x=pos(0),y=pos(1),z=pos(2);
  if(ids17.has(id)){
   const q=ids17.get(id);
   q.lo=Math.min(q.lo,y);q.hi=Math.max(q.hi,y);
   q.x=Math.min(q.x,x);q.X=Math.max(q.X,x);q.count++;
  }
  if(col===0x394140&&y>1.29&&y<1.31){
   if(Math.abs(z-11.773)<.016&&x< -7.82&&x> -8.18)wing[0].add(Math.round(x*1000));
   if(Math.abs(z-13.026)<.016&&x>6.59&&x<7.016)wing[1].add(Math.round(x*1000))
  }
  if(x>-.091&&x<.007&&y>.015&&y<1.073&&z>1.18&&z<2.245){
   check(m!==10,'Remaining glass at upper gallery '+[x,y,z]);
   if(col===0x302926&&y>.91&&y<.961)stems.add(Math.round(z*1000))
  }
  if(p.group!==0||col!==0x7e4927||x<-.21||x>3.30||y< -5.49||y>1.041||z<.98||z>2.31)continue;
  index[j]=point(x,y,z);found=true;
 }
 if(!found)continue;
 for(let j=ptr;j<b.length;j+=6){
  const a=index[b.readUInt16LE(j)],t=index[b.readUInt16LE(j+2)],c=index[b.readUInt16LE(j+4)];
  if(Math.min(a,t,c)<0||a===t||a===c||t===c)continue;
  link(a,t);link(t,c);link(c,a)
 }
}
// Weld duplicate indices at texture seams, packet boundaries and end grain.
const start=nodes.findIndex(([x,y,z])=>x<-.075&&y> -2.30&&y< -2.16&&Math.abs(z-1.195)<.022);
check(start!==-1,'Missing GF-1 handrail return between the bedroom landing flights');
const connected=new Set([start]);
for(const i of connected)for(const j of graph[i]){
 check.equal(edges.get(Math.min(i,j)+','+Math.max(i,j)),2,'Open handrail edge at '+nodes[i]);
 connected.add(j)
}
const rail=[...connected].map(i=>nodes[i]);
for(const [x,y,z] of [[-.045,.99,2.26],[-.045,.99,1.195],[-.017,.92,1.06],[.069,.852,1.041],[3.192,-.696,1.195],[-.123,-2.230,1.195],[3.192,-3.846,1.195],[0,-5.346,1.349]]){
 check(rail.some(([u,v,w])=>Math.hypot(x-u,y-v,z-w)<.069),'Disconnected rail at '+[x,y,z])
}
check(rail.every(([x,y,z])=>x>-.19&&x<3.33&&z>.928&&(z<1.462||x<0&&y>.948&&z<2.27)),'Stair rail intrudes into navigation');
for(let i=0;i<=8;i++)check([...stems].some(v=>Math.abs(v-1195-1005*i/8)<22),'Missing iron upright on upper gallery '+i);
check(wing.every(s=>s.size>=6),'Missing fixed garden grille');
for(const q of ids17.values()){
 const [,f,,,,,height,datum]=gates.find(g=>g[0]===q.key);
 if(q.k===5){
  check(q.count>400&&q.hi>=f+datum+height-.002&&q.lo<f+datum+.092,'Gate height or body '+q.key)
 }else check(q.count>12&&q.X-q.x>.081&&q.hi-q.lo>.023,'Missing sliding bolt '+q.key)
}
console.log(rail.length,'welded vertices, upper gallery through four flights with both terminals closed. Both fixed grilles and three lockable leaves present.');
eval(read('plan.js')+';'+read('walk.js')+';('+test.toString()+')()');
function test(){
 const gateNames=['ladderGate','patioGate','loungeGate','roofGate','bayGate','walkGate'];
 for(const key of gateNames){
  const a=named[key];
  check(a?.gate&&a.kind==='door'&&a.leaves.length===1,key+' is not an operable gate');
  const ix=kind=>house.rigs.findIndex(q=>q[0]===a.id&&q[1]===kind);
  const hinge=ix(5),bolt=ix(6);check(hinge>=0&&bolt>=0);
  const transforms=p=>{
   mechanics.target[a.id]=mechanics.state[a.id]=p;
   return pose8(mechanics.state)
  };
  const m=transforms(.22);
  check(m[hinge*4+1]===0,key+' leaf moved before latch retracted');
  check(Math.abs(Math.hypot(m[4*bolt+2],m[4*bolt+3])-.055)<.0001,key+' bolt did not withdraw');
  check(Math.abs(transforms(1)[4*hinge+1])>.98,key+' swing is too short');
  transforms(0)
 }
 let samples=0;
 for(const [key,f,z,l,r,x] of gates){
  const a=named[key];
  for(const p of [0,.26,.65,.96]){
   mechanics.target[a.id]=1;mechanics.state[a.id]=p;
   for(let j=0;j<=200;j++){
    const u=l+(r-l)*j/200;
    check(!allowed(f,u,z,.038),key+' allows passage while closed or unlocking '+u);samples++
   }
  }
  mechanics.target[a.id]=mechanics.state[a.id]=1;
  for(let j=0;j<=140;j++)for(let d of [-.18,0,.18]){
   const v=z+.22-1.512*j/140;
   // The parked car shifts the approach towards the garage column.
   const u=x+d-(key==='ladderGate'?(.245+.62*d)*Math.max(0,Math.min(1,(v-z)/.171)):0);
   check(allowed(f,u,v,.138),key+' failed open width at '+[u,v]);samples++
  }
  if(key!=='loungeGate')check(!allowed(f,key==='ladderGate'?-8:6.8,z,.038),'Fixed wing not blocking');
  mechanics.target[a.id]=mechanics.state[a.id]=0;
  check(!allowed(f,x,z,.14),key+' did not relock')
 }
 console.log('All six bolts retract before leaves open. Three added gates checked at',samples,'points.')
}
