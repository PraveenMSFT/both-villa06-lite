;(function(){
// Check the final, indexed geometry in each WC's seated reference frame.
;(()=>{
 'use strict';
 const fs=require('node:fs'),A=require('node:assert/strict'),dir=process.argv[2]||'.';
 const M=JSON.parse(fs.readFileSync(dir+'/scene.js','utf8').slice(12,-1));
 const load=require(require('node:path').resolve(dir,'checks/packets.cjs'));
 const bronze=0xa77647,nickel=0xbec2c2,bore=0x988569,paper=0xf8f6ee,nozzle=0x383533,seat=0xf0f0e9;
 const inspect=new Set([seat,bronze,nickel,bore,paper,nozzle]);
 // WC, zone, slab Y, X, Z, heading, tiled rear plane, finish,
 // spray lateral centre, paper centre, mounting face, mount type.
 const units=[
  ['Master',1,0,3.736,-.441,-1,-.3215,bronze,-.354,.378,-.3215,'wall'],
  ['Parents',4,0,-4.90225,11.089,-1,-.3215,nickel,-.316,.334,-.3215,'wall'],
  ['Powder',0,0,4.623,5.916,1,-.359,nickel,-.354,.378,-.359,'wall'],
  ['Arundhati',3,-3.15,3.736,-.441,-1,-.3215,bronze,-.354,.378,-.3215,'wall'],
  ['Abhiraami',2,-3.15,-1.35825,-3.3105,1,-.3375,bronze,-.283,.278,-.3375,'wall'],
  ['GF-2',0,-6.3,3.730,-.445,-1,-.3215,nickel,-.354,.378,-.3215,'wall']
 ].map(args=>({args,points:[]}));
 const {lite,stride}=M,j=lite?14:32,d=lite?2:4,kind=lite?9:42;
 let rolls=0,heads=0;
 for(const p of M.parts){
   if(p.group>0) continue;
   const b=load(dir,M,p),idx=p.vertices*stride,pos=i=>lite?b.readInt16LE(i)*.001:b.readFloatLE(i);
   const used=new Uint8Array(p.vertices);
   for(let k=idx;k<idx+p.count*2;k+=2)used[b.readUInt16LE(k)]=1;
   for(let k=0,i=0;i<idx;k++,i+=stride){
     const color=b.readUIntBE(i+j,3);
     if(!used[k]||!inspect.has(color))continue;
     const x=pos(i),y=pos(i+d),z=pos(i+2*d),room=b[i+j+9],mat=b[i+kind];
     if(color===paper)rolls++;
     if(color===nozzle)heads++;
     for(const {args:[name,r,f,X,Z,c],points} of units){
       if(r===room&&Math.abs(x-X)<.52&&y>f+.07&&y<f+1.08&&Math.abs(z-Z)<.79)
         points.push([color,c*(x-X),y-f,c*(z-Z),mat]);
     }
   }
 }
 let localRolls=0,localHeads=0;
 for(const {args:[name,r,f,X,Z,c,wall,m,h,t,base,fix],points} of units){
   const dx=r===2?-.034:r===4?-.075:-.094, ox=r===2?.063:-.064;
   function count(label,color,x,y,z,rx,ry,rz,min=1){
     const amount=points.filter(([col,u,v,w,mat])=>col===color&&mat===((col===m||col===nozzle)?8:0)
       &&Math.abs(u-x)<=rx+.0011&&Math.abs(v-y)<=ry+.0011&&Math.abs(w-z)<=rz+.0011).length;
     A(amount>=min,name+' / '+label+' expected '+min+' indexed vertices, got '+amount);
   }
   // Symmetric seat ring and asymmetric upright lid establish facing independent of new hardware.
   for(const s of [-1,1])count('seat ring',seat,.214*s,.436,.081,.008,.01,.01);
   count('forward seat edge',seat,0,.436,.347,.01,.01,.01);
   count('cistern',seat,0,.745,-.259,.213,.293,.084,10);
   count('seated-right valve flange meets wall',m,h+dx,.522,wall-.003,.033,.033,.002,5);
   count('seated-right cradle meets wall',m,h,.803,wall-.003,.03,.03,.002,5);
   count('sprayer grip',m,h,.843,wall+.132,.02,.067,.02,12);
   count('sprayer head',m,h,.926,wall+.182,.024,.024,.01,12);
   count('perforated face',nozzle,h,.926,wall+.186,.015,.015,.003,40);
   count('connected hose return',m,h+dx/2,.143,wall+.09,.025,.017,.025,10);
   count('valve coupling',m,h+dx,.462,wall+.049,.017,.011,.017,6);
   count('grip coupling',m,h,.74,wall+.132,.015,.012,.015,6);
   A.equal(base,wall);A.equal(fix,'wall');const [ax,ay,az]=[t+ox,.672,base-.003];
   count('holder mount on '+fix,m,ax,ay,az,.042,.036,.019,5);
   for(const s of [-1,1]){
     count('seated-left spindle ends',m,t+s*.064,.672,base+.106,.01,.015,.015,7);
     count('paper bore',bore,t+s*.0525,.672,base+.106,.002,.020,.020,10);
   }
   count('paper',paper,t,.672,base+.106,.054,.055,.055,50);
   count('loose edge',paper,t,.554,base+.168,.054,.01,.005,2);
   for(const [col,u,v,w] of points){
     if(col===paper){localRolls++;A(u>.15&&Math.abs(u-t)<.055&&Math.abs(w-base-.106)<.064&&Math.abs(v-.672)<.122,name+' wrong roll side or extent')}
     if(col===nozzle){localHeads++;A(u<-.25&&Math.abs(u-h)<.023&&Math.abs(v-.926)<.031,name+' wrong spray side or extent')}
   }
 }
 A.equal(rolls,localRolls,'orphan paper'); A.equal(heads,localHeads,'orphan sprayer');
 console.log('V20 | All 6 seated-right health faucets and seated-left paper holders verified in the packed mesh (3 brushed bronze, 3 brushed nickel).');
})();

})();

