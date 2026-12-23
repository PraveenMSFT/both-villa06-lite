'use strict';
// Reuse a small transient stream. Every sprite is drawn in world coordinates
// against the villa depth buffer and before the sliding glass. No image downloads.
function water17(target,fx,R,U){
 const {rig:q,phase:p,t,id,duration}=fx;
 if(t<0||t>=duration)return 0;
 const {sin,cos,sqrt,min,max,floor,PI}=Math,fract=x=>x-floor(x),rand=i=>fract(sin(i*17.317+9.434)*18428.31);
 const gain=min(1,t*3,(duration-t)*2.6),d=q.dir,base=q.f+.022;
 const [left,back,right,front]=q.bounds;
 const on=k=>id==='all'||id===k;
 let n=0;
 function quad(x,y,z,w,h,a,kind=0,seed=0,tip=null){
  if(n+54>target.length)throw Error('Flow buffer exhausted');
  const put=(u,v)=>{
   const i=u*w,j=v*h,top=tip&&v>0;
   target[n++]=max(left,min(right,(top?tip[0]:x)+i*R[0]+j*U[0]));
   target[n++]=max(base-.012,(top?tip[1]:y)+j*U[1]);
   target[n++]=max(back,min(front,(top?tip[2]:z)+i*R[2]+j*U[2]));
   target[n++]=a*gain;target[n++]=kind;target[n++]=seed;
   target[n++]=-1;target[n++]=u;target[n++]=v
  };
  put(-1,-1);put(1,-1);put(1,1);put(-1,-1);put(1,1);put(-1,1)
 }
 function dropLine(at,count,speed,spread,radius,wide,opacity,seed=0){
  const [x,y,z]=at,height=y-base;
  for(let i=0;i<count;i++){
   const u=fract(t*speed+rand(i+seed)),f=u*(.32+.68*u),r=sqrt(rand(i+seed+1151)),a=i*2.39996;
   const b=radius*r+u*spread*r;
   const x0=x+b*cos(a),z0=z+b*sin(a)+d*f*wide;
   quad(x0,y-f*height,z0,.0038+rand(i)*.002,(.007+speed*.022)*(.6+u),opacity*(.43+.57*rand(i+9)),0,i)
  }
 }
 function plume(at,steam=false){
  const [x,y,z]=at;
  let count=steam?102:62;
  for(let i=0;i<count;i++){
   const u=fract(t*(steam?.275:.73)+rand(i)),k=rand(i+12),b=sin(i*5.73+t+u);
   const r=steam?.048+.269*u:.089+.177*u;
   const xx=x+(steam?.02+.173*u:.045+.258*u)*b;
   const yy=y+(steam?1:-1)*(steam?1.76:1.54)*u+.037*sin(i*2+t);
   let zz=z+(steam?1:d)*u*(.16+.59*k)+b*.045;
   quad(xx,yy,zz,r,r*1.12,(steam?.184:.108)*(1-u*u),1,i*.131+t*.236)
  }
 }
 // Continuously fed arcs, droplets and impact glints share one curve.
 function jet(at,width,throwZ,side,power,alpha=.6){
  const [x,y,z]=at;
  let prior=at;
  for(let i=1;i<=22;i++){
   const u=i/22;
   const a=[x+side*u,y-(y-base)*u*(.136+.864*u),z+throwZ*d*u];
   const w=width*(1-.40*u+.065*sin(u*21-t*19));
   quad(...prior,w,0,alpha*(.80+.15*sin(2*i-t*16)),2,t+i,a);prior=a
  }
  for(let i=0;i<power;i++){
   const u=fract(t*1.77+rand(i)),r=width*(2*rand(i+29)-1)*(1+u*3);
   quad(x+side*u+r,y-(y-base)*u*(.136+.864*u),z+throwZ*d*u+r,.0027,.009,.67,0,i)
  }
  for(let i=0;i<power/2;i++){
   const u=fract(3*t+rand(i+16));
   quad(prior[0]+.079*u*sin(i),base+.008+.104*u*(1-u),prior[2]+.079*u*cos(i),.003,.005,.69*(1-u),0,i)
  }
 }
 if(id==='steam')plume(q.steam,true);
 if(on('rain')){
  if(p<1/3)dropLine(q.rain,374,1.35,.077,.147,0,.68);
  else if(p<2/3)dropLine(q.rain,164,.94,.152,.14,0,.88);
  else{plume(q.rain);dropLine(q.rain,221,.666,.258,.14,0,.30)}
 }
 if(on('shoulder')){
  if(p<.5)dropLine(q.shoulder,138,1.52,.082,.081,.24,.87,531);
  else{
   for(let j=-6;j<=6;j++)jet([q.shoulder[0]+j*.015,q.shoulder[1],q.shoulder[2]],.012,.32+.009*sin(j+t*8),j*.004,6,.43)
  }
 }
 for(let i=0;i<4;i++)if(on('j'+i)){
  let a=i<2?sin(t*4.05+PI*i):0;
  jet(q.jets[i],.009,.86+.108*a,.114*a,47,.80)
 }
 if(on('hand')){
  if(p<1/3){plume(q.hand);dropLine(q.hand,130,1.23,.108,.033,.41,.51,164)}
  else if(p<2/3)jet(q.hand,.013,.72,-d*.083,54);
  else dropLine(q.hand,202,1.45,.186,.033,.397,.79,19)
 }
 if(on('spout'))jet(q.spout,.018,.121,0,29,.78);
 return n
}

