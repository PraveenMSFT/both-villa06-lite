
'use strict';
// Check the dimensions and shutter sweeps on the actual packaged vertices.
const fs=require('fs'),zlib=require('zlib'),A=require('node:assert/strict'),dir=process.argv[2]||'.';
const read=p=>fs.readFileSync(dir+'/'+p,'utf8');
const scene=JSON.parse(read('plan.js').slice(12,-1)),M=JSON.parse(read('scene.js').slice(12,-1)),os=scene.obstacles;
const eps=.0012,close=(a,b)=>Math.abs(a-b)<eps;
const on=(x,z)=>os.find(a=>!a[0]&&a[1]<x&&a[3]>x&&a[2]<z&&a[4]>z);
const shoe=on(-1.84,12.32),gas=on(3.17,14.86),bed=on(2,14.65),mid=on(2,15),nose=on(2,15.42);
const porch=on(-2.22,11.55),win=on(1.5,14.21),post=on(-2.265,11.773);
A([shoe,gas,bed,mid,nose,porch,win,post].every(Boolean),'missing built-in or window');
A(close(shoe[2],porch[4])&&shoe[1]<porch[3]&&shoe[1]>post[3]+.045,'post must be independent and seat must meet wall');
A(close(gas[2],win[4])&&close(bed[2],win[4])&&close(gas[1],bed[3])&&close(gas[1],mid[3])&&close(bed[4],mid[2])&&close(mid[4],nose[2])&&close(nose[2],gas[4]),'unsealed cabinet or planter joint');
A(bed[1]<=win[1]&&bed[3]>=win[3],'planting width must cover the actual opening');
const acts=['gasBay','shoeRack'].map(k=>scene.actions.find(a=>a.key===k));const checks=[];
for(let a of acts){
  A(a&&a.style==='swing');
  scene.rigs.forEach(([id,k,x,z,turn],idx)=>{if(id===a.id)checks.push({a,id,k,x,z,turn,g:35+idx,p:[],tiles:0,hardware:0})})
}
A.equal(checks.length,4,'each cabinet needs paired moving doors');
const moving=new Map(checks.map(t=>[t.g,t]));
let minWheel=1e3,minMirror=1e3,tireHits=0,cushion=0;
const vineBins=new Set(),plantBins=new Set();
const cars=os.filter(a=>!a[0]&&a[2]>11&&a[1]<-2&&close(a[3]-a[1],1.928));A.equal(cars.length,2);
const ct=cars.map(q=>[(q[1]+q[3])/2,(q[2]+q[4])/2]);
const contacts=Array(8).fill(5);

