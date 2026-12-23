// Check actual visible jamb clearances and the frame backing on the GF-1 landing.
'use strict';
const fs=require('node:fs'), gzip=require('node:zlib'), check=require('node:assert/strict');
const dir=process.argv[2]||'.', read=n=>fs.readFileSync(dir+'/'+n,'utf8');
const plan=JSON.parse(read('plan.js').slice(12,-1)), M=JSON.parse(read('scene.js').slice(12,-1));
const [a,b]=['abhi','arun'].map(key=>plan.actions.find(q=>q.key===key&&q.f===-3.15));
check(a&&b&&a.x<b.x,'GF-1 suite entries');
const c=(a.x+b.x)/2, end=Math.min(a.z-a.w/2,b.z-b.w/2);
const backing=plan.obstacles.find(([f,x,z,X,Z,k])=>f===a.f&&!k&&x<c&&X>c&&Z<=end+.001&&Z>=end-.35);
check(backing,'Missing GF-1 landing wall');
const wall=backing[4], layers=new Map([0x542e1d,0xcca05d,0xefe3ce,0x64775b].map(rgb=>[rgb,[]]));
let l=-Infinity,r=Infinity, plaster=0;
for(const part of M.parts){
 if(part.group>0)continue;
 const buf=require('./packets.cjs')(dir,M,part);
 for(let i=0;i<part.vertices*M.stride;i+=M.stride){
  const z=M.lite?buf.readInt16LE(i+4)/1000:buf.readFloatLE(i+8);
  if(z<wall-.012||z>wall+.165)continue;
  const y=M.lite?buf.readInt16LE(i+2)/1000:buf.readFloatLE(i+4);
  if(y<a.f+.75||y>a.f+2.35)continue;
  const x=M.lite?buf.readInt16LE(i)/1000:buf.readFloatLE(i);
  if(x<a.x-.16||x>b.x+.16)continue;
  const j=i+(M.lite?14:32),rgb=buf.readUIntBE(j,3),room=buf[j+9];
  if(rgb===0x241d18&&room<35){if(x<c)l=Math.max(l,x);else r=Math.min(r,x)}
  if(rgb===0xe3d5bb&&Math.abs(z-wall)<.001&&Math.abs(x-c)<.33)plaster++;
  if(room===0&&layers.has(rgb))layers.get(rgb).push([x,y,z]);
 }
}
check(plaster>0&&l>a.x&&l<c&&r<b.x&&r>c,'Missing plaster face or fixed suite jambs');
const tol=M.lite?.0012:.00003;
let clearance;
for(const [rgb,points] of layers){
 check(points.length>0,'Missing GF-1 picture layer '+rgb.toString(16));
 const x=points.map(p=>p[0]),left=Math.min(...x)-l,right=r-Math.max(...x);
 check(left>.1&&right>.1&&Math.abs(left-right)<2*tol,'GF-1 picture offset from door frames, clearances '+[left,right]);
 if(rgb===0x542e1d){
  clearance=(left+right)/2;
  check(Math.abs(Math.max(...x)-Math.min(...x)-1.071)<tol,'GF-1 picture width');
  check(Math.abs(Math.min(...points.map(p=>p[2]))-wall)<tol,'GF-1 frame back must touch the end wall');
 }
}
console.log('GF-1 frame and canvas centred between suite jambs, side clearances',Math.round(clearance*1000),'mm. Back flush.');
