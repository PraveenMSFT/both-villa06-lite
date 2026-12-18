'use strict';
const sceneHost=(()=>{
 const cv=document.getElementById('view'), loading=document.querySelector('#loading'),label=loading.querySelector('small');
 let paint, theme=-1, wanted=0, busy=false, generation=0, started=false, pending, touched=0;
 const table=Uint32Array.from({length:256},(_,i)=>{for(let n=0;n<8;n++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i});
 const group=i=>[20,24,21,22,23][i];
 function say(s,active=true){label.textContent=s;loading.style.opacity=active?'1':'0';loading.style.pointerEvents=active?'auto':'none'}
 function failure(e){say((e.message||String(e)).slice(0,195));busy=false}
 function script(name){
 return new Promise((ok,fail)=>{
  const node=document.createElement('script');
  node.src=name;
  node.onload=()=>{node.remove();ok()};
  node.onerror=()=>{node.remove();fail(Error('Missing '+name+'. Extract all the files together and reload.'))};
  document.body.appendChild(node)
 })}
 window.villaPart=data=>{pending=data};
 async function getPart(p){
 if(!/^part-\d{3}\.js$/.test(p.name)||p.length>5200000)throw Error('Invalid part');
 if(location.protocol==='file:'){
  pending=null;await script(p.name);let value=pending;pending=null;
  if(typeof value!=='string'||value.length+14!==p.length)throw Error('Wrong file size for '+p.name);
  return value
 }
 let res=await fetch(p.name,{mode:'same-origin',credentials:'omit'});
 if(!res.ok)throw Error('Could not load '+p.name);
 let txt=await res.text();
 if(txt.length!==p.length||!txt.startsWith('villaPart("')||!txt.endsWith('");'))throw Error('Unexpected file data in '+p.name);
 return txt.slice(11,-3)
 }
 function bytes(s){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);
 let b=atob(s),a=new Uint8Array(b.length);
 for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);
 return a
 }
 async function read(p){
 const at=p.vertices*MODEL.stride,expected=at+p.count*2;
 if(p.vertices>65000||p.count>500000||p.count%3||expected>4000000)throw Error('Invalid buffer size');
 let data=bytes(await getPart(p));
 if(MODEL.lite){
 let stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 let out=new Uint8Array(expected),off=0;
 while(true){let {value,done}=await stream.read();if(done)break;
 if(off+value.length>expected){await stream.cancel();throw Error('Part exceeds its listed size')}
 out.set(value,off);off+=value.length}
 if(off!==expected)throw Error('Incomplete data');
 data=new Uint8Array(expected);
 for(let [pos,n,s] of [[0,p.vertices,24],[at,p.count,2]])
 for(let k=0;k<s;k++)for(let i=0,v=0;i<n;i++)data[pos+i*s+k]=v=(v+out[pos+k*n+i])&255
 }
 let crc=-1;for(let j=0;j<data.length;j++)crc=table[(crc^data[j])&255]^(crc>>>8);
 if(expected!==data.byteLength||((crc^-1)>>>0)!==p.crc)throw Error('Please replace the damaged file '+p.name);
 let a=new Uint16Array(data.buffer,data.byteOffset+at,p.count);
 for(let j=0;j<a.length;j++)if(a[j]>=p.vertices)throw Error('Invalid geometry in '+p.name);
 for(let [offset,count] of p.cells)if(count<0||offset<0||count+offset>p.count||count%3)throw Error('Unexpected draw range');
 return data
 }
 async function fill(mode,i,id){
 const parts=MODEL.parts.filter(p=>mode?p.group===group(i):p.group<=0||p.group===group(i));
 let n=0;
 for(let p of parts){
 if(generation!==id)return;
 let raw;try{raw=await read(p)}catch(e){throw Error('Check '+p.name+' and reload. '+(e.message||e))}
 if(generation!==id)return;
 paint.upload(p,raw);raw=null;
 if(!mode)say('PREPARING THE WALKTHROUGH   '+Math.round(++n*100/parts.length)+'%');
 if(performance.now()-touched>48){await new Promise(r=>setTimeout(r,0));touched=performance.now()}
 }}
 async function style(i){
 wanted=i;if(busy||theme===i)return;
 let id=generation;busy=true;
 try{
 while(wanted!==theme){
 const next=wanted;
 document.getElementById('stylesButton')?.setAttribute('aria-busy','true');
 await fill(true,next,id);
 if(generation!==id)return;
 paint.drop(group(theme));theme=next;
 applyStyle(next)
 }
 document.getElementById('stylesButton')?.removeAttribute('aria-busy');
 busy=false
 }catch(e){if(id===generation)failure(e)}
 }
 async function boot(){
 const id=++generation;
 try{
 busy=true;
 if(MODEL.lite&&!window.DecompressionStream)throw Error('Lite requires a current browser with gzip support.');
 paint=renderer(cv);
 let i=started?wanted:Math.max(0,Math.min(4,Math.floor(+location.hash.split(',')[3]||0)));
 wanted=i;await fill(false,i,id);
 if(generation!==id)return;
 theme=i;busy=false;
 if(started){render=paint;applyStyle(i);mark();say('',false)}
 else{await script('tour.js');started=true;if(window.afterLoad)afterLoad()}
 }catch(e){if(id===generation)failure(e)}
 }
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();generation++;busy=true;if(started)turnOff();say('Graphics paused. Waiting for the browser to restore the view.')});
 cv.addEventListener('webglcontextrestored',boot);
 document.addEventListener('visibilitychange',()=>{if(started){if(document.hidden)turnOff();else mark()}});
 return {boot,style,get render(){return paint},get active(){return theme},get busy(){return busy}}
})();
sceneHost.boot();