;(function(){
// Verify the actual packed Balinese wall, gate leaf, grille and movement.
;(()=>{
 'use strict';
 const fs=require('node:fs'),path=require('node:path'),ok=require('node:assert/strict');
 const dir=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(dir,n+'.js'),'utf8');
 const M=JSON.parse(read('scene').slice(12,-1)),H=JSON.parse(read('plan').slice(12,-1));
 const load=require(path.resolve(dir,'checks/packets.cjs'));
 const action=H.actions.find(q=>q.key==='walkGate'),rig=H.rigs.findIndex(r=>r[0]===action.id&&r[1]===5);
 ok(action.gate&&rig>=0,'Missing Balinese passage gate');
 const wall=[],header=[],low=new Set(),high=new Set(),near=(x,y)=>Math.abs(x-y)<.0011;
 let top=-Infinity;
 for(const p of M.parts){
   if(p.group>0)continue;
   const b=load(dir,M,p),end=M.stride*p.vertices,P=new Map();
   for(let j=0,i=0;i<end;i+=M.stride,j++){
     const color=b.readUIntBE(i+(M.lite?14:32),3);
     if(color!==0x936647&&color!==0x293637&&color!==0x394140)continue;
     const at=k=>M.lite?b.readInt16LE(i+2*k)*.001:b.readFloatLE(i+4*k);
     const z=at(2),x=at(0),y=at(1)+3.15;
     if(z<2.35||z>2.525||x< -8.37||x> -6.53||y<-.301||y>1.205)continue;
     const id=b[i+(M.lite?23:41)];
     if(id===35+rig&&color===0x293637)top=Math.max(y,top);
     if(id>=35||x> -7.197)continue;
     if(color===0x936647&&near(z,2.5205))P.set(j,[x,y,wall]);
     if(color===0x293637&&near(z,2.400)&&y>1.089)P.set(j,[x,y,header]);
     if(color===0x394140&&near(z,2.391)){
       if(near(y,.5215))low.add(Math.round(x*1000));
       if(near(y,1.09))high.add(Math.round(x*1000))
     }
   }
   if(P.size)for(let j=end;j<b.length;j+=6){
      const a=P.get(b.readUInt16LE(j)),q=P.get(b.readUInt16LE(j+2)),r=P.get(b.readUInt16LE(j+4));
      if(a&&q&&r&&a[2]===q[2]&&a[2]===r[2])a[2].push([a,q,r])
   }
 }
 const cross=(a,b,x,y)=>(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
 function covers(F,x,y){
   return F.some(([a,b,c])=>{
     const A=cross(a,b,x,y),B=cross(b,c,x,y),C=cross(c,a,x,y);
     return Math.abs(A+B+C)>1e-9&&(Math.min(A,B,C)>=-1e-8||Math.max(A,B,C)<=1e-8)
   })
 }
 ok(near(top,1.132),'Missing slab gate leaf');
 for(let i=0;i<=233;i++){
   const x=-8.3635+.005*i;
   for(let j=0;j<74;j++)ok(covers(wall,x,-.299+.01*j),'Gap in fixed garden return at '+[x,j]);
   if(x>=-8.294)ok(covers(header,x,top-.002)&&covers(header,x,top-.04),'Grille header below gate at '+x);
 }
 ok(header.length&&header.every(t=>t.every(v=>v[1]<=top+.001)),'Grille header above gate');
 ok.deepEqual(low,high,'Interrupted vertical bars on garden grille');
 ok(low.size>=22,'Missing garden grille pickets');
 const sides=[-8295,...Array.from(low).sort((a,b)=>a-b),-7198];
 for(let i=1;i<sides.length;i++)ok(sides[i]-sides[i-1]<94,'Wide grille gap at '+sides[i]);
 function passage(){
   const id=named.walkGate.id;
   for(const f of [0,1]){
     mechanics.state[id]=mechanics.target[id]=f;
     for(let x=-8.35;x< -7.19;x+=.01)ok(!allowed(-3.15,x,2.49,.025),'Walkable gap in the fixed wall '+x);
     if(!f)ok(!allowed(-3.15,-6.84,2.384,.138),'Closed passage gate allows entry');
     else for(let z=2.015;z<3.0;z+=.015)ok(allowed(-3.15,-6.84,z,.138),'Blocked gate passage at '+z)
   }
 }
 eval(read('plan')+';'+read('walk')+';('+passage.toString()+')()');
 console.log('Balinese passage verified from wall to latch, grille to gate height and gate closed/open.');
})();

})();

