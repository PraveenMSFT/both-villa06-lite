const fs=require("fs"),assert=require("assert"),folder=process.argv[2]||'lite/app';
const read=n=>fs.readFileSync(folder+'/'+n+'.js','utf8'),src=read('tour');
let perf=0,tick8,cycles=0;
const performance={now:()=>perf};
function element(){return {setAttribute(){},style:{},append(){},classList:{toggle(){},add(){},remove(){}},focus(){},close(){this.open=false},hidden:true,open:false,querySelector:get}}
let elems={};function get(s){return elems[s]??=element()}
const document={hidden:false,body:element(),querySelector:get,querySelectorAll:()=>[],createElement:element};
const matchMedia=()=>({matches:false}),requestAnimationFrame=f=>{tick8=f;return 1};
eval(read('plan')+';'+read('walk')+';'+read('journey')+';'+src.slice(0,src.indexOf('function bind()'))+';('+verify.toString()+')()');
function verify(){
 render=()=>{};
 let keysSeen=new Set;
 function frames(n){
  for(let i=0;i<n;i++){
   if(!tick8)return;
   let j=tick8;tick8=null;perf+=32;j(perf);cycles++
  }
 }
 const snap=()=>[cam.x,cam.z,cam.floor,cam.yaw,cam.pitch,...mechanics.state];
 for(let a of goods){
  assert(!keysSeen.has(a.key),a.key);keysSeen.add(a.key);
  if(a.kind==='door')assert(doorHits(a,0,a.x,a.z)&&!doorHits(a,1,a.x,a.z),a.key)
 }
 console.log('Checked',goods.length,'items and',doorList.length,'doors');
 for(let q of stops)assert(allowed(q[0],q[2],q[3]),'bad stop '+q[1]);
 for(let a of doorList)mechanics.target[a.id]=mechanics.state[a.id]=1;
 for(let q of stops)if(!allowed(q[0],q[2],q[3]))console.log('stop in swing',q[1]);
 let phases=new Set,levelsSeen=new Set;
 start8();let err=0,first=true;
 while(driver&&cycles<60000){
  let a=snap();frames(1);if(!driver)break;
  if(!tick8)throw Error('No frame '+driver.n);
  const progress=itinerary[driver.n];if(!progress)continue;
  let [phase,k]=progress;
  phases.add(phase);levelsSeen.add(cam.floor);
  if(k==='event'&&!first)assert(a[0]===cam.x&&a[1]===cam.z,'moving during action');
  first=false;
  const delta=Math.hypot(cam.x-a[0],cam.z-a[1]);assert(delta<.156,'Jump '+delta+' at '+driver.n);
  if(!cam.stair&&!cam.ladder&&!allowed(cam.floor,cam.x,cam.z,.13)){
   if(err++<7)console.log('collision',phase,driver.n,cam.x,cam.z,cam.floor)
  }
  if(cycles%681===0){
   pause8(true);let p=snap();changeLight(+!cam.night);frames(44);assert.deepStrictEqual(p,snap());pause8(false)
  }
 }
 assert(!driver&&cam.floor===3.15&&levelsSeen.size===5&&!cam.fixed);
 console.log(phases.size,'sections',cycles,'frames, collisions',err);
 assert(!err);
 for(let k of ['walk','stair','ladder','event']){
  start8();driver.speed=2;
  for(let n=0;n<18000;n++){
   frames(1);if(driver?.step&&itinerary[driver.n]?.[1]===k&&driver.elapsed>driver.step.time*.42)break
  }
  assert(driver);
  let p=snap();stop8();frames(54);
  assert(!driver&&cam.x===p[0]&&cam.z===p[1]&&cam.floor===p[2]);
  console.log('Hand-off',k,cam.floor,cam.x,cam.z)
 }
 console.log('All tour checks complete')
}