function renderer(canvas){
const mobile=matchMedia("(pointer: coarse)").matches,small=MODEL.lite||mobile;
const gl=canvas.getContext("webgl2",{powerPreference:small?"default":"high-performance",antialias:!small,alpha:false,preserveDrawingBuffer:false,stencil:false});
if(!gl)throw Error('This walkthrough needs WebGL 2. Try Chrome or Edge with graphics acceleration enabled.');
const pg=gl.createProgram();
function compile(type,s){
 const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\n'+s);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(pg,sh);gl.deleteShader(sh)
}
compile(gl.VERTEX_SHADER,`
precision highp float;precision highp int;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 nor;
layout(location=2) in float matType;
layout(location=3) in vec2 uv0;
layout(location=4) in vec3 col;
layout(location=5) in vec3 day;
layout(location=6) in vec3 dusk;
layout(location=7) in float areaId;
out vec3 P,N,lightColor,base;
out vec2 uv;
flat out int m,role,zone;
uniform int theme;
uniform vec3 eye,forward,up,right;
uniform vec2 lens;
uniform float roll18;uniform vec4 seats20[6];uniform vec4 hangers19[16];
uniform vec4 transforms[221];uniform vec3 mechanics6;uniform vec4 fittings;
uniform float night;
void main(){
 if(matType<0.){
   P=pos;uv=uv0;N=nor;lightColor=base=vec3(1.);zone=-1;role=0;m=0;
   vec3 dp=P-eye;float z=dot(dp,forward);
   gl_Position=vec4(dot(dp,right)*lens.x,dot(dp,up)*lens.y,1.00165*z-.078,z);
   return;
 }
 P=pos*.001; N=nor;uv=uv0/900.;int code=int(matType+.5);m=code%16;role=code/16;zone=int(areaId+.5);base=col;
 float flood=0.;
 if(zone>=35){
  vec4 t=transforms[zone-35];
  if(t.x< -3.5){
   // Each slat travels in the guide, then curls onto the drum behind the valance.
   P.y+=.697*t.y;
   if(P.y>.701){
     float u=(P.y-.701)/.058;
     float rr=4.635-P.x-.00235*u;
     P.xy=vec2(4.635-cos(u)*rr,.701+sin(u)*rr);
     N.xy=mat2(cos(u),-sin(u),sin(u),cos(u))*N.xy;
   }
  }else if(t.x< -2.){
   flood=t.y;
   if(base.r>.976&&base.g>.85) {base=mix(vec3(.329,.315,.287),vec3(1.,.927,.706),flood);if(flood>.4)m=9;}
  }else{
   mat2 r=mat2(t.x,t.y,-t.y,t.x);
   P.xz=r*P.xz+t.zw;N.xz=r*N.xz;
  }
  zone=0;
 }else if(zone>=6&&zone<=9){
   int b=4*(zone-6);
   if(role<4){
    vec4 tr=hangers19[b+role];
    mat2 m19=mat2(tr.x,tr.y,-tr.y,tr.x);
    P.xz=m19*P.xz+tr.zw;N.xz=m19*N.xz;
   }else if(role>=4&&role<=9){
    P.xz+=hangers19[b+2].zw+float(role-4)*hangers19[b+3].zw;
   }
   zone=25;role=15;
 }else if(zone>=10&&zone<=15){
   vec4 a20=seats20[zone-10];
   mat2 hinge=mat2(a20.x,a20.y,-a20.y,a20.x);
   P.xy=hinge*P.xy+a20.zw;N.xy=hinge*N.xy;zone=0;
 }else if(zone==26){
   float a=mechanics6.x*1.45;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
   P.xz=vec2(-1.894,8.152)+r*(P.xz-vec2(-1.894,8.152));N.xz=r*N.xz;zone=0;
 }else if(zone==27){
   P.z-=(1.-mechanics6.y)*.966;zone=25;
 }else if(zone==28){
   P.x+=(1.-mechanics6.y)*.874;zone=25;
  }else if(zone==29){
   if(role==13){
     vec2 hub=vec2(3.288+(P.x>3.288?.106:-.106),-.479198);
     float a=-roll18/.027;
     mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
     P.xy=hub+r*(P.xy-hub);N.xy=r*N.xy;
   }
   P.x+=roll18;zone=25;
 }else if(zone==30){
   P.y=mix(P.y,-3.935,mechanics6.z);zone=0;
 }else if(zone==31){
   if(P.x>3.05)flood=fittings.x*.72;P.x-=.328*fittings.x;zone=0;
 }else if(zone==32){
   float a=1.43*fittings.y;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec2 h=vec2(3.018,9.538);P.xz=h+r*(P.xz-h);N.xz=r*N.xz;zone=0;
 }else if(zone==33){
   float a=1.195*fittings.z;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
   vec2 h=vec2(-4.929,.451);P.xy=h+r*(P.xy-h);N.xy=r*N.xy;zone=0;
 }else if(zone==34){
   P.x-=.602*fittings.w;zone=25;
 }
 bool skip=(role==4&&(theme==1||theme==2))||((role==3||role==5||role==6)&&theme!=0)||(role>=7&&role<=9&&theme!=role-6);
 if(zone>=20&&zone<=24)skip=theme!=zone-20;if(zone==25)skip=false;if(skip){gl_Position=vec4(0.,0.,3.,1.);return;}
 lightColor=mix(day,dusk,night)*.01+vec3(.92,.695,.437)*flood;
 if(areaId>=11.5&&areaId<13.5){
   // The folded foot pad carries floor shadow. Re-light its exposed faces as it rises.
   float lift=seats20[int(areaId+.5)-10].y;
   vec3 fill=mix(vec3(.91,.852,.78),vec3(.55,.437,.33),night);
   lightColor=mix(lightColor,fill*(.92+.32*N.y+.064*N.x-.05*N.z),.75*lift);
 }
 if(areaId>=5.5&&areaId<9.5){
   // Exterior fill on the moving faces, including the inside of the end plates.
   float sky19=dot(N,vec3(.41,.81,-.38));
   vec3 fill=mix(vec3(.963,.967,.95),vec3(.49,.416,.308),night);
   lightColor=mix(clamp(lightColor,vec3(.15),vec3(1.47)),fill*(.948+.244*sky19),.81);
 }
 vec3 dp=P-eye;
 if(zone==19){
  // Horizon mesh is authored in compressed metres and projected at landscape distance.
  const vec3 centre=vec3(-4.2,4.69,-2.92);
  vec3 spanH=P-centre;
  spanH.x*=1.46;
  dp=centre-eye+spanH*47.;
 }
 float z=dot(dp,forward);
 gl_Position=vec4(dot(dp,right)*lens.x,dot(dp,up)*lens.y,zone==19?.999994*z-.078:1.00165*z-.078,z);
}`);
compile(gl.FRAGMENT_SHADER,`
precision highp float;precision highp int;
in vec3 P,N,lightColor,base;
in vec2 uv;
flat in int m,role,zone;
uniform int theme;
uniform float night;
uniform vec3 eye;
uniform vec2 size;
uniform sampler2D grain;
out vec4 fragColor;
float noise(vec2 k){return texture(grain,k/512.).x-.5;}
float fb(vec2 p){return .5*noise(p)+.26*noise(p*2.17)+.14*noise(p*4.21)+.1*noise(p*11.69);}
float edge(vec2 f,float th){
 vec2 w=fwidth(f)+.0001;
 vec2 t=1.-smoothstep(vec2(th)-w*.65,vec2(th)+w*.65,abs(fract(f+.5)-.5));
 return max(t.x,t.y)*clamp(1.-max(w.x,w.y)*1.62,0.,1.);
}
float hash(vec2 p){return fract(sin(dot(p,vec2(35.413,89.147)))*43546.6);}
// A material profile is shared across the same scene and camera.
vec3 tilework(vec2 world, vec3 accent){
 vec2 f=fract(world)-.5;
 vec2 p=abs(f);float r=length(p);
 vec3 ochre=vec3(.836,.533,.197),ivory=vec3(.96,.856,.661),ink=vec3(.116,.323,.31);
 float w=max(.004,fwidth(world.x)+fwidth(world.y))*.62;
 float petals=length(vec2(max(p.x,p.y)-.244,min(p.x,p.y)*1.69));
 vec3 col=mix(ivory,accent,1.-smoothstep(.185-w,.185+w,petals));
 col=mix(col,ink,1.-smoothstep(.03-w,.03+w,abs(p.x+p.y-.41)));
 col=mix(col,ochre,1.-smoothstep(.138-w,.138+w,r));
 col=mix(col,ink,1.-smoothstep(.069-w,.069+w,r));
 col=mix(col,accent,1.-smoothstep(.225-w,.225+w,length(p-.5)));
 col=mix(col,ochre,1.-smoothstep(.131-w,.131+w,length(p-.5)));
 return mix(col,ink,.26*edge(world,.006));
}
vec3 accent(int room){
 if(room==1)return vec3(.772,.345,.195);
 if(room==2)return vec3(.416,.49,.188);
 if(room==3)return vec3(.502,.103,.206);
 if(room==4)return vec3(.232,.457,.526);
 return vec3(.068,.555,.546);
}
vec3 masonry(vec2 q){
 vec2 t=q*vec2(2.075,4.705);
 t.x+=.5*mod(floor(t.y),2.);
 vec3 a=mix(vec3(.481,.397,.32),vec3(.747,.663,.51),hash(floor(t)));
 a+=.175*fb(q*6.6)+.095*noise(q*116.);
 return mix(a,vec3(.353,.313,.26),edge(t,.015));
}
void dress(inout vec3 c,inout float k,inout float sp,vec2 q,vec3 n){
 vec3 ac=accent(zone);
 bool med=theme==1,modern=theme==2,farm=theme==3;
 bool wall=m==1&&base.r>.845&&abs(n.y)<.1;
 bool beam=role==4;
 bool field=role==1&&n.y>.8;
 bool runner=role==2;
 vec3 chalk=vec3(.937,.927,.851);
 vec3 pop=zone==1?vec3(.83,.433,.294):zone==2?vec3(.608,.65,.303):zone==3?vec3(.573,.131,.231):vec3(.106,.576,.547);
 if(role==13&&n.y>.5){
   vec2 dz=P.xz-vec2(-7.21,4.637),dk=P.xz-vec2(-5.54,4.435);
   float v=min(length(dz),length(dk)+.426);
   float r=mix(v,P.z+.052*sin(P.x*4.),smoothstep(1.05,1.81,v));
   k=1.+.071*sin(99.*r)*clamp(1.-fwidth(r)*9.,0.,1.)+.29*noise(q*248.)+.072*noise(q*63.);
   c=vec3(.819,.792,.683);
   return;
 }
 if(role==12)return;
 if(m==4){
   if(distance(base,vec3(.204,.396,.404))<.025)c=zone==0?vec3(.016,.52,.55):ac;
   if(zone==1&&distance(base,vec3(.73,.502,.306))<.036)c=vec3(.786,.342,.191);
   if(zone==2&&(distance(base,vec3(.405,.467,.352))<.03||distance(base,vec3(.207,.386,.393))<.06))c=pop;
   if(zone==3&&base.r>base.g*1.6&&base.b>base.g*.81)c=pop;
   if(zone==0&&distance(base,vec3(.851,.671,.412))<.03)c=vec3(.96,.595,.129);
   if(zone==0&&distance(base,vec3(.51,.388,.29))<.03)c=vec3(.135,.539,.502);
   if(zone==0&&distance(base,vec3(.624,.396,.274))<.045)c=theme==0?base:(farm?vec3(.589,.337,.224):vec3(.871,.535,.168));
 }
 if(theme==0)return;
 if(field||runner){
   k=1.;
   if(med){
    bool patterned=runner||(zone==5||base.r>.66&&base.g<.34&&zone==0);
    bool yellow=!runner&&(zone==1||zone==4||base.r>.55);
    vec2 tile=q*(yellow?vec2(1.613,1.613):vec2(1.145,1.609));
    vec3 kota=vec3(.386,.467,.455),sand=vec3(.853,.667,.369);
    c=yellow?sand:kota;
    if(patterned){
      tile=(q+vec2(1.06,.914))/.404;
      c=tilework(tile,ac);
      if(runner&&abs(P.x+1.06)>.696)c=abs(P.x+1.06)>.75?vec3(.253,.416,.369):sand;
    }
    k+=.123*fb(q*6.4)+.108*noise(q*200.)+.084*(hash(floor(tile))-.5);
    k-=.193*edge(tile,.0035);sp=.112;
   }else if(modern){
    c=runner?vec3(.649,.752,.737):vec3(.784,.775,.743);
    if(zone==1)c=vec3(.825,.745,.654);
    k+=.058*fb(q*4.)+.053*noise(q*183.)-.125*edge(q*.78,.0014);
    sp=.094;
   }else{
    vec2 t=q*vec2(1.558,2.422);t.x+=.51*mod(floor(t.y),2.);
    c=runner?vec3(.68,.389,.247):mix(vec3(.429,.416,.369),vec3(.561,.506,.416),hash(floor(t)));
    k+=.31*fb(q*12.)+.144*noise(q*144.)-.369*edge(t,.008);
    sp=.039;
   }
   return;
 }
 if(m==2||m==5){
  float val=base.r;
  bool dark=(val<.39),isPaint=base.g>base.r*1.02;
  if(med){
   c=dark?vec3(.165,.37,.376):val>.58?vec3(.888,.801,.628):vec3(.447,.671,.629);
   if(isPaint)c=mix(ac,chalk,.213);
   if(m==5)c=vec3(.883,.796,.611);
   if(zone>0&&zone<4)c=dark?mix(ac,vec3(.188,.14,.118),.61):mix(ac,chalk,.52);
   if(role==14)c=vec3(.856,.676,.415);
   k=.994+.089*fb(q*5.5)+.056*noise(q*229.);sp=.046;
  }else if(modern){
   c=dark?vec3(.161,.2,.214):vec3(.785,.823,.811);
   if(val>.559)c=vec3(.914,.909,.874);
   if(m==5||isPaint)c=mix(ac,chalk,m==5?.633:.344);
   if(role==14)c=vec3(.937,.924,.876);
   if(zone==5&&val>.4&&val<.6)c=vec3(.261,.314,.319);
   k=1.+.032*noise(q*348.);sp=.108;
  }else{
   if(beam||role==14){c=mix(base,vec3(.462,.351,.259),.47);k*=.94;sp=.03;}
   else{
    c=dark?vec3(.232,.265,.244):vec3(.742,.727,.625);
    if(val>.572)c=vec3(.612,.637,.531);
    if(isPaint)c=mix(ac,vec3(.236,.276,.231),.614);
    if(m==5)c=vec3(.687,.563,.387);
    k=1.+.176*fb(q*8.)+.093*noise(q*192.);sp=.023;
   }
  }
 }else if(m==1&&base.r>.845){
  c=med?vec3(.947,.94,.862):modern?vec3(.943,.958,.948):vec3(.886,.817,.696);
  if(wall){
   bool feature=!(zone==2&&theme==0)&&distance(base,vec3(227.,213.,186.)/255.)<.0018;
   if(feature)c=mix(c,ac,med?.434:modern?.24:.253);
   if(farm&&zone==0&&feature&&n.z<-.64){
    c=masonry(q);k=1.;
   }else if(med){k=1.+.105*fb(q*3.)+.106*fb(q*14.)+.05*noise(q*239.);}
   else if(modern)k=1.+.03*noise(q*129.);
   else k+=.117*fb(q*4.3);
  }
 }else if(m==12){
  if(modern){c=vec3(.62,.69,.684);k=.981+.046*noise(q*221.);}
  else if(med){c=vec3(.899,.831,.675);k=1.+.106*fb(q*15.);}
  else{c=masonry(q);k=1.;}
 }else if(m==7){
  if(zone==1)c=mix(c,vec3(.827,.405,.252),.631);
  if(zone==2)c=mix(c,ac,.807);
  if(zone==3)c=mix(c,ac,.58);
  if(modern){k=1.-.16*edge(q*vec2(2.8,1.4),.0029);c=mix(c,chalk,.258);}
 }else if(m==4){
  if(base.r>.655&&base.g>.56&&base.b<.61&&base.r>base.b+.16){
    c=med?mix(pop,chalk,.551):modern?vec3(.634,.684,.687):vec3(.789,.678,.521);
    if(farm)k+=.068*sin(108.*uv.x);
  }
  if(zone==0&&distance(base,vec3(.724,.608,.447))<.037){
   if(farm){vec2 t=floor(q*9.);k*=.812+.173*mod(t.x+t.y,2.);}
   if(med)c=vec3(.884,.809,.596);
  }
 }else if(m==8&&modern&&base.r>base.b+.093)c=vec3(.315,.334,.343);
 if(m==3&&modern){c=vec3(.788,.798,.772);k=1.+.057*noise(q*93.);sp=.098;}
}

vec3 art(vec2 u,int v){
 if(v==13){
 vec2 r=u*vec2(5.,6.);float h=hash(floor(r)+step(fract(r.x),fract(r.y))*.455);
 return h<.18?vec3(.85,.67,.26):h<.4?vec3(.18,.38,.39):h<.62?vec3(.71,.41,.17):h<.8?vec3(.39,.48,.39):vec3(.95,.8,.49);}
 if(v==14){
 vec2 p=(u-.5)*vec2(1.,1.5);float h=fb(p*8.)+fb(p*31.);
 return mix(vec3(.32,.09,.13),vec3(.96,.66,.55),smoothstep(-.14,.29,h+.16*sin(p.x*19.+p.y*8.)));}
 vec3 b=vec3(.89,.77,.56);
 if(length(u-vec2(.68,.63))<.138)b=vec3(.89,.42,.21);
 for(int i=0;i<5;i++){float t=float(i);
 if(u.y<.6-t*.097+.084*sin(u.x*6.+t*1.31)+.043*fb(u*8.))b=mix(vec3(.54,.63,.48),vec3(.077,.21,.199),t*.242);}
 return b;
}

// The outer finish, veneer doors, chrome hardware and shower alloys are independent of the interiors.
vec3 swatch(vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){
 return theme==0?a:theme==4?b:theme==1?c:theme==2?d:e;
}
float stripe(float d,float width){float w=max(.001,fwidth(d));return 1.-smoothstep(width-w,width+w,abs(d));}
vec3 painting(vec2 u,int v,vec3 ac){
 vec3 ink=vec3(.08,.16,.18),paper=vec3(.952,.888,.753);
 vec2 p=u-.5;
 if(theme==2){
 vec3 c=mix(paper,vec3(.688,.642,.584),step(.0,p.x));
 if(length(p+vec2(.085,.085))<.31)c=vec3(.37,.42,.391);
 if(length(p-vec2(.078,.12))<.198)c=vec3(.788,.733,.645);
 return mix(c,vec3(.129),stripe(length((p+vec2(.08,.05))*vec2(1.,.72))-.309,.008));
 }
 if(theme==3){
 vec2 w=vec2(u.x*1.6,u.y);vec3 c=vec3(.114,.202,.306);
 if(max(abs(p.x),abs(p.y))>.426)return tilework(u*10.,vec3(.69,.232,.111));
 vec2 t=fract(w*3.)-.5;
 float a=atan(t.y,t.x),r=length(t);c=mix(c,vec3(.86,.414,.122),step(r,.24+.12*cos(8.*a)));
 if(r<.115)c=vec3(.986,.791,.35);
 c=mix(c,paper,stripe(r-.213-.134*cos(8.*a),.014));
 return c;
 }
 if(theme==4){
 vec3 c=vec3(.91,.833,.63);
 if(length(p-vec2(.19,.26))<.122)c=vec3(.91,.365,.148);
 for(int i=0;i<5;i++){
 float h=float(i);vec2 k=u-vec2(.14+h*.18,.1+.14*mod(h,3.));k.x+=.23*sin(h*4.06)*k.y;
 float l=clamp(k.y*1.43,0.,1.);
 float f=sin(3.142*l)*(.16+.06*sin(h+1.));
 if(l>0.&&l<1.&&abs(k.x)<f&&fract(32.*l-abs(k.x)*10.)>.108)c=mix(vec3(.341,.49,.172),vec3(.034,.215,.176),h*.241+step(k.x,0.)*.33);
 if(abs(k.x)<.004&&k.y<.65)c=vec3(.53,.488,.159);
 }return c;
 }
 if(theme==1){
 vec3 c=mix(vec3(.39,.712,.8),paper,step(.68,u.y));
 if(length(p-vec2(.199,.304))<.123)c=vec3(.961,.544,.08);
 if(u.y<.449+.105*cos(4.*u.x))c=vec3(.134,.311,.537);
 for(int i=0;i<6;i++){
 float h=float(i),top=.26+.117*sin(h*8.)+.23*u.x;
 vec2 t=u-vec2(.098+h*.163,top);
 if(abs(t.x)<.109&&t.y<.035&&t.y>-.34)c=mod(h,2.)<1.?paper:vec3(.78,.369,.23);
 if(abs(t.x)<.031&&t.y<-.019&&t.y>-.115)c=ink;
 }
 return c;
 }
 vec3 c=art(u,v);
 if(abs(length(p)-.367)<.017)c=vec3(.982,.632,.207);
 return mix(c,ac,.18);
}
void finish(inout vec3 col,inout float k,inout float sp,vec2 q,vec3 n){
 bool tropical=theme==4,modern=theme==2,med=theme==1,craft=theme==3;
 vec3 ac=accent(zone);
 // Pearl grass and hand-cleft garden surfaces use exterior coordinates.
 // Handle role 12 before the general exterior bypass (zone 25).
 if(role==12){
   if(m==1 && base.g>base.r+.032 && base.g>base.b+.065 && n.y>.7){
     vec2 p=P.xz;
     float cover=fb(p*3.3);
     vec2 r=vec2(.82*p.x+.572*p.y,-.572*p.x+.82*p.y);
     float blades=.48*noise(r*vec2(229.,62.))+.31*noise(p*vec2(74.,241.))+.30*noise(r*vec2(66.,285.));
     float clump=noise(r*41.)+.44*noise(p*121.);
     col=mix(vec3(.206,.355,.142),vec3(.476,.606,.232),clamp(.52+cover+.27*clump,0.,1.));
     k=1.+.35*cover+.26*clump+.97*blades;
     // Rounded blades at close range, fading before their pixel footprint aliases.
     vec2 s=r*53.+.45*vec2(noise(r*9.),noise(p*13.));
     float nearMask=1.-smoothstep(.156,.69,length(fwidth(s)));
     vec2 tuft=fract(s)-.5;
     float left=hash(floor(s))-.5;
     tuft.x+=tuft.y*left*2.;
     float blade=1.-smoothstep(.62,1.,length(tuft*vec2(7.3,2.6)));
     k+=nearMask*blade*(.266+.512*left);
   }else if(m==1&&zone==25&&base.r>.31&&base.r<.82&&abs(base.r-base.g)<.127){
     // Coarse speckle with no geometric tile joints.
     k=1.+.175*fb(q*16.)+.19*noise(q*93.)+.28*noise(q*336.);
   }
   return;
 }
 if(role==15||zone>=20||role==13)return;

 // Dedicated satin enamel on all study panels, rails, pulls and the open cubbies.
 if(m==2&&distance(base,vec3(37.,91.,82.)/255.)<.001){
   col=swatch(vec3(.145,.357,.322),vec3(.286,.372,.192),vec3(.208,.432,.553),vec3(.335,.354,.353),vec3(.525,.224,.134));
   k=1.+.034*noise(q*425.);sp=.053;return;
 }
 if(m==8&&(distance(base,vec3(.655,.463,.278))<.015||distance(base,vec3(196.,154.,112.)/255.)<.001||distance(base,vec3(106.,66.,38.)/255.)<.001)){col=base;k=1.19+.283*noise(q*vec2(21.,514.));sp=.29;return;}
 if(m==8&&distance(base,vec3(.737,.765,.773))<.018){col=base;k=1.105+.186*noise(q*vec2(18.,526.));sp=.37;return;}
 if(m==3&&role==0&&P.x>.02&&P.x<4.26&&P.z>0.&&P.z<2.35&&n.y>.8){
 col=swatch(vec3(.28,.31,.31),vec3(.458,.252,.108),vec3(.772,.637,.473),vec3(.527,.546,.541),vec3(.579,.232,.109));
 k=1.+.24*fb(tropical?q*vec2(156.,4.):q*11.);return;}
 
 if(m==11||m==13||m==14){col=painting(uv,m,ac);return;}
 if((role==1&&n.y>.8)||role==2){
 bool walk=role==2, fam=P.y< -1.54&&P.y> -1.74&&P.z>2.32&&P.x<4.83;
 if(tropical&&fam){
 vec2 t=q*vec2(.51,6.14);t.x+=.41*floor(t.y);
 col=vec3(.511,.297,.166);
 k=1.05+.49*fb(q*vec2(2.1,139.))-.35*edge(t,.007)+.23*(hash(floor(t))-.5);
 sp=.095;return;
 }
 if(med||modern)return;
 vec2 tile=q*(craft?1.58:tropical?1.98:1.28);
 vec3 slate=vec3(.284,.312,.314);
 if(theme==0)col=walk?vec3(.764,.495,.216):zone>0&&zone<4?mix(slate,ac,.18):slate;
 if(tropical)col=walk?vec3(.68,.353,.204):vec3(.604,.56,.457);
 if(craft)col=walk?vec3(.247,.318,.326):vec3(.603,.252,.147);
 if(walk&&craft)col=tilework(q/.32,vec3(.134,.249,.362));
 if(tropical&&walk&&abs(P.x+1.04)>.693)col=vec3(.267,.278,.196);
 k=1.+.19*fb(q*7.)+.12*noise(q*162.)+.108*(hash(floor(tile))-.5)-.23*edge(tile,.004);
 sp=craft?.13:.081;return;
 }
 if(m==1&&base.r>.845){
 if(abs(n.y)>.5){col=swatch(vec3(.922,.898,.835),vec3(.924,.869,.753),vec3(.999,.986,.923),vec3(.952,.951,.936),vec3(.91,.819,.659));return;}
 bool feature=!(zone==2&&theme==0)&&distance(base,vec3(227.,213.,186.)/255.)<.0018;
 vec3 field=swatch(vec3(.933,.893,.796),vec3(.896,.816,.671),vec3(.993,.977,.914),vec3(.871,.866,.842),vec3(.817,.641,.451));
 if(tropical)ac=vec3(.263,.389,.211);
 if(med)ac=vec3(.126,.383,.636);
 if(modern)ac=vec3(.548,.565,.54);
 if(craft)ac=vec3(.634,.24,.124);
 col=feature?mix(field,ac,theme==0?.49:modern?.476:.71):field;
 if(tropical&&feature&&zone==0){col=masonry(q)*vec3(1.08,.68,.55);}
 k=1.+(modern?.057:craft?.374:.222)*fb(q*4.)+(craft?.293:.128)*noise(q*213.);
 return;
 }
 if(m==7){
 vec2 t=q*swatch(vec3(10.,4.,0.),vec3(12.,3.6,0.),vec3(7.5),vec3(.909,1.68,0.),vec3(5.)).xy;
 vec3 glz=swatch(ac,vec3(.124,.377,.269),vec3(.071,.342,.568),vec3(.578,.584,.559),vec3(.705,.31,.144));
 if(theme==0&&zone==0)glz=base.g>base.r?vec3(.177,.519,.488):vec3(.672,.687,.607);
 col=glz;
 if(med&&mod(floor(t.y),6.)<1.)col=tilework(t,glz);
 if(craft&&mod(floor(t.y),5.)==0.)col=tilework(t,vec3(.17,.241,.325));
 k=.989+(modern?.07:.209)*(hash(floor(t))-.5)+.121*fb(q*11.);
 col=mix(col,vec3(.84,.81,.735),.53*edge(t,modern?.003:.013));
 sp=modern?.048:.195;return;
 }
 if(m==4){
 bool dark=base.r+base.g+base.b<1.64;
 bool pop=abs(base.r-base.g)>.19||base.g>base.r+.064||abs(base.b-base.g)>.194;
 if(theme==0&&pop&&zone<=3)col=mix(col,ac,.644);
 if(theme==4)col=dark||pop?mix(vec3(.129,.346,.229),vec3(.807,.507,.127),step(.66,base.r)):vec3(.87,.769,.565);
 if(med)col=dark||pop?(base.r>.66?vec3(.929,.5,.152):vec3(.057,.269,.537)):vec3(.992,.931,.792);
 if(modern)col=dark?vec3(.255,.291,.279):pop?vec3(.603,.568,.51):vec3(.835,.823,.785);
 if(craft)col=dark?vec3(.125,.209,.329):pop?vec3(.919,.543,.113):vec3(.818,.658,.493);
 if(craft&&pop)k*=1.-.33*stripe(abs(fract(q.x*9.)-.5)+abs(fract(q.y*9.)-.5)-.39,.059);
 if(med&&pop)k*=1.-.238*stripe(fract(q.x*13.)-.5,.156);
 if(modern)k+=.123*noise(q*347.);
 }
 if(m==2||m==5){
 if(tropical)col=m==5?vec3(.799,.594,.336):mix(base,vec3(.346,.175,.084),.36);
 if(craft){col=m==2?mix(base,vec3(.337,.136,.071),.38):vec3(.823,.554,.256);k+=.198*fb(q*vec2(3.,63.));}
 if(med&&m==2&&base.r<.45)col=vec3(.073,.208,.337);
 if(modern){col=base.r<.402?vec3(.173,.187,.188):vec3(.769,.76,.727);k=1.+.028*noise(q*128.);}
 }
}

vec3 screen(vec2 u){
 float x=u.x,y=u.y;
 vec3 sky=mix(vec3(.98,.65,.34),vec3(.11,.31,.44),smoothstep(.41,.96,y));
 float glow=length((u-vec2(.624,.51))*vec2(1.77,1.));
 sky+=vec3(.31,.22,.12)*exp(-6.*glow);
 if(glow<.065)sky=vec3(1.24,1.14,.87);
 if(y<.344){sky=mix(vec3(.09,.23,.29),vec3(.79,.65,.49),y*2.09);sky+=vec3(.5,.29,.123)*exp(-18.*abs(x-.626))+.119*noise(u*vec2(18.,120.));}
 for(int i=0;i<4;i++){
 float t=float(i),h=.59-.096*t+.067*sin(x*6.+t*1.82)+fb(vec2(x*12.,t*19.))*.19;
 if(y<h&&y>.387-t*.022)sky=mix(vec3(.36,.42,.44),vec3(.04,.15,.16),t*.32);}
 if(y<.07||y>.93)sky*=.17;
 return sky;
}
void main(){
 if(zone<0){
   float dist2=dot(uv,uv),h=1.-smoothstep(.05,1.,dist2);
   vec3 blue=mix(vec3(.45,.78,.89),vec3(.97,.996,1.),h);
   if(N.y>1.5){
    h=1.-smoothstep(.5,1.,abs(uv.x));
    blue=mix(vec3(.36,.70,.85),vec3(1.),.41+.39*cos(uv.x*6.9+.79)+.14*sin(N.z*2.2));
   }else if(N.y>.5){
    h*=.65+fb(uv*17.+vec2(N.z*44.,-N.z*32.));
    blue=vec3(.919,.961,.986);
   }
   fragColor=vec4(blue*(1.-.18*night),clamp(N.x*h,0.,1.));return;
 }

 vec3 n=normalize(N),v=eye-P;float dist=length(v);v/=max(dist,.0001);
  // West-facing ridges lie beyond the back road. Keep landscape finishes independent of the rooms.
 if(zone==19){
  vec2 t=vec2(P.x,P.y);
  if(m==0){
   vec2 d=vec2(P.x+8.6,P.y-9.48);
   float band=1.-smoothstep(2.,16.,P.y);
   float clouds=smoothstep(.032,.30,fb(t*vec2(.322,1.7))+fb(t*vec2(.9,3.75))*.42);
   vec3 a=mix(vec3(.777,.854,.92),vec3(1.,.902,.763),band*.93);
   a+=.16*clouds*(1.-smoothstep(8.,17.,P.y))*smoothstep(3.,6.,P.y);
   a+=vec3(.209,.168,.077)*exp(-.136*dot(d,d));
   a+=vec3(.35,.27,.2)*(1.-smoothstep(.497,.552,length(d)));
   float star=step(.493,noise(floor(t*11.58)))*(1.-smoothstep(.018,.104,length(fract(t*11.58)-.5)));
   vec3 b=mix(vec3(.037,.064,.13),vec3(.24,.241,.29),band*.97)+.038*clouds+.78*star;
   b+=vec3(.669,.718,.773)*(1.-smoothstep(.391,.423,length(d)))+.096*exp(-.62*dot(d,d));
   float k=1.-smoothstep(14.,24.,abs(P.x+3.));
   fragColor=vec4(mix(mix(vec3(.777,.854,.92),vec3(.037,.064,.13),night),mix(a,b,night),k*(1.-smoothstep(14.,22.,P.y))),1.);
  }else{
   float dep=clamp((-P.z-16.)/14.,0.,1.);
   float canopy=fb(t*vec2(18.,32.))+.38*fb(t*vec2(115.,133.));
   float face=.58*N.x+.31*N.y+.45*fb(t*vec2(.96,.62));
   float wash=clamp(.27+.65*dep-.08*face+.032*canopy,0.,1.);
   vec3 a=mix(vec3(.09,.245,.178),vec3(.625,.718,.735),wash);
   a+=vec3(.078,.099,.047)*(canopy+.76*face)*(1.31-dep);
   a=mix(a,vec3(.721,.79,.779),(.25+.15*fb(t*vec2(.4,4.11)))*smoothstep(.67,2.36,uv.y*6.));
   a+=vec3(.125,.089,.058)*exp(-.021*pow(abs(P.x+9.),2.))*dep;
   a+=vec3(.037,.064,.076)*smoothstep(0.,1.,dep);
   vec3 b=mix(vec3(.033,.08,.106),vec3(.176,.205,.249),.83*wash);
   float haze9=smoothstep(15.,24.,abs(P.x+3.5));
   fragColor=vec4(mix(mix(a,b,night),mix(vec3(.777,.854,.92),vec3(.037,.064,.13),night),haze9),1.);
  }
  return;
 }

 float facing=abs(dot(n,v));
 vec2 q=abs(n.y)>.67?P.xz:(abs(n.x)>.68?P.zy:P.xy);
 vec3 albedo=base;float k=1.,spec=0.,alpha=1.;
 if(m==1){
 k+=.148*fb(uv*3.)+.128*fb(uv*19.)+.12*noise(uv*446.);
 }else if(m==2){
 vec2 t=uv;
 t.y+=.017*sin(3.41*t.x+t.y*10.)+.023*fb(t*vec2(2.7,5.));
 float gr=fb(t*vec2(4.,121.));
 k+=.401*gr+.109*noise(t*vec2(26.,504.))+.17*fb(t*vec2(2.4,13.));
 k+=.057*sin(t.y*127.+7.*gr)*clamp(1.-120.*fwidth(t.y),0.,1.);
 spec=.055;
 }else if(m==3){
 vec2 t=(q+vec2(.423,.237))*(base.r>.61?2.82:1.324);
 k+=.218*fb(t*4.7)+.11*fb(t*24.)+.125*noise(t*204.)+.077*(hash(floor(t))-.5);
 k-=.23*edge(t,.0023);spec=.083;
 }else if(m==4){
 if(zone==25&&distance(base,vec3(201.,149.,97.)/255.)<.002){
    // Fine pebbled finish, with a broad highlight on the curved edge.
    float micro=fb(q*128.);
    k+=.105*micro+.086*noise(q*447.)+.074*fb(q*14.);
    spec=.121+.038*micro;
  }else k+=.127*noise(uv*482.)+.093*fb(uv*21.)+.048*noise(uv*vec2(18.,197.));
 }else if(m==5){
 vec2 b=q*vec2(92.,103.);vec2 a=abs(fract(b)-.5);
 float st=smoothstep(.285,.402,max(a.x,a.y));k+=mix(.119-st*.416,-.027,smoothstep(.12,.57,fwidth(b.x)));
 k+=.13*noise(uv*187.);
 float fibres=sin(3.141593*(b.x+b.y))*sin(3.141593*(b.x-b.y));
 k+=.16*fibres*(1.-smoothstep(.06,.44,fwidth(b.x)));
 }else if(m==6){
 k+=.22*fb(uv*6.)+.19*n.y+.08*sin(uv.x*35.+abs(uv.y-.5)*9.)*(1.-smoothstep(1.5,3.,dist));
 float line=1.-smoothstep(.009,.039,abs(uv.y-.5));k+=line*.16*(1.-smoothstep(1.5,3.,dist));
 }else if(m==7){
 vec2 t=q*vec2(9.,4.5);
 k+=.202*(hash(floor(t))-.5)+.103*noise(q*171.);
 albedo=mix(albedo,vec3(.71,.67,.58),edge(t,.012)*.69);spec=.141;
 }else if(m==8){
 vec3 r=reflect(-v,n);
 k+=.16*sin(r.y*4.)+.105*fb(q*vec2(71.,7.));
 spec=.298;
 }else if(m==10){
 alpha=.085+.195*pow(1.-facing,2.);spec=.268;
  }else if(m==12&&zone==25&&base.r>.586&&base.r<.617&&base.g<.317){
 // Builder's exposed fired clay, 225 x 75 mm running bond. Fixed across styles.
 vec2 st=q/vec2(.225,.075);
 vec2 aa=max(vec2(.0002),.52*fwidth(st));
 st.x+=.5*mod(floor(st.y),2.);
 float ix=hash(floor(st)+vec2(.41,3.91));
 vec2 gap=abs(fract(st+.5)-.5);
 vec2 mortar=vec2(.017,.05);
 vec2 joint=1.-smoothstep(mortar-aa,mortar+aa,gap+.007*fb(97.*q));
 vec2 avg=mix(joint,2.*mortar,smoothstep(.075,.48,aa));
 float line=max(avg.x,avg.y);
 vec3 clay=mix(vec3(.54,.216,.119),vec3(.758,.383,.225),.12+.75*ix+.115*fb(q*8.));
 float fleck=.135*noise(q*221.)+.131*fb(q*vec2(44.,123.))+.046*noise(q*494.);
 albedo=mix(clay*(1.+fleck),vec3(.707,.602,.481)*(1.+.11*noise(q*153.)),line*.88);
 vec2 bevel=1.-smoothstep(mortar+aa,mortar+aa+vec2(.008,.028),gap);
 k-=.145*max(0.,max(bevel.x,bevel.y)-line)*(1.-smoothstep(.08,.32,aa.y));
 spec=.026;
 }else if(m==12){
 vec2 t=q*vec2(2.51,5.86);t.x+=.5*mod(floor(t.y),2.);
 k+=.37*fb(q*10.)+.24*noise(q*110.)+.18*(hash(floor(t))-.5);
 k-=.34*edge(t,.011);
 }else if(m>=11&&m<15){albedo=art(uv,m);k+=.164*noise(uv*227.);
 }else if(m==15){albedo=screen(uv);}
 bool veneer12=m==2&&(distance(base,vec3(36.,29.,24.)/255.)<.0018||distance(base,vec3(22.,19.,15.)/255.)<.0018);
 if(!veneer12){if(role!=15&&zone<20)dress(albedo,k,spec,q,n);finish(albedo,k,spec,q,n);}
 vec3 light=lightColor;
 if(zone<20&&role!=12&&(theme==1||theme==2))light*=mix(vec3(.92,.949,.962),vec3(.967,1.013,1.044),night);
 if(m==6)light*=vec3(.71,.779,.682);
 if(m==6&&zone!=25&&P.y<2.6&&P.x>4.8)light*=.86;
 if((zone==25||role==12)&&m!=9)light=light/(1.+.23*max(light-.723,vec3(0.)));
 if(m==6)k+=.29*fb(q*21.)+.19*noise(q*163.);
 if(m==1&&zone==25&&base.r<.57){k+=.214*fb(q*13.)+.158*noise(q*167.);}
 vec3 color=albedo*k*light;
 if(spec>0.){
 float re=pow(1.-facing,3.);
 vec3 ref=reflect(-v,n);
 float hl=pow(max(0.,dot(ref,normalize(vec3(-.5,.75,-.41)))),12.);
 float sh=pow(max(0.,ref.y),6.);
 color+=spec*(.18+re*1.31+hl+.46*sh)*min(light,vec3(1.2));
 }
 float haze=smoothstep(7.,25.,dist);
 vec3 mist=mix(vec3(.88,.914,.826),vec3(.067,.111,.173),night);
 color=mix(color,mist,haze*(m==6?.45:.33));
 color=1.-exp(-1.13*max(color,vec3(.0)));
 color=pow(color,vec3(1.098))*1.26;
 if(m==9||m==15)color=mix(color,albedo*light,.66);
 color=mix(vec3(dot(color,vec3(.25,.62,.13))),color,1.072);
 vec2 c=gl_FragCoord.xy/size-.5;color*=1.027-.285*dot(c,c);
 fragColor=vec4(color,alpha);
}`);
gl.linkProgram(pg);if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
gl.useProgram(pg);
let loc=n=>gl.getUniformLocation(pg,n);
let u={pose:loc('transforms[0]'),roll18:loc('roll18'),seat20:loc('seats20[0]'),hang19:loc('hangers19[0]')};for(let k of ['fittings','mechanics6','eye','night','theme','lens','size','right','forward','up'])u[k]=loc(k);
const batches=new Map();
render.upload=function(p,raw){
 const off=p.vertices*MODEL.stride,vao=gl.createVertexArray();gl.bindVertexArray(vao);
 let vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,raw.subarray(0,off),gl.STATIC_DRAW);
 let ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,raw.subarray(off),gl.STATIC_DRAW);
 let attr=(i,n,t,norm,off)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,norm,MODEL.stride,off)};
 if(MODEL.lite){
 attr(0,3,gl.SHORT,false,0);attr(1,3,gl.BYTE,true,6);attr(2,1,gl.UNSIGNED_BYTE,false,9);attr(3,2,gl.SHORT,false,10)
 }else{
 attr(0,3,gl.FLOAT,false,0);attr(1,3,gl.FLOAT,false,12);attr(2,1,gl.UNSIGNED_BYTE,false,42);attr(3,2,gl.FLOAT,false,24)
 }
 let k=MODEL.lite?14:32;
 attr(4,3,gl.UNSIGNED_BYTE,true,k);attr(5,3,gl.UNSIGNED_BYTE,false,k+3);attr(6,3,gl.UNSIGNED_BYTE,false,k+6);attr(7,1,gl.UNSIGNED_BYTE,false,k+9);
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
 if(gl.getError()!==gl.NO_ERROR)throw Error('Graphics memory unavailable. Close other graphics pages and try the Lite edition.');
 batches.set(p,{vao,ib,vb})
};
render.drop=function(g){
 for(let [p,o] of batches)if(p.group===g){gl.deleteVertexArray(o.vao);gl.deleteBuffer(o.ib);gl.deleteBuffer(o.vb);batches.delete(p)}
};
render.bytes=()=>Array.from(batches.keys()).reduce((a,p)=>a+p.vertices*MODEL.stride+p.count*2,0);