;(function(){
;(function(){
// V20 • Real, packed stone outlines, including the wider rings below grass level.
const fs=require('node:fs'),assert=require('node:assert/strict'),dir=process.argv[2]||'.';
const M=JSON.parse(fs.readFileSync(dir+'/scene.js','utf8').slice(12,-1));
const paving=new Set([0xb8ad98,0x9b988c,0xbfb49e,0xa59784,0x9b9081,0xa6a599,0xb1a790]);
const pebbles=new Set([0xb3a488,0x7e766b,0xbcb9aa,0x8b8b83,0xa68b71,0x7c736a,0x9e9989]);
const lips=[[],[]],bed=[],trim=[],outer=[],stones=Array.from({length:10},()=>[]);
for(const p of M.parts){
 if(p.group>0)continue;
 const b=require('./packets.cjs')(dir,M,p),s=M.stride,d=M.lite?2:4,rgb=M.lite?14:32;
 const pos=i=>M.lite?b.readInt16LE(i)*.001:b.readFloatLE(i);
 for(let i=0;i<s*p.vertices;i+=s){
  const z=pos(i+d*2);if(z< -6.96||z> -5.54)continue;
  const x=pos(i);if(x<.1||x>5.59)continue;
  const y=pos(i+d)+6.3;if(y<-.51||y>-.13)continue;
  const c=b.readUIntBE(i+rgb,3),v=[x,y,z];
  if(c===0x6d6253)lips[+(y<-.22)].push(v);
  if(c===0x998875)bed.push(v);
  if(paving.has(c))stones[Math.floor((x-.15)/.541)]?.push(v);
  if(pebbles.has(c))(z< -6.55?outer:trim).push(v)
 }
}
const lo=(v,i)=>Math.min(...v.map(p=>p[i])),hi=(v,i)=>Math.max(...v.map(p=>p[i]));
const near=(a,b)=>Math.abs(a-b)<.002;
assert(bed.length>=16&&near(lo(bed,2),-6.165)&&near(hi(bed,2),-5.577),'MPR garden stair footprint');
for(let i=0;i<2;i++){
 const row=lips[i];
 assert(near(hi(row,1),-.145-i*.15)&&near(lo(row,2),-5.8755-i*.294)&&near(hi(row,0)-lo(row,0),2.276),'Both MPR nosings must remain')
}
const left=lo(lips[1],0),right=hi(lips[1],0),nose=lo(lips[1],2);
const apron=stones.filter(v=>hi(v,0)>left-.04&&lo(v,0)<right+.04).flat();
assert(stones.every(v=>hi(v,0)-lo(v,0)>.28&&hi(v,2)-lo(v,2)>.24),'Keep ten usable paving stones on the approach');
assert(trim.length>100&&outer.length>100&&apron.length>100,'MPR edging and approach must remain present');
const front=nose-hi(apron,2),back=lo(apron,2)-hi(outer,2);
const sides=Math.min(...trim.map(([x])=>Math.max(left-x,x-right)));
assert(front>.035&&back>.025&&sides>.035,`MPR garden stone clearance (m) at steps ${front}, outer border ${back}, side borders ${sides}`);
console.log('MPR garden • both steps and 10 paving stones verified. Minimum clearances in mm (nosings, border, sides)',[front,back,sides].map(v=>Math.round(v*1000)));
})();

})();

