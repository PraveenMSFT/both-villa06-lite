// Node 22+. Run from a release folder: node groundcheck.cjs path/to/app
// Read packed triangles directly. Test the surfaces the visitor sees, not
// the scene construction constants. Failure sets process.exitCode.
const fs=require('fs'),zlib=require('zlib'),assert=require('assert');
let folder=process.argv[2]||'.';if(fs.existsSync(folder+'/app/scene.js'))folder+='/app';
const read=n=>fs.readFileSync(folder+'/'+n,'utf8');
const M=JSON.parse(read('scene.js').slice(12,-1));
const G=z=>-.45-.3*Math.min(1,Math.max(0,(z-14.273)/4.652)),
 D=-6.3,F=-1.65,R=z=>D-.75-Math.min(9.571,Math.max(0,.374-z))/8.8;
let sections=[],count=0,failed=[],pondWater=0,sideVine=0,highStone=0,flowers=0,rim=0;
function span(n,axis,p,a,b,lo,hi,ms,d=.004){
 sections.push({n,axis,p,a,b,lo,hi,ms,d,tri:[]})
}
const paint=[0xca965a],cap=[0x41474b],grass=[0x748846,0x7b924b],stone=[0x817767,0x80786a,0x758c48];
for(let [k,axis,p,a,b,H] of [['front left',0,-8.267,5.59,17.38,G],['front right',0,7.105,5.59,17.38,G],['family',0,7.074,2.456,5.385,t=>F-.15],['back exit side',0,-8.304,-9.18,-6.31,R],['back return',2,-9.023,-8.28,-6.48,t=>R(-9.023)],['MPR side',0,7.082,-9.03,2.275,t=>D-.45],['MPR return',2,-9.071,-.075,7.043,t=>D-.45]]){
 span(k,axis,p,a,b,t=>H(t)-.008,t=>H(t)+.676,paint);
 // Cap projects 12 mm in front of the plaster. It must ride on the wall throughout.
 span(k+' cap',axis,p+(p>0?-.012:.012),a,b,t=>H(t)+.698,t=>H(t)+.712,cap)
}
span('family abutment',2,5.410,6.077,7.072,t=>F-.165,t=>-.463,paint);
span('study foundation',0,-2.222,-3.867,-.83,t=>R(t)-.009,t=>-.125+D,stone);
span('pond crossing',0,-2.222,-5.249,-3.942,t=>R(t)-.008,t=>D-.625,grass);
span('bench crossing',0,-2.222,-9.04,-6.408,t=>R(t)-.012,t=>D-.615,stone);
// The vertical cheek only exists above its adjacent step. Interior faces are removed.
const ledge=x=>D-.45-(Math.floor((-x-.084)*6/2.087)+1)*(D-R(-5.828)-.45)/7;
span('bench stair cheek',2,-6.395,-2.135,-.458,ledge,t=>D-.621,stone);
span('pond stair cheek',2,-5.26,-2.135,-.458,ledge,t=>D-.621,grass);
for(let j=0;j<6;j++){
 const x=-.084-2.087*(j+1)/6,bed=D-.45-(j+1)*(D-R(-5.828)-.45)/7;
 span('step '+(j+1),0,x,-6.391,-5.269,t=>bed-.147,t=>bed-.056,[0x9e927f,0xb7aa95,0x918c7b,0xa79e8a,0xb4a996,0x8b857b])
}
const lut=new Map;
for(let s of sections)for(let m of s.ms){
 if(!lut.has(m))lut.set(m,[]);
 lut.get(m).push(s)
}
for(let part of M.parts){
 if(part.group>0)continue;
 const b=require('./packets.cjs')(folder,M,part),n=part.vertices,ptr=M.stride*n;
 const offset=M.lite?14:32,V=new Float32Array(n*3),color=new Uint32Array(n);
 for(let j=0;j<n;j++){
  let q=j*M.stride,m=color[j]=b.readUIntBE(q+offset,3);
  for(let k=0;k<3;k++)V[j*3+k]=M.lite?b.readInt16LE(q+2*k)/1000:b.readFloatLE(q+4*k);
  let x=V[j*3],y=V[j*3+1]-D,z=V[j*3+2];
  if(x>=-2.4&&x<-.255&&z>-5.335&&z<-3.974&&y<.16){
   if(m===0x256765&&Math.abs(y+.645)<.006)pondWater++;
   if(x<-2.231&&y<-.624&&[0x234b35,0x3c6933,0x5c8233,0x83a849,0x30552a].includes(m))sideVine++;
   if([0xf5ad27,0xf2ece1,0xe76269,0xf8ecad,0xfd8751].includes(m))flowers++;
   if([0x766e62,0x827766,0x776f64,0x625e53,0x595850,0x807d73,0x948776].includes(m)){
    if(y>-.475)highStone++;if(y>-.6&&y<-.475)rim++;
   }
  }
 }
 const idx=new Uint16Array(b.buffer,b.byteOffset+ptr,part.count);
 for(let k=0;k<idx.length;k+=3){
  const i=idx[k],list=lut.get(color[i]);if(!list)continue;
  const a=i*3,b=idx[k+1]*3,c=idx[k+2]*3;
  for(let s of list){
   let {axis,p,d}=s;
   if(Math.abs(V[a+axis]-p)>d||Math.abs(V[b+axis]-p)>d||Math.abs(V[c+axis]-p)>d)continue;
   const v=2-axis;
   if(Math.min(V[a+v],V[b+v],V[c+v])>s.b||Math.max(V[a+v],V[b+v],V[c+v])<s.a)continue;
   s.tri.push([[V[a+v],V[a+1]],[V[b+v],V[b+1]],[V[c+v],V[c+1]]])
  }
 }
}
for(let s of sections){
 let N=Math.ceil((s.b-s.a)/.017),problems=0;
 for(let i=0;i<N;i++){
  const t=s.a+(s.b-s.a)*(i+.431)/N,spans=[];count++;
  for(let tri of s.tri){
   let ys=[];
   for(let j=0;j<3;j++){
    let [p,x]=tri[j],[q,y]=tri[(j+1)%3];
    if((p<=t&&q>t)||(p>t&&q<=t))ys.push(x+(t-p)*(y-x)/(q-p))
   }
   if(ys.length===2)spans.push([Math.min(...ys),Math.max(...ys)])
  }
  let y=s.lo(t);
  for(let [a,b] of spans.sort((a,b)=>a[0]-b[0]))if(a<=y+.002)y=Math.max(y,b);
  if(y<s.hi(t)-.002)problems++;
 }
 if(problems)failed.push([s.n,problems,N])
}
console.log({sections:sections.length,count,failed,pondWater,rim,highStone,flowers,sideVine});
assert.equal(failed.length,0,'Gap in a site profile');
assert(pondWater>=44&&rim>140&&highStone===0&&flowers>=160&&sideVine>=140,'Recessed water/low stone crown/planting missing');