const bench=os.find(a=>a[0]===-6.3&&a[1]<-4.26&&a[3]>-4.26&&a[2]<.72&&a[4]>.78);
const planter=os.find(a=>a[0]===-6.3&&a[1]<-5.9&&a[3]>-5.9&&a[2]<1.6&&a[4]>1.6);
A(bench&&planter&&close(bench[1],planter[3])&&close(bench[2],planter[2])&&bench[3]<=-3.26,'gap at built-in or obstructed steps');
const sit=scene.services.find(s=>s[0]===-6.3&&s[5]==='Sit-out');
A(sit&&close(sit[3],bench[4])&&sit[4]>.08&&sit[4]<.41,'unsupported bench control');
let pipes=0, camel=0, back=new Set(), base=new Set(), lit=new Set(), paint=new Set(), apron=0;
for(const part of M.parts){
 const b=require('./packets.cjs')(dir,M,part);
 A.equal(zlib.crc32(b),part.crc,part.name+' checksum');
 if(part.group>0)continue;
 for(let i=0;i<part.vertices*M.stride;i+=M.stride){
  const x=M.lite?b.readInt16LE(i)/1000:b.readFloatLE(i),y=M.lite?b.readInt16LE(i+2)/1000:b.readFloatLE(i+4),z=M.lite?b.readInt16LE(i+4)/1000:b.readFloatLE(i+8);
  const rgb=i+(M.lite?14:32),col=b.readUIntBE(rgb,3),g=b[rgb+9],mat=b[i+(M.lite?9:42)]&15,t=moving.get(g);
  if(g===25&&x>-6.3&&x<-3.256&&z>.299&&z<2.369&&y>=-6.301&&y<-5.362){
    if(col===0xc99561){
      if(y> -5.67)back.add(Math.round((x+4.477)/.76));
      else camel++
    }
    if(col===0x94603e)pipes++;
    if(col===0xe3d5bb){
      if(close(z,.934)&&close(y,-5.887))base.add('base');
      if(close(z,.304)&&close(y,-5.463))base.add('back');
      if(close(x,-5.684)&&close(y,-5.824))base.add('planter')
    }
  }
  if(col===0xffde9a&&x>.27&&x<3.26&&z>14.84&&z<=15.62&&y<.14&&y>-.5&&mat===9&&b[rgb+6]>120)
    for(let [i,[X,Z]] of [[.891,14.858],[1.817,14.858],[2.791,14.858],[1.262,15.346],[2.331,15.346],...[1,5,9,13,17].map(j=>[nose[1]+.131+(j-.5)*(nose[3]-nose[1]-.262)/18,15.581])].entries())if(Math.hypot(X-x,Z-z)<.044)lit.add(i);
  if(g===25&&col===0xcb995e&&y<.713)for(let q of [shoe,gas,bed,mid]){
    if(x>=q[1]-.002&&x<q[3]+.002&&z>q[2]-.002&&z<q[4]+.002)paint.add(q)
  }
 if(t){t.p.push([x,z]);if(mat===1)t.tiles++;if(mat===8)t.hardware++}
 if(z>11.6&&z<12.9&&y>.45&&x>-2.1&&x<-1.64&&col===0xc99561)cushion++;
 if(z>11.6&&z<17.5&&y<1.33&&x<-2){
    if(col===0x222426||col===0x707379||col===0xc7c9c7){
       let v=Math.hypot(Math.max(shoe[1]-x,0),Math.max(0,z-shoe[4],shoe[2]-z));
       minWheel=Math.min(minWheel,v);tireHits++;
       if(col===0x222426)ct.forEach(([X,Z],car)=>{
         if(Math.abs(x-X)<1.05&&Math.abs(z-Z)<1.78){
            let j=car*4+(x>X?2:0)+(z>Z?1:0);
            let grade=-.45-.3*Math.min(1,Math.max(0,(z-14.273)/4.652));
            contacts[j]=Math.min(contacts[j],y-grade)
         }
       })
    }
    if(col===0xe4e0d6||col===0x697f82)minMirror=Math.min(minMirror,shoe[1]-x);
 }
 if(mat===6&&x>nose[1]&&x<nose[3]&&z>nose[4]&&y<-.32&&y>-.56)vineBins.add(Math.floor(x*5));
 if(mat===6&&x>=win[1]&&x<=win[3]&&z>win[4]&&z<bed[4]+.2&&y>1.15&&y<2.36)plantBins.add(Math.floor((x-win[1])*4))
}

}
console.log({base:[...base],camel,pipes,back:[...back],lit:lit.size,paint:paint.size});
A(camel>80&&pipes>18&&base.size===3&&back.size===3,'integrated side planter, camel seat and 3 pads');
A(lit.size>=10&&paint.size===4,'lights or fixed finish missing');
A(vineBins.size>=15&&plantBins.size>=9,'creepers and full-width foliage');
A(cushion>50&&tireHits>300&&minWheel>.43&&minMirror>.30,'recheck cushion, tyre and mirror envelopes');
console.log(contacts);A(contacts.every(d=>Math.abs(d)<(M.lite?.00115:.0006)),'car wheels floating or buried');
for(let c of checks){
  A(c.tiles>=150&&c.hardware>=20&&c.k===1,'missing fired-clay leaf or lock');
  for(let i=0;i<=48;i++){
    const C=Math.cos(c.turn*i/48),S=Math.sin(c.turn*i/48);
    for(let [x,z] of c.p){
      const Z=c.z+(z-c.z)*C+(x-c.x)*S,X=c.x+(x-c.x)*C-(z-c.z)*S;
      if(X<c.a.x+.031)A(Math.abs(Z-c.a.z)<c.a.w/2+.001,'moving leaf fouls its jamb '+[c.a.name,Z-c.a.z,X-c.a.x,i,x,z]);
      if(c.a===acts[0])A(Z>win[4]&&Z<nose[2]&&X>gas[1]+.05,'gas door hits planting');
      else A(Z>porch[4]&&Z<shoe[4]&&X>post[3]&&X<-.98,'shoe door hits masonry or vehicle lane');
    }
  }
}
eval('const house=scene;'+read('walk.js')+';A(!allowed(0,-7.414,11.773,.18));mechanics.target[named.ladderGate.id]=mechanics.state[named.ladderGate.id]=1;for(let i=0;i<=300;i++)A(allowed(0,-7.414,11.63+i*.0204,.18),"car passage "+i)');
console.log(dir,'Upper court passes. Minimum tyre-to-bench gap',minWheel.toFixed(3),'m, mirror side margin',minMirror.toFixed(3),'m. 8 wheel contacts, 196 leaf poses, 301 path samples, 10 embedded lights, foliage across opening, vines on lower riser.');