;(function(){
// Exercise the two theatre controls and the actual vertex groups used by the renderer.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),root=process.argv[2]||'.';
const read=n=>fs.readFileSync(root+'/'+n+'.js','utf8');
const M=JSON.parse(read('scene').slice(12,-1)),tour=read('tour'),view=read('view');
const vertices=Array.from({length:6},()=>[]);
for(const p of M.parts){
 assert(p.vertices<=65000&&p.count<=500000&&p.count%3===0&&p.length<=5200000&&p.vertices*M.stride+p.count*2<=4000000,'loader packet limit '+p.name);
 if(p.group>0)continue;
 const b=require('./packets.cjs')(root,M,p),d=M.lite?2:4;
 const pos=i=>M.lite?b.readInt16LE(i)*.001:b.readFloatLE(i);
 const used=new Uint8Array(p.vertices);
 for(let i=p.vertices*M.stride;i<b.length;i+=2)used[b.readUInt16LE(i)]=1;
 for(let i=0;i<p.vertices*M.stride;i+=M.stride){
  const k=b[i+(M.lite?23:41)]-10;
  if(k>=0&&k<6&&used[i/M.stride])vertices[k].push([pos(i),pos(i+d),pos(i+2*d)])
 }
}
const document={body:null,hidden:false,createElement:el,querySelector:get,querySelectorAll:()=>[]};
function el(tag){return {tag,hidden:true,open:false,children:[],classList:{add(){},remove(){},toggle(){}},append(...items){this.children.push(...items)},set innerHTML(v){this.children=[];this.html=v},get innerHTML(){return this.html},setAttribute(){},focus(){},style:{},close(){this.open=false}}}
const els={};function get(k){return els[k]??=el(k)}
document.body=el('body');
const innerWidth=390,innerHeight=844,matchMedia=()=>({matches:false}),requestAnimationFrame=()=>1;

assert(view.includes('gl.uniform4fv(u.seat20,seats20(mechanics.state))')&&view.includes('P.xy=hinge*P.xy+a20.zw'));
eval(read('plan')+';'+read('walk')+';'+read('journey')+';'+tour.slice(0,tour.indexOf('function bind()'))+';('+verifySeats.toString()+')()');
function verifySeats(){
 render=()=>{};
 const pair=[named.recliner1,named.recliner2],fine=(x,y)=>Math.abs(x-y)<.0015;
 assert.equal(goods.filter(a=>a.kind==='recliner').length,2);
 const pose=()=>[cam.floor,cam.x,cam.z,cam.yaw,cam.pitch,cam.eyeAdjust,cam.fov];
 const testView=(x,y,z)=>{
   const h=cam.yaw,p=cam.pitch,dx=x-cam.x,dz=z-cam.z,dy=y-cam.floor-1.536-(cam.eyeAdjust||0);
   const front=dx*Math.sin(h)-dz*Math.cos(h),depth=front*Math.cos(p)+dy*Math.sin(p);
   const asp=innerWidth/innerHeight,t=Math.tan(cam.fov/2)*Math.max(1,Math.min(1.35,1/asp));
   const u=(dx*Math.cos(h)+dz*Math.sin(h))/(depth*t*asp),v=(dy*Math.cos(p)-front*Math.sin(p))/(depth*t);
   assert(depth>.04&&Math.abs(u)<1&&Math.abs(v)<1,'tour framing '+[x,y,z,u,v])
 };
 function inspect(index,project){
  const m=seats20(mechanics.state);
  const bounds=[];
  for(let k=index;k<6;k+=2){
   const [c,s,u,v]=m.slice(k*4,k*4+4);
   assert(fine(c*c+s*s,1));assert(vertices[k].length>175);
   let lo=10,hi=-10,b=10,t=-10;
   for(const [x,y,z] of vertices[k]){
    const X=c*x-s*y+u,Y=s*x+c*y+v;
    assert(Math.abs(z-pair[index].z)<.42);
    if(project)testView(X,Y,z);
    lo=Math.min(lo,X);hi=Math.max(hi,X);b=Math.min(b,Y+6.3);t=Math.max(t,Y+6.3)
   }
   assert(lo>.49&&hi<2.264&&b>.021&&t<1.43,'aisle or ground '+[k,lo,hi,b,t]);
   bounds.push({lo,hi,b,t})
  }
  const [back,foot,seat]=bounds;
  assert(foot.lo<seat.hi+.009&&back.hi>seat.lo,'detached pad');
  return [back.t,foot.hi,foot.b,seat.hi]
 }
 for(const [i,a] of pair.entries()){
  const other=pair[1-i],unchanged=inspect(1-i);
  assert.equal(a.chair,i+1);
  for(const stop of [31,32]){
   visit(stop,true);
   if(stop===32){cam.yaw=Math.atan2(a.x-cam.x,cam.z-a.z);cam.pitch=-.42}
   update();assert(candidates().includes(a),'focus '+a.key+' stop '+stop);
   for(const target of [1,0]){
    focused=a;refresh8();assert.equal(get('#act8').textContent,target?'Recline':'Straighten');
    operate9();assert(shot9&&shot9.id===a.id);align9(shot9.when+shot9.ms+200);
    assert.equal(mechanics.target[a.id],target);
    const at=pose();let prev;
    for(let j=0;j<=50;j++){
     mechanics.state[a.id]=target?j/50:1-j/50;
     const b=inspect(i);
     assert.deepEqual(inspect(1-i),unchanged);assert.equal(mechanics.state[other.id],0);
     assert.deepEqual(pose(),at);
     if(prev)assert(target?b[1]+.001>=prev[1]:b[1]-.001<=prev[1]);
     prev=b
    }
    assert(allowed(a.f,cam.x,cam.z)&&allowed(a.f,.314,a.z)&&allowed(a.f,2.49,a.z));
    assert(target?prev[0]<1.34&&prev[1]>2.24&&prev[2]>.35&&prev[3]>1.87:prev[0]>1.41&&prev[1]<1.76&&prev[2]<.032&&prev[3]<1.69);
    assert.equal(get('#act8').disabled,false);refresh8()
   }
  }
 }
 start8();
 const demos=driver.line.parts.filter(p=>itinerary[p.n][1]==='event'&&itinerary[p.n][2][3]==='Theatre recliners');
 assert.deepEqual(demos.map(p=>itinerary[p.n][2][1]),[1,0]);
 for(const [i,part] of demos.entries()){
  assert.equal(itinerary[part.n][0],'Home theatre');
  assert.deepEqual(itinerary[part.n][2][0],pair.map(a=>a.id));
  seek13(part.at+.002);const at=pose();
  assert(driver.detail.includes(i?'Straighten':'Recline'));
  for(let j=0;j<=32;j++){
   seek13(part.at+.001+(part.step.time-.002)*j/32);
   assert.deepEqual(pose(),at);assert.equal(cam.floor,-6.3);
   assert.equal(mechanics.state[pair[0].id],mechanics.state[pair[1].id]);
   inspect(0,true);inspect(1,true)
  }
  assert.equal(mechanics.state[pair[0].id],i?0:1);
  seek13(part.at+.95);pause8(true);play8(.46);assert.deepEqual(pose(),at);
  for(const a of pair)assert(fine(mechanics.state[a.id],.5));
  pause8(false);seek13(part.at+part.step.time-.002)
 }
 stop8();
 console.log('Theatre verified. Two independent seats, backrest and leg travel, both shortcuts, stationary tour, pause, seek and portrait framing.')
}

})();

