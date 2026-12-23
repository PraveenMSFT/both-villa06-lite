;(function(){
// Test the actual roll-out path in both transport encodings.
'use strict';
const fs=require('node:fs'),A=require('node:assert/strict');
const root=process.argv[2]||'.',read=n=>fs.readFileSync(root+'/'+n+'.js','utf8');
const H=JSON.parse(read('plan').slice(12).split(';')[0]),M=JSON.parse(read('scene').slice(12,-1));
const bay=H.actions.find(v=>v.key==='gasBay'),near=(a,b,e=.00135)=>Math.abs(a-b)<e;
const deck=-.45-.3*(15.315-14.273)/4.652+.011;
A(near(bay.deck,deck)&&near(bay.y-bay.h/2,deck)&&near(bay.y+bay.h/2,.668));
const pivots=H.rigs.map((v,i)=>v[0]===bay.id?i:-1).filter(i=>i>=0);
A.equal(pivots.length,2);
const shots=[];
for(const z0 of [14.625,15.035])for(let j=-1;j<=1;j++)for(let i=0;i<=36;i++)
 shots.push([3.092+.98*i/36,z0+.106*j,deck,-100,-100]);
for(let i=0;i<=32;i++)for(let j=0;j<=6;j++){
 let z=14.063+1.31*i/32;
 shots.push([3.721+.453*j/6,z,z>=15.315?deck-.3*(z-15.315)/4.652:deck+(-.45-deck)*Math.max(0,(14.32-z)/.26),-100,-100])
}
const carts=[0,1].map(()=>({wheels:[5,5,5,5],radius:0,top:-5,rim:0}));
let ledge=0,soap=0,roof=0;
for(const p of M.parts){
 if(p.group>0)continue;
 const b=require('./packets.cjs')(root,M,p),s=M.stride,step=M.lite?2:4,k0=M.lite?14:32;
 const pos=i=>M.lite?b.readInt16LE(i)*.001:b.readFloatLE(i);
 const faces=new Uint16Array(b.buffer,b.byteOffset+s*p.vertices,p.count);
 for(let i=0;i<s*p.vertices;i+=s){
  const x=pos(i);if(x<2.99||x>4.2)continue;
  const z=pos(i+2*step);if(z<14.3||z>15.35)continue;
  const y=pos(i+step),tag=b[i+k0+9],rgb=b.readUIntBE(i+k0,3),role=b[i+(M.lite?9:42)]>>4;
  if(tag===29){
    const lane=Number(z>14.83),c=carts[lane],dx=x-3.288,dz=z-(lane?15.035:14.625);
    c.top=Math.max(c.top,y);c.radius=Math.max(c.radius,Math.hypot(dx,dz));
    if(role===13){
     A(near(Math.abs(dx),.106,.029)&&near(Math.abs(dz),.106,.019));
     const k=(dx>0?1:0)+(dz>0?2:0);c.wheels[k]=Math.min(c.wheels[k],y);
    }
    if(rgb===0x9eaaac&&Math.hypot(dx,dz)>.176)c.rim++;
  }else if(tag===25){
   if(y>.4&&near(y,.436)&&rgb===0x716e66)ledge++;
   if(y>.434&&y<.64&&[0xbbd3aa,0x356760,0xeee5d0].includes(rgb))soap++;
   if(near(y,.706)&&x>=2.999&&x<3.585)roof++;
   if(x>3.057&&x<3.547&&z>14.376&&z<15.284&&y>-.49&&y<.37)
     A.fail('stationary object in bay at '+[x,y,z,rgb.toString(16)]);
  }
 }
 for(let j=0;j<p.count;j+=3){
  const a=s*faces[j],x=pos(a);if(x<2.8||x>5.1)continue;
  const z=pos(a+2*step);if(z<13.99||z>16.5)continue;
  const y=pos(a+step);if(y<-.8||y>-.13||b[a+k0+9]>=26)continue;
  const d=s*faces[j+1],f=s*faces[j+2],u=pos(d)-x,v=pos(d+2*step)-z,w=pos(f)-x,t=pos(f+2*step)-z;
  const area=u*t-w*v;if(Math.abs(area)<1e-7)continue;
  for(const q of shots){
    const i=((q[0]-x)*t-(q[1]-z)*w)/area,k=((q[1]-z)*u-(q[0]-x)*v)/area;
    if(i<-.000001||k<-.000001||i+k>1.000001)continue;
    const h=y+i*(pos(d+step)-y)+k*(pos(f+step)-y);
    q[3]=Math.max(q[3],h);
    if(b.readUIntBE(a+k0,3)===0x716e66)q[4]=Math.max(q[4],h)
  }
 }
}
for(const p of shots)A(near(p[2],p[4])&&near(p[3],p[2],.002),'paving rise or gap '+p);
A(ledge>4&&soap>40&&roof>3,'missing ledge, supplies or original roof line');
for(const c of carts){
 A(c.wheels.every(y=>near(y,deck)),JSON.stringify(c));
 A(c.rim>45&&near(c.radius,.19,.003)&&c.top<.407&&c.top>.31,JSON.stringify(c))
}
const events=JSON.parse(read('journey').split('=')[1].split(';')[0]).filter(([t,k,r])=>k==='event'&&[r[0]].flat().includes(bay.id));
A.deepEqual(events.map(e=>e[2][1]),[1,0]);
function movement(){
 const id=bay.id,state=mechanics.state;
 A(events.every(e=>e[2][2]*changeRate18(id)>=1));
 A(allowed(0,3.94,14.83));
 let last=0;
 for(let n=0;n<=200;n++){
  state[id]=n/200;
  const dx=travel18(state),m=pose8(state);
  A(dx>=last&&dx<=.592001);
  if(n<=92)A.equal(dx,0);
  if(dx>0)for(const k of pivots)A(near(m[k*4],0)&&near(Math.abs(m[k*4+1]),1));
  if(n>0)A(!allowed(0,3.94,14.83)&&allowed(0,4.505,14.837));
  last=dx
 }
 A(near(last,.592));
 for(let n=200;n>=0;n--){
  state[id]=n/200;const dx=travel18(state);A(dx<=last);last=dx
 }
 A.equal(last,0);
}
eval(read('plan')+';'+read('walk')+';('+movement.toString()+')()');
A(read('view').includes('gl.uniform1f(u.roll18,travel18(mechanics.state))'));
console.log('LPG bay passed. '+shots.length+' granite samples, eight grounded wheels, two clear tracks, ledge, supplies and sequenced tour events.');

})();

