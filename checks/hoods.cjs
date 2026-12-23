'use strict';
// Validate the installed geometry independently of assembly names or packet order.
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const dir=process.argv[2]||'.',read=f=>fs.readFileSync(dir+'/'+f,'utf8');
const M=JSON.parse(read('scene.js').slice(12,-1));
// Below, u runs across the eave and v runs from low to high on each roof.
// The V16 sheet bounds include the trimmed edge at the ladder.
const profiles=[
 ['Kitchen',12,5.265,6.565,(x,z)=>[x+.698,z-8.505]],
 ['Master',15,5.65,6.35,(x,z)=>[-.955-z,x+1.057]],
 ['Parents',15,5.08,6.08,(x,z)=>[z-7.28,-1.26-x]]
].map(([name,deg,w,h,uv])=>({
 name,w,h,uv,p:Math.tan(deg*Math.PI/180),
 layers:['underside','PV'].map((label,i)=>({label,margin:i*.016,area:0,points:[],faces:[]}))
}));
const tol=.0013;
for(const part of M.parts){
 if(part.group>0)continue;
 const b=require('./packets.cjs')(dir,M,part),n=part.vertices,ptr=M.stride*n;
 const xyz=new Array(n);
 let present=false;
 for(let j=0;j<n;j++){
  const i=j*M.stride,q=i+(M.lite?14:32);
  const rgb=b.readUIntBE(q,3),pv=rgb===0x233d59||rgb===0x213951;
  if(!pv&&rgb!==0x245c40)continue;
  const x=M.lite?b.readInt16LE(i)/1000:b.readFloatLE(i);
  const y=M.lite?b.readInt16LE(i+2)/1000:b.readFloatLE(i+4);
  const z=M.lite?b.readInt16LE(i+4)/1000:b.readFloatLE(i+8);
  if(y<3.4)continue;
  const m=b[i+(M.lite?9:42)];
  assert.equal(b[q+9],25,'roof must be a fixed exterior');
  assert.equal(m>>4,12,'roof finish should not depend on the interior theme');
  const ny=M.lite?b.readInt8(i+7)/127:b.readFloatLE(i+16);
  assert(pv?ny>.93:ny<-.93,'reversed roof layer normal');
  for(const roof of profiles){
   const [u,v]=roof.uv(x,z),L=roof.layers[+pv],e=L.margin;
   if(u<e-tol||u>roof.w-e+tol||v<e-tol||v>roof.h-e+tol)continue;
   const height=3.45+v*roof.p+(pv?.1*Math.hypot(1,roof.p)+.075:0);
   assert(Math.abs(y-height)<tol,roof.name+' '+L.label+' pitch, direction or height changed');
   L.points.push([u,v]);xyz[j]={L,u,v};present=true;break
  }
  assert(xyz[j],'roof point outside the three sheet footprints');
 }
 if(!present)continue;
 for(let k=ptr;k<ptr+2*part.count;k+=6){
  const a=xyz[b.readUInt16LE(k)];
  if(!a)continue;
  const r=xyz[b.readUInt16LE(k+2)],s=xyz[b.readUInt16LE(k+4)];
  assert(a.L===r?.L&&a.L===s?.L,'mixed roof layers in one face');
  const area=Math.abs((r.u-a.u)*(s.v-a.v)-(s.u-a.u)*(r.v-a.v))*.5;
  a.L.area+=area;a.L.faces.push([a,r,s])
 }
}
function cross(a,b,u,v){return (b.u-a.u)*(v-a.v)-(b.v-a.v)*(u-a.u)}
for(const {name,w,h,layers} of profiles){
 for(const {label,points,area,faces,margin:e} of layers){
  const id=name+' '+label;
  assert(points.length,id+' missing');
  for(const [i,length] of [w,h].entries()){
   const vals=points.map(p=>p[i]);
   assert(Math.abs(Math.min(...vals)-e)<tol&&Math.abs(Math.max(...vals)+e-length)<tol,id+' does not reach both edges');
  }
  const expected=(w-2*e)*(h-2*e);
  assert(Math.abs(area-expected)<.014,id+' projected area '+area+' expected '+expected);
  // Interior samples also catch displaced tiles with compensating overlaps.
  for(let i=0;i<31;i++)for(let j=0;j<37;j++){
   const u=e+(w-2*e)*(i+.327)/31,v=e+(h-2*e)*(j+.609)/37;
   assert(faces.some(([a,b,c])=>{
    const s=cross(a,b,u,v),t=cross(b,c,u,v),d=cross(c,a,u,v);
    return Math.min(s,t,d)>=-1e-8||Math.max(s,t,d)<=1e-8
   }),id+' uncovered at '+[u,v]);
  }
 }
 console.log(name+' dark green underside and PV field match the slope and reach all four edge rails.');
}
