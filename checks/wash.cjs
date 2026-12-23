// V18 | utility leg wash and kitchen planter returns.
// Read actual surface heights across the pad, including the surface ABOVE
// the granite, so grass or a paving stone cannot silently take its place.
'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),A=require('node:assert/strict');
const dir=process.argv[2]||'.',raw=process.argv.includes('--raw');
const read=p=>fs.readFileSync(dir+'/'+p,'utf8');
const house=JSON.parse(read('plan.js').slice(12).split(';')[0]);
const scene=raw?{parts:[{}]}:JSON.parse(read('scene.js').slice(12,-1));
const near=(x,y,e=.0016)=>Math.abs(x-y)<e;
const grade=z=>-.45-.3*Math.max(0,Math.min(1,(z-14.273)/4.652));
const bed=z=>house.obstacles.find(o=>o[0]===0&&o[1]<2&&o[3]>2&&o[2]<z&&o[4]>z);
const [rear,mid,front]=[14.61,14.981,15.491].map(bed);
A(rear&&mid&&front,'missing planter');
const zone=house.zones.find(a=>a[1]==='Granite wash area');
A(zone&&near(zone[2],3.664)&&near(zone[4],4.946)&&near(zone[3],15.315)&&near(zone[5],16.427,.0025),'wash location');
const L=3.664,R=4.946,F=15.315,B=16.427;
const tests=[];
function sample(x,z,kind,dy){tests.push({x,z,kind,dy,highest:-2,stone:-2});}
for(let i=0;i<23;i++)for(let j=0;j<19;j++){
 const x=L+.073+(R-L-.146)*i/22,z=F+.073+(B-F-.093)*j/18;
 if(Math.abs(x-4.305)<.087&&Math.abs(z-16.225)<.087)continue;
 sample(x,z,0x716e66,.011)
}
for(let j=0;j<=18;j++){
 let z=F+.015+(B-F-.03)*j/18;
 sample(L+.027,z,0x55554e,.041);sample(R-.027,z,0x55554e,.041);
 const x=L+.069+(R-L-.138)*j/18,slot=x<4.1762;
 sample(x,F+.027,slot?0x716e66:0x55554e,slot?.011:.041);
}
for(let j=-4;j<=4;j++)sample(4.305+j*.015,16.225,0,.0215);
let grains=0,brickL=Infinity,brickR=-Infinity,lit=new Set,tap=0;
const {min,max,abs}=Math;
function inspect(V,I,C,M){
 for(let i=0;i<V.length;i+=3){
  const x=V[i],y=V[i+1],z=V[i+2],rgb=C[i/3],m=M[i/3];
  if(y<-.62||y>.05||x<.05||x>5.04||z<15.29||z>16.446)continue;
  if(rgb===0xcb995e&&x>=.679&&x<=3.533&&z>=15.339&&z<=15.57&&y<-.241&&y>-.563){brickL=min(x,brickL);brickR=max(x,brickR)}
  if(rgb===0xffde9a&&m%16===9&&near(z,15.581,.009)&&near(y,-.401,.036))
    for(let j of [1,5,9,13,17])if(near(x,front[1]+.131+(j-.5)*(front[3]-front[1]-.262)/18,.037))lit.add(j);
  if(x<L-.001||x>R+.001||z<F-.001||z>B+.002)continue;
  if((rgb===0x98927f||rgb===0x4e4c47)&&near(y-grade(z),.012,.00072))grains++;
  if(rgb===0x716e66)A.equal(m,25*256+12*16+1,'pad must use exterior granite shader');
  if(rgb===0xbcc3c5&&abs(x-4.305)<.03&&abs(z-16.233)<.027&&near(y-grade(16.522),.445,.017))tap++;
 }
 for(let i=0;i<I.length;i+=3){
  const a=3*I[i],b=3*I[i+1],c=3*I[i+2];
  const y=V[a+1],yb=V[b+1],yc=V[c+1];
  if(min(y,yb,yc)>-.365||max(y,yb,yc)<-.645)continue;
  const X=V[a],Z=V[a+2],x1=V[b],z1=V[b+2],x2=V[c],z2=V[c+2];
  const l=min(X,x1,x2),r=max(X,x1,x2),f=min(Z,z1,z2),b0=max(Z,z1,z2);
  if(l>R||r<L||f>B||b0<F)continue;
  const u=x1-X,v=z1-Z,p=x2-X,q=z2-Z,d=u*q-p*v;
  if(abs(d)<1e-9)continue;
  for(let pt of tests){
   if(pt.x<l||pt.x>r||pt.z<f||pt.z>b0)continue;
   const x=pt.x-X,z=pt.z-Z,w1=(x*q-p*z)/d,w2=(u*z-v*x)/d;
   if(w1< -1e-5||w2< -1e-5||w1+w2>1.00001)continue;
   const h=y+(yb-y)*w1+(yc-y)*w2-grade(pt.z);
   if(h>.106)continue;
   pt.highest=max(h,pt.highest);
   if(C[a/3]===pt.kind||(!pt.kind&&M[a/3]%16===8))pt.stone=max(h,pt.stone)
  }
 }
}
if(raw){
 const data=fs.readFileSync(dir+'/../vert.bin'),idx=fs.readFileSync(dir+'/../elem.bin');
 const v=new Float32Array(data.buffer,data.byteOffset,data.length/4),n=v.length/10;
 const V=new Float32Array(3*n),C=new Uint32Array(n),M=new Uint16Array(n);
 for(let j=0;j<n;j++){
  for(let k=0;k<3;k++)V[3*j+k]=v[10*j+k];
  C[j]=v[10*j+8];M[j]=v[10*j+9]
 }
 inspect(V,new Uint32Array(idx.buffer,idx.byteOffset,idx.length/4),C,M);
}else for(const part of scene.parts){
 if(part.group>0)continue;
 const n=part.vertices,s=scene.stride,ptr=n*s;
 const b=require('./packets.cjs')(dir,scene,part);
 const V=new Float32Array(3*n),C=new Uint32Array(n),M=new Uint16Array(n);
 for(let j=0;j<n;j++){
  const p=j*s;
  for(let k=0;k<3;k++)V[3*j+k]=scene.lite?b.readInt16LE(p+k*2)/1000:b.readFloatLE(p+k*4);
  C[j]=b.readUIntBE(p+(scene.lite?14:32),3);M[j]=b[p+(scene.lite?9:42)]+256*b[p+(scene.lite?23:41)];
 }
 inspect(V,new Uint16Array(b.buffer,b.byteOffset+ptr,part.count),C,M)
}
const errors=tests.filter(t=>!near(t.dy,t.stone,.0012)||t.highest-t.stone>.0019);
console.log('Leg wash',tests.length,'profiles, bad',errors.length,'grains',grains,'tap',tap,'lower brick',brickL,brickR,'marker lamps',lit.size);
A(!errors.length,'buried or obstructed granite, rim or drain '+JSON.stringify(errors.slice(0,2)));
A(grains>295&&tap>4,'rough cut flecks, faucet and grate alignment');
A(near(rear[1],.68)&&near(rear[1],mid[1])&&near(mid[1],front[1])&&near(brickL,front[1]),'left planter offsets');
A(near(front[3],3.532)&&near(brickR,front[3])&&front[3]>mid[3]+.5,'LPG plinth return');
A.equal(lit.size,5,'all lower marker lights must remain in front of the clipped bed');
A(house.obstacles.every(o=>o[0]!==0||o[1]>=.654||o[3]<=.328||o[2]>=15.6||o[4]<=15.342),'obstruction in front of the garden light');