;(function(){
// Validate the GF-2 study wall in the extracted packet stream, including moving fronts.
'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),dir=process.argv[2]||'.';
const read=n=>fs.readFileSync(dir+'/'+n+'.js','utf8');
const H=JSON.parse(read('plan').slice(12).split(';')[0]),M=JSON.parse(read('scene').slice(12,-1));
const close=(a,b,e=.0013)=>Math.abs(a-b)<e;
const byKey=k=>H.actions.find(q=>q.key===k);
const keys=['bookcase','c88','shelf0','shelf1','shelf2','shelf3'],paint=0x255b52;
const fronts=new Map,lights=new Map;
for(let i=0;i<keys.length;i++){
 const k=keys[i],a=byKey(k),rig=H.rigs.findIndex(r=>r[0]===a.id&&r[1]===0),light=H.rigs.findIndex(r=>r[0]===a.id&&r[1]===2);
 A(a.f===-6.3&&a.style==='slide'&&rig>=0&&light>=0,'missing study mechanism '+k);
 A(close(a.y,i<2?[1.335,.407][i]:2.4365),'incorrect focus height '+k);
 const travel=H.rigs[rig][3];
 A(close(travel,a.w/(i===1?4:2)-.023),k+' meeting stile overlap');
 fronts.set(rig+35,{a,travel,n:0,lo:99,hi:-99});lights.set(light+35,0);
}
const bins=[...Array(3)].map(()=>[]),fixed=[];
let max=-99,min=99,low=99,high=-99,spines=0;
for(const p of M.parts){
 if(p.group!==0)continue;
 const q=require('./packets.cjs')(dir,M,p),s=M.stride,j=M.lite?14:32;
 for(let k=0;k<p.vertices*s;k+=s){
   const x=M.lite?q.readInt16LE(k)/1000:q.readFloatLE(k);
   if(x< -2.077||x> -1.744)continue;
   const z=M.lite?q.readInt16LE(k+4)/1000:q.readFloatLE(k+8);
   if(z< -2.962||z>-.079)continue;
   const y=(M.lite?q.readInt16LE(k+2)/1000:q.readFloatLE(k+4))+6.3;
   if(y<-.001||y>2.675)continue;
   const material=q[k+(M.lite?9:42)]%16,c=q.readUIntBE(k+j,3),tag=q[k+j+9];
   if(c===0xcca05d&&y>.79&&y<2.203)spines++;
   if(lights.has(tag)&&c===0xfff0be)lights.set(tag,lights.get(tag)+1);
   if(fronts.has(tag))A.equal(c,paint,'unmatched slider coating');
   // Exclude the original wall skirting and dark interiors of the ceramic jars.
   const decor=c===0x39261c&&((y<.097&&z>-.092)||(x< -1.854&&x> -1.972&&[[-.437,2.08],[-1.139,1.746],[-1.855,1.018]].some(([u,v])=>close(z,u,.057)&&close(y,v,.011))));
   if((material===2||material===5)&&!decor)A.equal(c,paint,'wood or cane in study joinery');
   if(c!==paint)continue;
   max=Math.max(max,z);min=Math.min(min,z);low=Math.min(low,y);high=Math.max(high,y);
   if(fronts.has(tag)){
     const f=fronts.get(tag);f.n++;f.lo=Math.min(f.lo,z);f.hi=Math.max(f.hi,z);
   }else if(close(x,-1.7965,.0016))fixed.push([y,z]);
   for(let i=0;i<3;i++)if(close(y,1.208+i*.334)&&close(x,-1.758))bins[i].push(z)
 }
}
A(close(min,-2.960)&&close(max,-.08)&&close(low,0)&&close(high,2.674),'incomplete floor-to-soffit storage');
for(const shelf of bins)A(Math.max(...shelf)-Math.min(...shelf)>2.08,'short study shelf');
A(spines>560,'missing books');
for(const [tag,n] of lights)A(n>=12,'missing inside light '+tag);
for(const {a,travel,n,lo,hi} of fronts.values()){
 A(n>=54,'missing painted front '+a.key);
 A(close(lo,a.z-a.w/2+.0025,.002)&&close(hi+travel,a.z+a.w/2-.0025,.002),'slider leaves carcass '+a.key);
 const top=a.y+a.h/2-.0255;
 A(fixed.some(([y,z])=>close(y,top,.002)&&close(z,a.z+a.w/2-.0025,.002)),'missing fixed mate '+a.key);
}
const src=read('view'),match=src.match(/distance\(base,vec3\(37\.,91\.,82\.\)\/255\.\)<\.001\)\{\s*col=swatch\(([^;]+)\);/);
A(match&&new Set(match[1].match(/vec3\([^)]+\)/g)).size===5,'missing one of five enamel finishes');
const led=H.services.filter(a=>a[5]==='Study shelf LED');
A(led.length===1&&close(led[0][3],-1.161),'shelf light off centre');
console.log('Study storage passed. Full 2.88 m return, three continuous shelves, six lit controls, overlapping sliders and five single-tone finishes.');

})();