let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
let noise=new Uint8Array(512*512),seed=843;for(let i=0;i<noise.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed>>>24}
gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,noise);
gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
const {sin,cos,abs,tan}=Math;

let spray17;
function flowPass17(fx,R,U){
 if(!spray17){
   spray17={vao:gl.createVertexArray(),vbo:gl.createBuffer(),data:new Float32Array(2048*54)};
   gl.bindVertexArray(spray17.vao);gl.bindBuffer(gl.ARRAY_BUFFER,spray17.vbo);
   gl.bufferData(gl.ARRAY_BUFFER,spray17.data.byteLength,gl.DYNAMIC_DRAW);
   for(const [i,count,off] of [[0,3,0],[1,3,12],[2,1,24],[3,2,28]]){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,count,gl.FLOAT,false,36,off)
   }
 }
 const n=water17(spray17.data,fx,R,U);
 if(n){
   gl.bindVertexArray(spray17.vao);gl.bindBuffer(gl.ARRAY_BUFFER,spray17.vbo);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,spray17.data.subarray(0,n));
   gl.drawArrays(gl.TRIANGLES,0,n/9)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,null)
}
function render(cam,quality=1){
 let {x,z,yaw:a,pitch:p,night:night,fov}=cam,y=(cam.ladder?.y??cam.stair?.y??cam.floor)+1.536+(cam.eyeAdjust||0);
 if(!cam.ladder&&!cam.stair&&!cam.fixed){
 const span=t=>Math.max(0,Math.min(1,t));
 if(cam.floor===0){
 if(x<-2.09&&x>-4.216&&z>2.43&&z<5.494)y-=.15*span((-2.015-x)/.18);
 else if(x<-.08&&x>=-6.36&&z< -1.85)y-=.10*span((-1.785-z)/.19);
 else if(z>=13.057&&x>3.46&&x<5.51)y-=.45*span((z-13.41)/.77);
 else if(x< -6.36)y-=.45;
 else if(x>5.29)y-=z>7.44&&z<9.608?.30*span((x-5.29)/.74):.45;
 else if(z>11.53&&x<.133)y-=.45*span(Math.max((z-12.77)/.8,(-x-2.09)/.35));
 else if(z>13.48&&x>=.13)y-=.45*span((z-13.48)/.7);
 y-=.30*span((z-14.273)/4.652)
 }
  if(cam.floor===-3.15&&x<-2.089&&z>=2.432){
   const ground=.15*span((-2.011-x)/.17)+.15*span((-4.07-x)/.18);
   y-=x< -6.44&&x> -7.28?Math.min(ground,.3*span((z-2.39)/.45)):ground
 }
 if(cam.floor===-1.65&&x>6.04)y-=.15*span((x-5.99)/.175);
  if(cam.floor===-6.3){
 const drop15=.75+9.571/8.8*span((.374-z)/9.571);
 if(x<-2.172)y-=x< -6.28||x< -3.266&&z<.375?drop15:drop15*span((.404-z)/1.165);
 else if(z< -3.86&&x<-.08){
  const t=span((z+6.58)/.22)*span((-5.095-z)/.205);
  y-=(.45+.15*span((-x-.11)/1.086))*(1-t)+(.45+(drop15-.45)*span((-x-.084)/2.088))*t;
 }
  else if(z< -5.49||x>4.3&&z<-1.853||x>5.29)y-=(x>.93&&x<3.2&&z< -5.49?.45*span((-z-5.48)/.73):.45);
 }}
 let cap=MODEL.lite?820000:mobile?1390000:5190000;
 let mult=Math.min(devicePixelRatio||1,small?1.45:2,Math.sqrt(cap/Math.max(1,innerWidth*innerHeight)),(small?1550:3400)/Math.max(innerWidth,innerHeight))*quality;

 let w=Math.round(innerWidth*mult),h=Math.round(innerHeight*mult);
 if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
 let Y=tan(fov/2)*Math.max(1,Math.min(1.35,h/w)),X=w/h*Y;
 let R=[cos(a),0,sin(a)],F=[sin(a)*cos(p),sin(p),-cos(a)*cos(p)],U=[-sin(a)*sin(p),cos(p),cos(a)*sin(p)];
 gl.uniform4fv(u.pose,pose8(mechanics.state));gl.uniform1f(u.roll18,travel18(mechanics.state));gl.uniform4fv(u.hang19,racksPose19(mechanics.state));gl.uniform4fv(u.seat20,seats20(mechanics.state));gl.uniform3fv(u.mechanics6,mechanics.state.slice(0,3));gl.uniform4f(u.fittings,mechanics.state[3]||0,mechanics.state[4]||0,mechanics.state[5]||0,mechanics.state[6]||0);gl.uniform1i(u.theme,[0,4,1,2,3][cam.theme||0]);gl.uniform3f(u.eye,x,y,z);gl.uniform3fv(u.right,R);gl.uniform3fv(u.forward,F);gl.uniform3fv(u.up,U);gl.uniform1f(u.night,night);gl.uniform2f(u.lens,1/X,1/Y);gl.uniform2f(u.size,w,h);
 gl.clearColor(.777-.74*night,.854-.79*night,.92-.787*night,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let fr=[F];for(let s of [-1,1]){fr.push(F.map((d,i)=>d*X+s*R[i]));fr.push(F.map((d,i)=>d*Y+s*U[i]))}
 let visible=[],alpha=[],last=null,active=[20,24,21,22,23][cam.theme||0];
 for(let [pack,batch] of batches){
 if(pack.group>0&&pack.group!==active)continue;
 if(pack.group<0){alpha.push([pack,batch]);continue}
 for(let cell of pack.cells){
 let [idx,len,u,v,w,dx,dy,dz]=cell;u-=x;v-=y;w-=z;
 if(w+z-dz> -16.24&&fr.some(([a,b,c])=>u*a+v*b+w*c+abs(a)*dx+abs(b)*dy+abs(c)*dz<-.01))continue;
 visible.push([u*u+v*v+w*w,idx,len,batch.vao])
 }}
 visible.sort((a,b)=>a[0]-b[0]);
 for(let [d,idx,len,vao] of visible){
 if(vao!==last){gl.bindVertexArray(vao);last=vao}
 gl.drawElements(gl.TRIANGLES,len,gl.UNSIGNED_SHORT,idx*2)
 }
 gl.enable(gl.BLEND);gl.depthMask(false);
 if(cam.flow)flowPass17(cam.flow,R,U);
 for(let [p,o] of alpha){gl.bindVertexArray(o.vao);gl.drawElements(gl.TRIANGLES,p.count,gl.UNSIGNED_SHORT,0)}
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 

}
return render
}

