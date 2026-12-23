// node terracecheck.cjs <extracted folder containing index.html>
// Independent assertions against uploaded geometry, not source comments or labels.
'use strict';
const fs=require('fs'),assert=require('assert/strict'),z=require('zlib'),dir=process.argv[2]||'lite/app';
const txt=n=>fs.readFileSync(dir+'/'+n+'.js','utf8');
eval(txt('plan')+';'+txt('walk')+';('+test.toString()+')()');
function test(){
 const F=3.15,g=named.roofGate;
 const blocks=house.obstacles.filter(b=>b[0]===F);
 const on=(b,x,z)=>x>b[1]&&x<b[3]&&z>b[2]&&z<b[4];
 const overlap=(a,b)=>Math.min(a[3],b[3])-Math.max(a[1],b[1])>.003&&Math.min(a[4],b[4])-Math.max(a[2],b[2])>.003;
 const centers=[[-.04,-.27],[1.24,-.27],[2.67,.135],[2.61,1.306],[3.446,7.115],[3.446,6.215],[-4.27,-.22],[-3.14,-.22],[-3.705,-.454],[-5.11,-.34],[-3.72,2.12],[-4.15,-1.795],[-1.586,-1.196]];
 // E.g. the bar of a structural support crossing a lounger away from its centre.
 for(const p of centers){
   const candidates=blocks.filter(b=>on(b,...p));
   assert.equal(candidates.length,1,'invalid number of obstructions at '+p);
   for(const b of blocks)if(b!==candidates[0])
    assert(!overlap(b,candidates[0]),'furniture, plant or structure conflict at '+p+' against '+b);
 }
 if(house.roof16){
   for(const [i,[x,z,X,Z]]of house.roof16.racks.entries()){
    const r=blocks.find(q=>on(q,(x+X)/2,(z+Z)/2));
    assert(r&&[x,z,X,Z].every((v,j)=>Math.abs(r[1+j]-v)<.012),'map out of sync for rack '+i)
   }
   const service=house.services.filter(v=>v[0]===F);
   for(const [x,z]of centers.slice(0,6))
    assert.equal(service.filter(v=>Math.hypot(v[2]-x,v[3]-z)<.025).length,1,'missing or repeated equipment '+[x,z]);
   const targets=house.rooms.filter(v=>v[0]===F);
   for(const [_,name,x,z]of targets)assert(allowed(F,x,z),'viewpoint blocked '+name);
   assert(targets.length>=12,'missing roof stops');
 }
 assert(g&&g.gate,'missing working canopy passage');
 assert(Math.abs(g.x+.75)<.001&&Math.abs(g.z-1.86)<.001,'gate not aligned');
 let checks=0;
 function walk(points){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i];
   for(let k=0;k<=100;k++){
    let a=x+(u-x)*k/100,b=z+(v-z)*k/100;
    assert(allowed(F,a,b,.16),'blocked '+a+','+b);checks++;
   }
  }
 }
 function edge(points){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i];
   for(let k=0;k<=100;k++){
    let a=x+(u-x)*k/100,b=z+(v-z)*k/100;
    assert(!allowed(F,a,b,.022),'missing fence '+a+','+b);checks++;
   }
  }
 }
 edge([[-6.33,5.522],[-2.033,5.522],[-2.033,2.379],[-6.4,2.379]]);
 edge([[-6.405,6.722],[-6.405,7.165],[-.952,7.165],[-.952,2.427],[-.75,2.427]]);
 edge([[-2.078,2.379],[-5.39,2.379],[-5.39,-2.132],[-1.24,-2.132],[-1.24,-.69],[-.75,-.69]]);
 edge([[-.75,-.69],[-.75,2.415]]);
 edge([[-2.03,2.83],[-.952,2.83]]);
 const lounge=named.loungeGate;
 assert(lounge&&lounge.gate);
 assert(!allowed(F,-1.49,2.83,.16));
 // The right-hand service deck has clear access across each former run.
 walk([[.61,2.15],[.61,2.75]]);
 walk([[3.051,2.06],[3.051,2.755]]);
 walk([[3.12,1.91],[3.46,1.91]]);
 for(const x of [.1,.59,1.25,2.31])assert(allowed(F,x,-.713,.095),'rear grille retained');
 mechanics.state[lounge.id]=mechanics.target[lounge.id]=1;
 walk([[-6.169,6.303],[-1.49,6.303],[-1.49,1.47],[-1.81,.94],[-2.291,-1.145]]);
 walk([[-1.81,.94],[-4.207,.94]]);
 mechanics.state[lounge.id]=mechanics.target[lounge.id]=0;
  mechanics.state[g.id]=mechanics.target[g.id]=1;
 walk([[-1.49,1.87],[1.86,1.87],[1.86,5.92],[1.911,6.957],[1.96,7.697]]);
 for(let [x,z] of centers){
  assert(!allowed(F,x,z,.045),'equipment unanchored '+[x,z]);checks++;
 }
 console.log('Terrace physical controls and exposed edges passed',checks,'checks');
}
const source=process.argv.includes('--raw');
const info=source?{stride:40,parts:[{}]}:JSON.parse(txt('scene').slice(12,-1)),s=info.stride;
const V={lounges:0,pump:0,heat:0,service:0,pv:0,table:0,bars:0,gate:0};
const bricks=new Set([0xa95535,0xbf6945,0x96452f,0xbc5634,0xa3432b]);
let outer=0,inner=0,foliage=0,pendant=0,glass=0,legs=0;
let bags=[0,0,0,0,0,0,0,0],pv=[0,0,0,0],hw=0,old=0,pots=0;
for(let part of info.parts){
 if(part.group>0)continue;
 const q=require('./packets.cjs')(dir,info,part),size=part.vertices*s;
 for(let i=0;i<size;i+=s){
  let y=(info.lite?q.readInt16LE(i+2)/1000:q.readFloatLE(i+4))-3.15;
  if(y<-.7)continue;
  const x=info.lite?q.readInt16LE(i)/1000:q.readFloatLE(i),d=info.lite?q.readInt16LE(i+4)/1000:q.readFloatLE(i+8);
  if(x < -6.48||x>5.45||d< -4||d>13.2)continue;
  const c=source?q.readFloatLE(i+32):q.readUIntBE(i+(info.lite?14:32),3);
  if((source?(q.readFloatLE(i+36)%16===10):part.group===-1)&&y>.011){
   const shade=y>1.26&&y<2.18&&x>=-5.51&&x<=3.55&&d>=-2.25&&d<=2.54&&(d>=-.81||x<=-1.149);
   const table=Math.hypot(x+3.705,d+.454)<.203&&y>.37&&y<.41;
   if(table)V.table++;
   if(!table&&!shade)glass++
  }
  if(bricks.has(c)&&y>=.001&&y<.15&&d< -3&&x< -1.12&&x> -6.4){if(d< -3.75)outer++;else if(d< -3.15)inner++}
  if(x< -1.11&&x> -6.45&&d< -3.89&&y<-.017&&c%256<160)pendant++;
  if(c===0x3e4849&&y>.136&&y<1.083)V.bars++;
  if(c===0x394140&&y>.09&&y<1.14&&Math.abs(x+.75)<.03&&d>1.34&&d<2.4)V.gate++;
  if(y>0&&c===0xe1dfd5){
   if(d>6.63&&d<7.61&&x>3.11&&x<3.78)V.heat++;else if(d>-.768&&d<.285)V.service++
  }
  if(y>.4&&y<.62&&x>2.72&&x<3.08&&d>5.98&&d<6.41&&c===0xb03324)V.pump++;
  if(y>.08&&c===0xd9ddd8&&Math.hypot(x-3.446,d-6.215)<.315)hw++;
  if(y>.07&&[0xd9ddd8,0xe1dfd5,0xb03324].includes(c)&&d<-1.45&&x>-3.01&&x<-1.06)old++;
  if(y>.023&&[0xb96e48,0x386860,0xebd6b3].includes(c)&&x>-.89&&x<4.023&&d>2.56&&d<8.18)pots++;
  if(y>.1&&c===0xcb9e62)V.lounges++;
  if(y>.09&&d< -3.16&&x< -1.2&&c===0x658735)foliage++;
  if((c===0x253f57||c===0x1f354e)&&y>1.269){
   V.pv++;
   pv[d<-.81?(x<-3?2:3):x>-.75?1:0]++;assert(Math.abs(y-(2.012+.0225*(d+3.04)))<.002,"panel slope");
   assert(d<2.535&&x<3.55&&x> -5.51&&d> -2.25&&(d>-.81||x< -1.151),'PV beyond service area')
  }
  if((c===0x364333||c===0x414d44||c===0x9e4725)&&y>.19&&y<.9&&x< -1.248)bags[(x< -4.7?0:d>1.61?2:d< -1.436?4:6)+(y>.5?1:0)]++;
 }
}
assert(hw>60&&old===0&&pots===0,'Hot water jacket, old services or exposed pots '+[hw,old,pots]);
assert.equal(glass,0,'unexpected terrace glass, check guards including the gate');
assert(outer>100&&inner>100&&foliage>100&&pendant>100,'roof border or planting missing '+[outer,inner,foliage,pendant]);
for(let [name,n] of Object.entries(V))assert(n>10,'missing '+name);
assert(bags.every(n=>n>40),'one of eight shelves is empty '+bags);
assert(pv.every(n=>n>60),'canopy gap '+pv);
console.log('Terrace mesh passed',source?'raw':info.lite?'Lite':'Full',{glass,outer,inner,foliage,pendant,bags,pv,...V});
