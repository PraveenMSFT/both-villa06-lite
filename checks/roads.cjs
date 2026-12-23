// Sightlines from two fixed road traverses. For a new design, set the 
// targets to the actual outer edges of the intended PV modules. The 
// separate terrace test enforces the maximum built extent. No props,
// glazing or light emitters serve as visual screens. Node 22.15+.
const fs=require('fs'),zlib=require('zlib'),assert=require('assert');
let folder=process.argv[2]||'.';if(fs.existsSync(folder+'/app/scene.js'))folder+='/app';
const read=n=>fs.readFileSync(folder+'/'+n,'utf8');
const M=JSON.parse(read('scene.js').slice(12,-1));
const keep=[],{min,max,abs}=Math;
for(let part of M.parts){
 if(part.group>0)continue;
 const b=require('./packets.cjs')(folder,M,part),n=part.vertices,ptr=M.stride*n;
 const V=new Float32Array(n*10);
 for(let j=0;j<n;j++){
  let q=j*M.stride;
  for(let k=0;k<3;k++)V[j*10+k]=M.lite?b.readInt16LE(q+2*k)/1000:b.readFloatLE(q+4*k);
  V[j*10+9]=b[q+(M.lite?9:42)]+256*b[q+(M.lite?23:41)]
 }
 const I=new Uint16Array(b.buffer,b.byteOffset+ptr,part.count);
for(let i=0;i<I.length;i+=3){
 let a=10*I[i],b=10*I[i+1],c=10*I[i+2];
 const m=V[a+9]%16,room=V[a+9]>>8;
 if(room>=20&&room<=24||m===6||m===10||m===9)continue;
 let x=V[a],y=V[a+1],z=V[a+2],X=V[b],Y=V[b+1],Z=V[b+2],u=V[c],v=V[c+1],w=V[c+2];
 if(min(y,Y,v)>4.43&&min(x,X,u)>=-5.65&&max(x,X,u)<=3.59&&min(z,Z,w)>=-3.08&&max(z,Z,w)<=2.59)continue;
 if(max(y,Y,v)<-4.95||min(y,Y,v)>5.4||max(z,Z,w)<-9.8||min(z,Z,w)>18.6||min(x,X,u)>6||max(x,X,u)<-7.5)continue;
 let a1=X-x,b1=Y-y,c1=Z-z,a2=u-x,b2=v-y,c2=w-z;
 if(Math.hypot(b1*c2-b2*c1,c1*a2-c2*a1,a1*b2-a2*b1)<.0016)continue;
 keep.push(x,y,z,a1,b1,c1,a2,b2,c2);
}
}
const D=Float32Array.from(keep);
console.log(D.length/9,'occluders');
function hit(X,Y,Z,u,v,w){
 for(let i=0;i<D.length;i+=9){
  const a=D[i+3],b=D[i+4],c=D[i+5],d=D[i+6],e=D[i+7],f=D[i+8],p=v*f-w*e,q=w*d-u*f,r=u*e-v*d,det=p*a+q*b+r*c;
  if(abs(det)<1e-8)continue;
  const x=X-D[i],y=Y-D[i+1],z=Z-D[i+2],U=(x*p+y*q+z*r)/det;if(U<0||U>1)continue;
  const g=y*c-z*b,h=z*a-x*c,j=x*b-y*a,V=(g*u+h*v+j*w)/det;
  if(V<0||U+V>1)continue;
  const t=(g*d+h*e+j*f)/det;if(t>.0001&&t<.994)return true;
 }
 return false
}
const pts=[];
for(let k=0;k<=16;k++){
 let a=k/16;
 for(let z of [-2.24,-1.52,-.8])pts.push([-5.50+a*4.345,z]);
 pts.push([-1.155+a*4.695,-.8],[-5.5+a*9.04,2.53]);
}
for(let k=1;k<8;k++)pts.push([-5.5,2.53-k*4.77/8],[3.54,2.53-k*3.33/8],[-1.155,-.80-k*1.44/8]);
for(let [z,y,L,R] of [[19.925,.786,-7.5,5.5],[-10.197,-6.914,-7.5,5.5]]){
 let seen=0,N=0;
 for(let x=L;x<=R;x+=1){
  let uncovered=[];
  for(let [X,Z] of pts){
   let Y=3.15+2.012+.0225*(Z+3.04)+.006;
   if(!hit(x,y,z,X-x,Y-y,Z-z)){seen++;uncovered.push([X,Z])}N++;
  }
  if(uncovered.length)console.log(x,z,uncovered.length,uncovered[0],uncovered.at(-1))
 }
 console.log(z>0?'Front road':'Rear road',seen,'exposed of',N,'canopy rays');if(seen!==0)process.exitCode=1
}
