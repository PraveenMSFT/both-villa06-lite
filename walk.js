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
  if(a.gate&&p!==mechanics.target[a.id]){
   // Hold the clear area of a moving gate during the whole transition.
   for(let n=0;n<=24;n++)if(doorHits(a,n/24,x,z,r))return true
  }
  if(doorHits(a,p,x,z,r)||p!==mechanics.target[a.id]&&doorHits(a,mechanics.target[a.id],x,z,r))return true
 }
 return false
}
function pose8(state){
 let m=new Float32Array(4*221);
 for(let j=0;j<house.rigs.length;j++){
  let [id,k,x,z,t,room]=house.rigs[j],p=state[id]||0;
  if(k===5||k===6){
   // Local motion of a sliding lock bolt precedes the swing. On closing it extends only after docking.
   let u=Math.min(1,p/.22),v=Math.max(0,(p-.22)/.78);
   let turn=t*v*v*(3-2*v),c=Math.cos(turn),s=Math.sin(turn);
   let r=k===6?-.055*u*u*(3-2*u):0,dx=(house.rigs[j][6]||0)*r,dz=(house.rigs[j][7]||0)*r;
   m.set([c,s,x-c*(x-dx)+s*(z-dz),z-s*(x-dx)-c*(z-dz)],4*j);continue
  }
  p=p*p*(3-2*p);
  if(k===3)m.set([-4,p,0,0],4*j);
  else if(k===4){
    // Only dispatch when the shutter has cleared the lidar. Reverse this for docking.
    let q=Math.max(0,Math.min(1,(p-.32)/.68));q=q*q*(3-2*q);
    m.set([1,0,x*q,z*q],4*j)
  }
  else if(k===2)m.set([-3,p,0,0],4*j);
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
 if(y===0&&extent(3)>.03&&inside(x,z,2.66-r,9.801-r,3.045+r,10.39+r))return false;
 if(y===0&&extent(4)>.03&&inside(x,z,2.745-r,9.51-r,3.045+r,9.80+r))return false;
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

// Shared centreline for the animated climb, manual walking, reverse travel
// and the timeline. Distances follow the rise and run, then a tangent arc.
const climb14={rise:3.51,run:2.18,approach:.234,x:-7.13,z:9.135,entry:-6.169,deck:6.303,r:.33};
climb14.flight=Math.hypot(climb14.rise,climb14.run);
climb14.bend=climb14.approach+climb14.flight+.088;
climb14.length=climb14.bend+climb14.r*Math.PI/2+.631;
function onClimb14(c,d,face=false){
 const a=climb14;
 d=Math.min(a.length,Math.max(0,d));
 const f=Math.max(0,Math.min(1,(d-a.approach)/a.flight));
 const t=Math.max(0,Math.min(Math.PI/2,(d-a.bend)/a.r));
 const straight=Math.max(0,d-a.bend-a.r*Math.PI/2);
 const p=d/a.length;
 c.z=a.z-Math.min(d,a.approach)-a.run*f-Math.min(.088,Math.max(0,d-a.approach-a.flight))-a.r*Math.sin(t);
 c.x=a.x+a.r*(1-Math.cos(t))+straight;
 c.floor=f<.5?0:3.15;
 if(face&&Number.isFinite(c.yaw))c.yaw+=t-(c.ladder?.turn??(d>a.bend?Math.PI/2:0));
 c.ladder=p>0&&p<1?{p,y:-.36+a.rise*f,turn:t}:null;
 if(!c.ladder){c.x=p?a.entry:a.x;c.z=p?a.deck:a.z}
 return t
}
function advance(c,x,z){
 if(c.fixed)return;
 const a14=climb14;
 if(c.ladder){
   const t=c.ladder.turn;
   onClimb14(c,c.ladder.p*a14.length+(x-c.x)*Math.sin(t)-(z-c.z)*Math.cos(t),true);return
 }
 if(!c.stair&&c.floor===0&&Math.abs(x-a14.x)<.251&&z<a14.z&&c.z>=a14.z){
   onClimb14(c,a14.z-z,true);return
 }
 if(!c.stair&&c.floor===3.15&&Math.abs(z-a14.deck)<.241&&x<a14.entry&&c.x>=a14.entry){
   onClimb14(c,a14.length+x-a14.entry,true);return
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