// Measure real, indexed coordinates in the delivered packets. Both the vanity
// lip and the shower post overhang the cabinetry and glass respectively.
;(()=>{
 'use strict';
 const root=process.argv[2]||'.',assert=require('node:assert/strict'),read=n=>require('node:fs').readFileSync(root+'/'+n+'.js','utf8');
 const load=require('./packets.cjs'),M=JSON.parse(read('scene').slice(12,-1)),H=JSON.parse(read('plan').slice(12,-1));
 const {lite,stride}=M,d=lite?2:4,j=lite?14:32;
 const seats=[
  ['Parents',4,0,-4.90225,11.089,-4.4635,-5.341,10.546],
  ['Lower',0,-6.3,3.73,-.445,3.190,4.270,-.988],
  ['Abhiraami',2,-3.15,-1.35825,-3.3105,-1.718,-.9985,-2.845]
 ].map(([name,r,f,x,z,lip,post,pz])=>({name,r,f,x,z,lip,post,pz,V:[]}));
 const seat=0xf0f0e9,metal=0xa7a5a0,slate=0x484c4c,ceramic=0xeee8da,walnut=0x643a25,glass=0x99c5ca,cane=0xc0975e;
 const colors=new Set([seat,metal,slate,ceramic,walnut,glass,cane]);
 for(const p of M.parts){
  if(p.group>0)continue;
  const b=load(root,M,p),idx=p.vertices*stride,pos=i=>lite?b.readInt16LE(i)*.001:b.readFloatLE(i);
  const used=new Uint8Array(p.vertices);
  for(let k=idx;k<idx+p.count*2;k+=2)used[b.readUInt16LE(k)]=1;
  for(let k=0,i=0;i<idx;k++,i+=stride){
   const color=b.readUIntBE(i+j,3);if(!used[k]||!colors.has(color))continue;
   const x=pos(i),y=pos(i+d),z=pos(i+2*d),r=b[i+j+9];
   for(const a of seats)if((a.r===r||r>=35)&&Math.abs(a.x-x)<1.85&&Math.abs(z-a.z)<1.45&&y>a.f-.001&&y<a.f+2.15)a.V.push([x,y-a.f,z,color,r]);
  }
 }
 function span(v,i=0){
  assert(v.length>=4,'missing indexed mesh');
  const q=v.map(p=>p[i]);return [Math.min(...q),Math.max(...q)]
 }
 const near=(a,b,msg,tol=.0012)=>assert(Math.abs(a-b)<tol,msg+' measured '+a+' expected '+b);
 for(const a of seats){
  const {name,r,f,x,z,lip,post,pz,V}=a;
  const top=span(V.filter(([u,h,w,m,t])=>t===r&&m===slate&&h>.72&&h<.790&&w<z+.4&&w>z-1.4));
  const jamb=span(V.filter(([u,h,w,m,t])=>t===r&&m===metal&&h<2.108&&Math.abs(w-pz)<.015&&Math.abs(u-post)<.03));
  const panel=span(V.filter(([u,h,w,m,t])=>t===r&&m===glass&&Math.abs(u-post)<.03));
  const side=lip<post?1:0;
  near(top[side],lip,name+' vanity edge');near(jamb[1-side],post,name+' shower post');
  near((jamb[0]+jamb[1])/2,(panel[0]+panel[1])/2,name+' post on shower glass');
  const porcelain=V.filter(([u,h,w,m,t])=>t===r&&m===seat&&Math.abs(u-x)<.54&&Math.abs(w-z)<.56);
  const [l,b]=span(porcelain.filter(([u,h])=>h>.405&&h<.47)),center=(l+b)/2;
  near(b-l,.428,name+' seat width');
  near(center,x,name+' WC centre');
  near(center,(top[side]+jamb[1-side])/2,name+' midpoint between physical edges');
  const [lo,hi]=[top[side],jamb[1-side]].sort((a,b)=>a-b);
  near(l-lo,hi-b,name+' matching side clearances',.002);
  assert(l-lo>.143&&hi-b>.143,name+' insufficient fitted side space');
  // Verify the vitreous bowl below the seat and its forward reach as well.
  const bowl=porcelain.filter(([u,h,w])=>h>.255&&h<.31&&Math.abs(u-x)<.24);
  const [a0,a1]=span(bowl);
  near((a0+a1)*.5,x,name+' bowl position',.004);
  near(a1-a0,.401,name+' bowl width',.005);
  near(span(bowl,2)[r===2?1:0],z+(r===2?1:-1)*.3375,name+' bowl projection',.004);
  assert(H.obstacles.some(([floor,X,Z,U,W,t])=>floor===f&&t===1&&Math.abs((X+U)*.5-center)<.001&&Math.abs(U-X-.406)<.002&&Math.abs((Z+W)*.5-z-(r===2?.022:-.022))<.001),'stale WC collision '+name);
 }
 const V=seats[2].V;
 const body=span(V.filter(([u,h,w,m,t])=>t===2&&m===walnut&&h>.08&&h<.654&&w< -3.155&&w> -3.625));
 const top=span(V.filter(([u,h,w,m,t])=>t===2&&m===slate&&h>.72&&h<.790&&w< -3.08&&w> -3.645));
 const rim=span(V.filter(([u,h,w,m,t])=>t===2&&m===ceramic&&h>.905&&h<.935&&w< -3.08&&w> -3.645));
 near(body[1]-body[0],.720,'Abhiraami cabinet body');near(body[0],-2.45,'unchanged outer edge');
 near(top[1]-top[0],.744,'Abhiraami counter');
 // The round rim is tessellated. The widest sampled pair can be just
 // inside the nominal diameter at the curve's true lateral extrema.
 near(rim[1]-rim[0],.6692,'Abhiraami basin width',.0045);
 for(const i of [0,1])near(Math.abs(body[i]-rim[i]),.0254,'one-inch basin margin '+i,.0025);
 const action=H.actions.find(a=>a.key==='c79');
 assert(action?.style==='slide'&&action.kind==='storage'&&action.f===-3.15);
 near(action.w,.72,'vanity action width');near(action.x,(body[0]+body[1])/2,'vanity action centre');
 const index=k=>H.rigs.findIndex(q=>q[0]===action.id&&q[1]===k),slide=index(0),lamp=index(2);
 assert(slide>=0&&lamp>=0,'sliding panel and internal light');
 const shutter=V.filter(([u,h,w,m,t])=>t===slide+35&&m===walnut);
 const still=V.filter(([u,h,w,m,t])=>t===2&&m===cane&&h>.13&&h<.63&&w> -3.15&&w< -3.13);
 const move=span(shutter),fixed=span(still);
 near((move[0]+move[1])/2,action.x+.18,'vanity sliding track');
 near((fixed[0]+fixed[1])/2,action.x-.18,'vanity fixed track');
 assert(span(still,2)[1]<span(shutter,2)[0],'panel tracks intersect');
 const pose=eval(read('plan')+';'+read('walk')+';pose8');
 const state=Array(H.actions.length+7).fill(0);
 for(const q of [0,.25,.5,.75,1,.75,.5,.25,0]){
  state[action.id]=q;
  const m=pose(state),dx=m[4*slide+2],e=q*q*(3-2*q);
  near(dx,-.36*e,'sliding panel travel');near(m[4*slide+3],0,'parallel motion');
  near(m[4*lamp+1],e,'vanity light');
  assert(move[0]+dx>=body[0]-.001&&move[1]+dx<=body[1]+.001,'panel outside housing');
  if(q===1)near((move[0]+move[1])/2+dx,(fixed[0]+fixed[1])/2,'panels stack fully')
 }
 console.log('All three WCs centred between measured counter and shower edges. Original bowls, one-inch basin margins, sliding vanity and light verified.')
})();

