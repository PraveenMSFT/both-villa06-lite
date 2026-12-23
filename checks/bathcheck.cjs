// V17. Check actual indexed bronze fittings and moving glass, as well as the
// outlet coordinates consumed by the water animation.
'use strict';
const fs=require('node:fs'),A=require('node:assert/strict');
const dir=process.argv[2]||'.', read=f=>fs.readFileSync(dir+'/'+f+'.js','utf8');
const H=JSON.parse(read('plan').slice(12).split(';')[0]);
const close=(a,b,t=.0011)=>Math.abs(a-b)<=t;
const raw=process.argv.includes('--raw');
A.deepEqual(H.hydro.map(v=>v.key).sort(),['abhi','arun','main']);
const units=[];
for (const [key,r,f,x,z,d,wall] of [
 ['main',1,0,4.751,-.131,-1,-.1195],
 ['abhi',2,-3.15,-.569,-3.624,1,-3.648],
 ['arun',3,-3.15,4.751,-.131,-1,-.1195]]){
 const h=H.hydro.find(a=>a.key===key);
 A.equal(h.dir,d);A.equal(h.f,f);
 A.equal(h.jets.length,4,key+' jet count');A.equal(h.knobs.length,6,key+' control count');
 const t={h,r,x,z,d,wall,f,jets:new Set(),knobs:new Set(),mounts:new Set(),ports:[]};
 units[r]=t;
 function port(a,X,Y,Z){
  const e=[x+d*X,f+Y,z+d*Z];
  A(a.length===3&&a.every((v,i)=>close(v,e[i])),key+' expected port '+e+' got '+a);
  // The cascade emitter is the midpoint of a 208 mm continuous slot.
  // Check both end corners of the opening instead of relying on a midpoint vertex.
  if(a===h.shoulder)for(const dx of [-.104,.104])t.ports.push({p:[a[0]+dx,a[1],a[2]],dist:Infinity});
  else t.ports.push({p:a,dist:Infinity})
 }
 for(const i of [0,1,2,3])port(h.jets[i],i%2?.169:-.169,i<2?1.38:.749,i<2?.034:.022);
 for(let i=0;i<6;i++)port(h.knobs[i],(i-2.5)*.077,1.061,.058);
 port(h.rain,0,2.162,.463);port(h.shoulder,0,1.772,.155);
 port(h.hand,.312,1.49,.127);port(h.spout,0,.443,.193);
 if(key!=='main'){A.equal(h.steam,null);A.equal(h.thermostat,null)}
}
const suite=units[1],door=H.actions.filter(a=>a.key==='steamGlass');
A.equal(door.length,1);const a=door[0];
A(a.kind==='door'&&a.slide===1&&a.f===0&&a.s===1&&a.c===0);
const moving=H.rigs.map((q,i)=>({q,r:i+35})).filter(({q})=>q[0]===a.id);
A.equal(moving.length,2);
const panes=[1,...moving.map(q=>q.r)].map((r,i)=>({r,i,minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity}));
for(const [i,{q}] of moving.entries())A(q[1]===0&&q[2]===0&&close(q[3],(i+1)*a.w/3)&&q[5]===1,'glass translation');
const thermostat=H.services.filter(p=>p[5]==='Steam thermostat');
A.equal(thermostat.length,1);
const [F,,X,Z,Y]=thermostat[0];A(F===0&&close(X,4.642)&&close(Z,-1.77)&&close(Y,1.20));
for(const p of [suite.h.steam,suite.h.thermostat]){
 A(p[0]>a.x+.12&&p[0]<5.2&&p[2]>a.z-a.w/2&&p[2]<a.z+a.w/2,'steam outside the glass');
 A(close(X,p[0])&&close(p[2],Z,.10));
}
let steam=0,thermo=0,chrome=[0,0,0],extras=0;
function inspect(x,y,z,r,m,c){
 if(c===0xbcc3c5){
   if(r===4&&x<-3.9&&z>9.7&&y>.7)chrome[0]++;
   if(r===0&&x>4&&x<4.45&&z>6.4&&z<6.95&&y>.8)chrome[1]++;
   if(r===0&&x>2&&x<5.21&&z> -1.75&&z<0&&y< -3.6)chrome[2]++;
 }
 if(c===0x99c5ca&&z> -1.8&&z<-.11&&y>0&&y<2.45&&x>4.2&&x<4.4){
   const pane=panes.find(v=>v.r===r);A(pane,'unregistered steam glass');
   pane.minZ=Math.min(pane.minZ,z);pane.maxZ=Math.max(pane.maxZ,z);
   pane.minX=Math.min(pane.minX,x);pane.maxX=Math.max(pane.maxX,x)
 }
 if(c===0x9b6941){
   A(r===1&&x>4.535&&x<4.749&&z< -1.749&&z> -1.78&&y>.22&&y<.44&&m===8,'steam trim');
   steam++
 }
 if(c===0xa77647&&Math.abs(x-X)<.089&&Math.abs(y-Y)<.086&&z>Z+.01&&z<Z+.09)thermo++;
 const t=units[r];
 if(!t||Math.abs(t.x-x)>.44||y<t.f+.32||y>t.f+2.3||(z-t.z)*t.d>.73||Math.abs(z-t.z)>.75)return;
 const u=(x-t.x)*t.d,v=y-t.f,w=(z-t.z)*t.d;
 // Any broad bronze shower-column support behind the individual outlets,
 // including the old six-jet upper panel, would bridge these clearances.
 if(c===0xa77647&&Math.abs(u)<.23&&v>1.47&&v<1.69&&w>.003)extras++;
 if(c===0x96633f||c===0x996444){
   A.equal(m,8,'metal finish');
   const jets=c===0x96633f,arr=jets?t.h.jets:t.h.knobs;
   let min=Infinity,id=-1;
   for(let j=0;j<arr.length;j++){
    const d=Math.hypot(x-arr[j][0],y-arr[j][1]);
    if(d<min){id=j;min=d}
   }
   A(min<(jets?.057:.037)&&w<.004,t.h.key+' extra fitting at '+[x,y,z]);
   if(min<.0015)(jets?t.jets:t.knobs).add(id);
   if((z-t.wall)*t.d<-.001)t.mounts.add((jets?'j':'k')+id)
 }
 if(m===8)for(const item of t.ports){
   const [px,py,pz]=item.p,dist=(px-x)**2+(py-y)**2+(pz-z)**2;
   if(dist<item.dist)item.dist=dist
 }
}
if(raw){
 const b=fs.readFileSync(dir+'/../vert.bin');
 for(let i=0;i<b.length;i+=40){
   const m=b.readFloatLE(i+36);
   inspect(b.readFloatLE(i),b.readFloatLE(i+4),b.readFloatLE(i+8),m>>8,m&15,b.readFloatLE(i+32))
 }
}else{
 const M=JSON.parse(read('scene').slice(12,-1));
 const decode=require('./packets.cjs');
 for(const p of M.parts){
   if(p.group>0)continue;
   const b=decode(dir,M,p),L=M.lite;
   const coord=L?i=>b.readInt16LE(i)*.001:i=>b.readFloatLE(i);
   for(let i=0;i<p.vertices*M.stride;i+=M.stride)inspect(coord(i),coord(i+(L?2:4)),coord(i+(L?4:8)),b[i+(L?23:41)],b[i+(L?9:42)]&15,b.readUIntBE(i+(L?14:32),3))
 }
}
for(const t of units.filter(Boolean)){
 A.equal(t.jets.size,4,t.h.key+' physical jets');
 A.equal(t.knobs.size,6,t.h.key+' physical thermostatic controls');
 A.equal(t.mounts.size,10,t.h.key+' backplates must meet wall');
 for(const {p,dist} of t.ports)A(dist<.009**2,t.h.key+' port off fitting '+p+' by '+Math.sqrt(dist))
}
A.equal(extras,0,'old shower column present');
A(steam>10&&thermo>20,'master steam fittings');A(chrome.every(n=>n>20),'chrome count '+chrome);
for(const {i,minX,maxX,minZ,maxZ} of panes){
 A(close(maxZ-minZ,a.w/3-.013,.002)&&close(maxX-minX,.009,.002),'wrong glass span');
 A(close((minZ+maxZ)/2+i*a.w/3,a.z+a.w/3,.002),'glass does not stack');
 if(i)A(maxX+.01<panes[i-1].minX,'glass overlap');
}
console.log('Three concealed systems verified. 12 jets, 18 inline knobs, 12 other outlets, one enclosed steam unit, three sliding glass tracks and chrome elsewhere.');
