'use strict';
const stops=house.rooms,levels=[0,-1.65,-3.15,-6.3,3.15];
const mechanics={state:[0,0,0,0,0,1,0],target:[0,0,0,0,0,1,0],ride:0};
const getLevel=y=>y===3.15?3:y===0?0:y===-6.3?2:1;
const areas=levels.map(y=>({slabs:house.floors.filter(a=>a[0]==y),blocks:house.obstacles.filter(a=>a[0]==y),names:house.zones.filter(a=>a[0]==y)}));
const inside=(x,z,x1,z1,x2,z2)=>x>=x1&&x<=x2&&z>=z1&&z<=z2;
const standOn=(a,x,z)=>a.slabs.some(r=>inside(x,z,r[1],r[2],r[3],r[4]));
const goods=house.actions,doorList=goods.filter(a=>a.kind==='door'),named=Object.fromEntries(goods.map(a=>[a.key,a])), count8=7+goods.length;
mechanics.state.length=mechanics.target.length=count8;
mechanics.state.fill(0,6);mechanics.target.fill(0,6);
function dist8(x,z,X,Z,u,v){
 let a=Math.max(0,Math.min(1,((x-X)*u+(z-Z)*v)/(u*u+v*v||.00001)));
 return Math.hypot(x-X-a*u,z-Z-a*v)
}
function doorHits(a,t,x,z,r=.132){
 if(a.slide){
  let w=a.w*(1-2*t/3),d=a.slide*a.w*t/3;
  return dist8(x,z,a.x+(d-w/2)*a.c,a.z+(d-w/2)*a.s,w*a.c,w*a.s)<r+.051
 }
 for(let [X,Z,u,v,b,k] of a.leaves){
  let c=Math.cos(b*t),s=Math.sin(b*t);
  if(dist8(x,z,X,Z,u*c-v*s,u*s+v*c)<r+k/2)return true
 }return false
}
function doors8(y,x,z,r){
 for(let a of doorList)if(a.f===y&&Math.abs(a.x-x)<a.w+.31&&Math.abs(a.z-z)<a.w+.31){
  let p=mechanics.state[a.id];
  if(doorHits(a,p,x,z,r)||p!==mechanics.target[a.id]&&doorHits(a,mechanics.target[a.id],x,z,r))return true
 }
 return false
}
function pose8(state){
 let m=new Float32Array(4*221);
 for(let j=0;j<house.rigs.length;j++){
  let [id,k,x,z,t,room]=house.rigs[j],p=state[id]||0;
  p=p*p*(3-2*p);
  if(k===2)m.set([-3,p,0,0],4*j);
  else if(k===1){
   let c=Math.cos(p*t),s=Math.sin(p*t);m.set([c,s,x-c*x+s*z,z-s*x-c*z],4*j)
  }else m.set([1,0,x*p,z*p],4*j)
 }
 return m
}

function allowed(y,x,z,r=.132){
 if(doors8(y,x,z,r))return false;
 const extent=i=>Math.max(mechanics.state[i],mechanics.target[i]);
 if(y===-6.3&&extent(1)>.03){
  if((Math.abs(x-.028)<.047+r&&z> -2.90-r&&z< -1.803+r)||(Math.abs(z+1.824)<.045+r&&x>-.03-r&&x<1.015+r))return false
 }
 if(y===0&&extent(0)>.03&&x< -1.19+r&&x> -2&&z>7.913-r&&z<8.223+r)return false;
 if(y===0&&extent(3)>.03&&inside(x,z,2.65-r,9.539-r,3.045+r,10.371+r))return false;
 if(y===0&&extent(4)>.03&&inside(x,z,2.69-r,9.99-r,3.045+r,10.39+r))return false;
 // Distinguish the low cabinet aisle from the stair trigger beside it.
 if(y===-6.3&&x>-.01-r&&x<4.36&&z>-.01-r&&!(z>.073+r&&z<1.15-r&&x<3.066-r))return false;
 if(y===-6.3&&x< -6.245+r&&z>.362-r&&x> -6.314-r)return false;
 if(y===-6.3&&x<-3.27&&x> -6.30&&z>-.766&&z<.368&&x< -5.651&&z> .11-r)return false;
 let a=areas[levels.indexOf(y)];
 if(!a||!standOn(a,x,z)||!standOn(a,x+r,z)||!standOn(a,x-r,z)||!standOn(a,x,z+r)||!standOn(a,x,z-r))return false;
 for(let q of a.blocks){
 let d=q[5]?r*.82:r;
 if(x<=q[1]-d||z<=q[2]-d||x>=q[3]+d||z>=q[4]+d)continue;
 let u=Math.max(0,q[1]-x,x-q[3]),v=Math.max(0,q[2]-z,z-q[4]);
 if(u*u+v*v<d*d)return false
 }return true
}
function locate(y,x,z){let p=areas[levels.indexOf(y)].names.find(q=>inside(x,z,q[2],q[3],q[4],q[5]));return p?p[1]:['Upper gallery','Half-landing','Bedroom landing','Lower landing','Roof terrace'][levels.indexOf(y)]}
const runSide=z=>z>.195&&z<.956?1:z>1.41&&z<2.155?2:0;
function advance(c,x,z){
 if(c.fixed)return;
 if(c.ladder||(!c.stair&&z>=6.035&&z<=6.571&&(
  c.floor===0&&x>=-7.08&&c.x< -7.08 || c.floor===3.15&&x<=-6.17&&c.x> -6.17))){
  let p=Math.max(0,Math.min(1,(c.ladder?.p??(c.floor===0?0:1))+(x-c.x)/3.88));
  c.z=6.303;c.x=-7.08+.12*p+.79*Math.max(0,(p-.83)/.17);
  c.floor=p<.5?0:3.15;
  c.ladder=(p>0&&p<1)?{p,y:-.36+3.51*Math.min(1,p/.915)}:null;
  if(!c.ladder)c.x=p?-6.169:-7.081;
  return
 }
 let upper=c.stair?.upper, side=runSide(z);
 if(upper===undefined){
  if(c.floor===-1.65&&x>=3.31&&z<2.26)upper=0;
  else if(x>-.19&&x<0.06&&c.x<=.05&&side){
   if(c.floor===0&&side===1)upper=0;
   if(c.floor===-3.15)upper=side===2?0:-3.15;
   if(c.floor===-6.3&&side===2)upper=-3.15
  }
 }
 if(upper!==undefined){
  if(x<-.19){
   let y=side===1?upper:upper-3.15;
   if(side&&allowed(y,x,z)){c.floor=y;c.stair=null;c.x=x;c.z=z}
   return
  }
  if(z>=2.26){
   if(upper===0&&x>=3.31&&x<=4.04&&allowed(-1.65,x,z)){c.floor=-1.65;c.stair=null;c.x=x;c.z=z}
   return
  }
  if(x>4.04||z<.195||(!side&&x<3.33)||x<3.33&&z>2.155)return;
  let t=Math.max(0,Math.min(1,x/(side===2?3.013:3.224)));
  let y=upper-(side===2?3.15-1.50*t:1.65*t);
  c.stair={upper,y};c.floor=upper===0?(y>-.83?0:y> -2.40?-1.65:-3.15):y> -4.8?-3.15:-6.3;
  c.x=x;c.z=z;return
 }
 if(allowed(c.floor,x,z)){c.x=x;c.z=z}
}
function moveBy(c,dx,dz){
 let n=Math.ceil(Math.hypot(dx,dz)/.032);
 for(let i=0;i<n;i++){
 advance(c,c.x+dx/n,c.z);advance(c,c.x,c.z+dz/n)
 }}
