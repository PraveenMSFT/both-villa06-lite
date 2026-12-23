const fs=require('fs'),assert=require('assert/strict'),dir=process.argv[2]||'app';
eval(['plan','walk'].map(f=>fs.readFileSync(dir+'/'+f+'.js','utf8')).join(';')+';('+test.toString()+')()')
function test(){
 const f=3.15,g=named.loungeGate;
 let k=0,n=0,descents=0;
 assert(g?.gate,'The child gate must be present');
 for(let j=0;j<=200;j++){
   const x=-2.033+1.081*j/200;
   assert(!allowed(f,x,2.83,.024),'Gap in closed access gate at '+x)
 }
 mechanics.state[g.id]=mechanics.target[g.id]=1;
 for(let i=0;i<=1000;i++){
   let x=-6.344+4.309*i/1000,z=2.453+3.019*i/1000
   for(let p of [[x,5.522],[-2.033,z],[-.952,z],[x,2.379],[-6.416,2.369-6.187*i/1000],[-6.399+5.271*i/1000,-3.845]]){
     assert(!allowed(f,...p,.024),'unblocked edge '+p)
     k++
   }
   // Keep testing the full approach up to the jamb. Between the posts
   // and swung leaf, sweep the usable opening with the same walking radius.
   const gate=z<3.00;
   for(let u=gate?-1.82:-1.866;u<(gate?-1.247:-1.11);u+=.01){
     assert(allowed(f,u,z,.132),'pinch point at '+[u,z]);
     n++
   }
 }
 for(const x of [-1.8,-1.58,-1.49,-1.28])for(let z=1.84;z<2.46;z+=.005){
   assert(allowed(f,x,z,.132),'open gate blocks lounge exit '+[x,z]);
   n++
 }
 console.log(k+' guard positions, '+n+' open passage samples, 201 closed gate samples');
 mechanics.state[g.id]=mechanics.target[g.id]=0;
 let largest=0
 for(let dz=-.438;dz<.241;dz+=.021){
   let c={x:-5.871,z:6.303+dz,floor:3.15,yaw:-Math.PI/2}, steps=0;
   do{
    let x=c.x,z=c.z
    moveBy(c,.026*Math.sin(c.yaw),-.026*Math.cos(c.yaw))
    largest=Math.max(largest,Math.hypot(x-c.x,z-c.z))
    steps++
   }while((c.floor===3.15||c.ladder)&&steps<400)
   assert(steps<400&&c.floor===0&&!c.ladder,'descent failed '+dz)
   descents++
 }
 assert(largest<.041,'step jump '+largest)
 console.log(descents+' off-centre descents, largest step '+largest.toFixed(4))
}