;(function(){
// Check both sides of the moving entrance leaves in world coordinates.
// The visual model has no live sensors, network connection or identity processing.
'use strict';
const fs=require('node:fs'),A=require('node:assert/strict');
const root=process.argv[2]||'.',read=name=>fs.readFileSync(root+'/'+name+'.js','utf8');
const H=JSON.parse(read('plan').slice(12).split(';')[0]);
const near=(u,v,t=.0012)=>Math.abs(u-v)<=t;
const byID=[];
const doors=['front','porch'].map(key=>{
 const a=H.actions.find(x=>x.key===key),[px,pz,dx,dz,angle,th]=a.leaves[0];
 A.equal(a.kind,'door');A.equal(a.f,key==='front'?0:-6.3);
 A.deepEqual([a.c,a.s],key==='front'?[1,0]:[0,1]);
 const k=H.rigs.findIndex(q=>q[0]===a.id&&q[1]===1&&near(px,q[2])&&near(pz,q[3]));
 A(k>=0&&near(H.rigs[k][4],angle),'invalid '+key+' pivot');
 const sign=Math.sign(dx*a.c+dz*a.s);
 const d={key,a,th,lx:px+dx-sign*.091*a.c,lz:pz+dz-sign*.091*a.s,sign,keys:new Set(),points:{},legacy:0};
 byID[k+35]=d;
 return d
});
const finish=0xac8358,panel=0x181c1c,lever=0xab7334,thumb=0x6c6b66;
const camera=0x294d64,reader=0xa6bcb8,optic=0x475968;
function vertex(x,y,z,id,color){
 const d=byID[id];if(!d)return;
 const {lx,lz,th,a}=d;
 const u=((x-lx)*a.c+(z-lz)*a.s)*d.sign,v=y-a.f;
 const offset=(z-lz)*a.c-(x-lx)*a.s,w=Math.abs(offset)-th/2;
 if(Math.abs(u)>.2||v<.88||v>1.419)return;
 const face=offset>0?'outside':'inside';
 if(color===0xa77647&&v<1.103)d.legacy++;
 if(color===0xfff8ec){
  A(face==='outside'&&w>.033,'keys must face the approach');
  const c=Math.round(u/.018),r=Math.round((1.311-v)/.027);
  A(Math.abs(c)<=1&&r>=0&&r<=3&&near(u,c*.018,.004)&&near(v,1.311-r*.027,.005),'misplaced key');
  d.keys.add([c,r].join(','))
 }
 if(![finish,panel,lever,thumb,camera,reader,optic].includes(color))return;
 if([camera,reader,optic].includes(color))A.equal(face,'outside');
 if(color===thumb)A.equal(face,'inside');
 const bounds=d.points[face+color]??=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity];
 let j=0;for(const value of [u,v,w]){
  bounds[j]=Math.min(bounds[j],value);bounds[j+1]=Math.max(bounds[j+1],value);j+=2
 }
}
if(process.argv.includes('--raw')){
 const b=fs.readFileSync(root+'/../vert.bin');
 for(let i=0;i<b.length;i+=40){
  const id=b.readFloatLE(i+36)>>8;if(!byID[id])continue;
  vertex(b.readFloatLE(i),b.readFloatLE(i+4),b.readFloatLE(i+8),id,b.readFloatLE(i+32))
 }
}else{
 const M=JSON.parse(read('scene').slice(12,-1)),decode=require('./packets.cjs');
 for(const p of M.parts){
  if(p.group>0)continue;
  const b=decode(root,M,p),L=M.lite;
  const coord=L?i=>b.readInt16LE(i)/1000:i=>b.readFloatLE(i);
  for(let i=0;i<p.vertices*M.stride;i+=M.stride){
   const id=b[i+(L?23:41)];if(!byID[id])continue;
   vertex(coord(i),coord(i+(L?2:4)),coord(i+(L?4:8)),id,b.readUIntBE(i+(L?14:32),3))
  }
 }
}
for(const d of doors){
 A.equal(d.keys.size,12);A.equal(d.legacy,0,'old lever or keyhole');
 const check=(face,color,expected,tol=.0012)=>{
  const actual=d.points[face+color];
  A(actual&&expected.every((x,i)=>near(actual[i],x,tol)),d.key+' '+face+' '+color.toString(16)+' '+actual)
 };
 for(const face of ['inside','outside']){
  check(face,finish,[-.044,.044,.9405,1.3715,-.0005,.0285]);
  check(face,panel,[-.0375,.0375,1.02,1.348,.0275,.0365]);
  check(face,lever,[-.159,.018,1.029,1.065,0,.114],.0021)
 }
 check('outside',camera,[-.0065,.0065,1.3265,1.3395,.0395,.0445]);
 check('outside',optic,[-.0285,.0285,1.3285,1.3375,.035,.039]);
 check('outside',reader,[-.011,.011,1.142,1.159,.047,.051],.002);
 check('inside',thumb,[-.0045,.0045,1.236,1.268,.0585,.0655]);
}
// Lite uses seven facets for a mirrored grip, allowing a 1.8 mm chord error.
for(const [part,b] of Object.entries(doors[0].points))
 A(b.every((x,i)=>near(x,doors[1].points[part][i],part.endsWith(String(lever))?.0021:.0012)),'entrance mismatch '+part);
console.log('Main and GF-2 door hardware verified on both moving leaves. Matching cases, keypads, outside camera lenses, sensor windows, fingerprint readers and inside controls.');

})();