// V20 bathroom patch. Test wall contact on actual triangles and the complete
// static shower set. The existing three animated bronze shower systems stay intact.
;(()=>{
 'use strict';
 const fs=require('node:fs'), A=require('node:assert/strict'), dir=process.argv[2]||'.';
 const data=f=>JSON.parse(fs.readFileSync(dir+'/'+f+'.js','utf8').slice(12,-1));
 const M=data('scene'), H=data('plan'),load=require('./packets.cjs');
 const {lite,stride}=M,d=lite?2:4,j=lite?14:32;
 const nickel=0xbec2c2,bronze=0xa77647,satin=0xaaafaf,control=0x313939,groove=0x555957;
 const rooms=[
   ['Parents',4,0,-4.90225,11.4105,-1,0xa57457,-5.794,.334,-.064],
   ['Lower',0,-6.3,3.730,-.1235,-1,0x567777,4.723,.378,-.064],
   ['Abhiraami',2,-3.15,-1.35825,-3.648,1,0x68784a,null,.278,.063]
 ].map(([id,tag,y,X,Z,t,tile,U,h,o])=>({id,tag,y,X,Z,t,tile,U,h,o,points:[],faces:[]}));
 A.deepEqual(H.hydro.map(v=>v.key).sort(),['abhi','arun','main']);
 A.equal(H.actions.length,119);
 for(const p of M.parts){
  if(p.group>0)continue;
  const b=load(dir,M,p),start=p.vertices*stride,pos=i=>lite?b.readInt16LE(i)*.001:b.readFloatLE(i);
  const used=new Uint8Array(p.vertices);
  const pt=i=>[pos(i),pos(i+d),pos(i+2*d)];
  for(let i=start;i<b.length;i+=6){
   const a=b.readUInt16LE(i),c=b.readUInt16LE(i+2),e=b.readUInt16LE(i+4);
   used[a]=used[c]=used[e]=1;
   const k=a*stride,color=b.readUIntBE(k+j,3);
   if(color!==0xa57457&&color!==0x567777&&color!==0x68784a)continue;
   for(const q of rooms)if(q.tile===color&&Math.abs(pos(k+2*d)-q.Z)<.0012){
    const v=[pt(k),pt(c*stride),pt(e*stride)];
    if(v.every(([x,y,z])=>Math.abs(z-q.Z)<.0012))q.faces.push(v);
   }
  }
  for(let i=0,k=0;k<p.vertices;k++,i+=stride){
   if(!used[k])continue;
   const tag=b[i+j+9];
   if(![0,2,4].includes(tag))continue;
   const m=b.readUIntBE(i+j,3),kind=b[i+(lite?9:42)]&15;
   if(kind!==8)continue;
   const [x,y,z]=pt(i);
   for(const q of rooms)if(q.tag===tag&&Math.abs(z-q.Z)<.61&&Math.abs(x-q.X)<1.52&&y>q.y&&y<q.y+2.4)
    q.points.push([m,x,y-q.y,q.t*(z-q.Z)]);
  }
 }
 for(const {id,X,t,h,o,U,tag,faces,points,y} of rooms){
  function wall(x,Y,name){
   const edge=([a,b],[c,d])=>(x-a)*(d-b)-(Y+y-b)*(c-a);
   A(faces.some(([a,b,c])=>{
    const q=[edge(a,b),edge(b,c),edge(c,a)];
    return Math.abs(q[0]+q[1]+q[2])>1e-8&&(Math.min(...q)>=-1e-6||Math.max(...q)<=1e-6)
   }),id+' no tile behind '+name);
  }
  function has(name,mat,x,Y,Z,rx,ry,rz,n=1){
   let count=0;
   for(const [m,u,v,w] of points)
    if(mat===m&&Math.abs(x-u)<=rx+.0012&&Math.abs(Y-v)<=ry+.0012&&Math.abs(Z-w)<=rz+.0012)count++;
   A(count>=n,id+' '+name+' only '+count+' vertices, expected '+n);
  }
  const axis=X+t*(h+o),m=U?nickel:bronze;
  wall(axis,.672,'paper holder');wall(X+t*(tag===2?-.283:tag===4?-.316:-.354),.803,'WC spray');
  has('wall plate heel',m,axis,.672,-.003,.026,.026,.001,6);
  has('wall plate face',m,axis,.672,.012,.026,.026,.001,6);
  for(let z of [.009,.106])has('support',m,axis,.672,z,.009,.009,.001,5);
  has('spindle',m,X+t*(h-.069),.672,.106,.001,.01,.01,5);
  if(!U)continue;
  const square=tag===4;
  const tap=(label,col,x,...a)=>has(label,col,U+t*x,...a);
  for(const [x,Y,n] of [[0,2.158,'overhead arm'],[0,1.045,'trim'],[0,.576,'spout'],[-.257,1.358,'handset']]){
   wall(U+t*x,Y,n);
   if(n==='trim')tap('flush trim',groove,0,Y,-.003,.086,.114,.001,12);
   else tap(n+' wall connection',nickel,x,Y,-.003,.047,.047,.001,6)
  }
  tap('hanging rose',nickel,0,2.107,.3565,.134,.009,.134,14);
  tap('control plate',nickel,0,1.045,.013,square?.085:.074,square?.113:.095,.001,12);
  if(square){
   for(const [Y,size] of [[1.095,.047],[.997,.058]])for(const sign of [-1,1])
    tap('square handle edge',nickel,sign*(size/2-.0019),Y,.082,.001,.031,.001,2);
  }else{
   tap('upper selector',nickel,0,1.090,.062,.018,.017,.001,12);
   tap('lever tip',nickel,0,.904,.081,.025,.009,.001,3)
  }
  for(const col of [0xad4b30,0x32678d])tap('temperature index',col,0,square?1.036:1.052,.0145,.044,.025,.002,10);
  tap('spout aerator',control,0,.526,.192,.016,.004,.016,9);
  tap('bypass root',groove,0,.602,.141,.015,.008,.015,9);
  tap('bypass tip',nickel,.036,.647,.141,.009,.009,.009,16);
  tap('spray grip',nickel,-.257,1.356,.128,.022,.12,.022,20);
  tap('hand shower holes',control,-.257,1.496,.164,.047,.047,.001,170);
  // A continuous U between the underside of the spout and handpiece.
  for(let i=0;i<=10;i++){
    const k=Math.round(i*(lite?28:52)/10)/(lite?28:52),s=(1-Math.cos(Math.PI*k))/2;
    tap('flexible return '+i,nickel,-.257*s,.503+.712*s-.664*Math.sin(Math.PI*k),.069+.059*s+.064*Math.sin(Math.PI*k),.008,.008,.008,5)
  }
  A(!points.some(([col,u,v,w])=>col===0xbcc3c5&&Math.abs(U-u)<.039&&v>.7&&v<2.18&&w<.071),'old shower riser '+id)
 }
 console.log('Wall plates verified against tiled triangles. Two recessed trims, outlets, bypass levers, overheads, handsets and continuous hoses checked.')
})();

