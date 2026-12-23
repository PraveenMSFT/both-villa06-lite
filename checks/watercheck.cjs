// Exercise shipped selectors, flow geometry and the same timeline functions as the browser.
const fs=require('node:fs'),assert=require('node:assert/strict'),root=process.argv[2]||'.';
const read=n=>fs.readFileSync(root+'/'+n+'.js','utf8');
const document={body:null,hidden:false,createElement:el,querySelector:get,querySelectorAll:()=>[]};
function el(tag){return {tag,hidden:true,open:false,children:[],classList:{add(){},remove(){},toggle(){}},append(...items){this.children.push(...items)},set innerHTML(v){this.children=[];this.html=v},get innerHTML(){return this.html},setAttribute(){},focus(){},style:{},close(){this.open=false}}}
const els={};function get(k){return els[k]??=el(k)}
document.body=el('body');
const innerWidth=390,innerHeight=844,matchMedia=()=>({matches:false}),requestAnimationFrame=()=>1;
const tour=read('tour'),view=read('view');
assert(view.includes('flowPass17(cam.flow,R,U)')&&view.includes('if(matType<0.')&&view.includes('if(zone<0)'));
eval(read('plan')+';'+read('walk')+';'+read('journey')+';'+view.slice(0,view.indexOf('function renderer'))+';'+tour.slice(0,tour.indexOf('function bind()'))+';('+verify.toString()+')()');
function verify(){
 render=()=>{};
 const buf=new Float32Array(2048*54),R=[1,0,0],U=[0,1,0];
 let fixtures=0,peak=0;
 const f=named.steamGlass.id;
 function draw(){
  const n=water17(buf,cam.flow,R,U);assert(n>0&&n%54===0&&n<=buf.length);
  peak=Math.max(peak,n/54);
  for(let k=0;k<n;k+=9){
   assert(buf[k+2]<0&&buf[k+1]>cam.flow.rig.f-.01&&buf[k+1]<cam.flow.rig.f+2.8&&Number.isFinite(buf[k])&&buf[k+6]===-1);
  }
  return n
 }
 for(const [room,key]of [[2,'main'],[19,'arun'],[22,'abhi']]){
  visit(room,true);focusBath(room,1);
  const access=()=>stairLinks.children.find(e=>e.className==='water17');
  assert(access());let options=access().children[0].children.map(e=>e.value);
  assert.deepEqual(options,['all','rain','shoulder','j0','j1','j2','j3','hand','spout',...(room===2?['steam']:[])]);
  for(const id of options){
   if(id==='steam')mechanics.state[f]=mechanics.target[f]=1;
   const [selector,run]=access().children;selector.value=id;run.onclick();
   assert.equal(cam.flow.rig.key,key);assert.equal(cam.flow.id,id);
   assert.equal(access().children[0].value,id);
   assert(allowed(cam.floor,cam.x,cam.z));
   if(id==='steam'){
    assert(!mechanics.target[f]&&cam.flow.t<0);mechanics.state[f]=0;tickFlow17(.86)
   }
   const labels=new Set(),states=new Set();
   for(let j=0;j<6;j++){
    tickFlow17(.99);labels.add(get('#inspection').textContent);
    const n=draw();states.add(buf[0]+buf[1]+buf[2]+buf[3]+buf[n-4]+buf[n-9]+buf[n-8]+buf[5]);
   }
   assert(states.size>=3,'static '+id);
   if(['hand','rain','all'].includes(id))assert.equal(labels.size,3);
   if(id==='shoulder')assert.equal(labels.size,2);
   tickFlow17(3);assert(!cam.flow);fixtures++;
  }
 }
 for(const i of [5,33]){visit(i,true);focusBath(i,1);assert(!bathPanel17&& !cam.flow)}
 start8();
 const demos=driver.line.parts.filter(p=>itinerary[p.n][1]==='flow');
 assert.deepEqual(demos.map(p=>itinerary[p.n][2].slice(0,2)),[['main','all'],['main','steam'],['abhi','all'],['arun','all']]);
 for(const part of demos){
  seek13(part.at+.3);const snap=[cam.x,cam.z,cam.yaw,cam.pitch];draw();
  if(cam.flow.id==='steam')assert.equal(mechanics.state[f],0);
  pause8(true);play8(.64);assert(Math.abs(cam.flow.t-.3)<1e-5);pause8(false);
  seek13(part.at+part.step.time*.62);draw();assert.deepEqual([cam.x,cam.z,cam.yaw,cam.pitch],snap);
  seek13(part.at+part.step.time+.01);assert(!cam.flow);
 }
 seek13(demos[0].at+1);stop8();assert(!cam.flow);
 console.log(fixtures,'manual previews and',demos.length,'tour demonstrations passed, including pause, seek, stop and timeouts. Peak sampled quads',peak);
}
