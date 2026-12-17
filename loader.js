'use strict';
let mesh=new Uint8Array(sizes[0]),faces=new Uint8Array(sizes[1]);
const pending=new Map;
async function unpack(id,offset,n,stride,encoded){
 let script=document.currentScript,done=pending.get(script);
 try{
 let data=Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):(()=>{let s=atob(encoded),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b})();
 let s=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
 let raw=new Uint8Array(await new Response(s).arrayBuffer()),target=id===0?mesh:faces;
 if(raw.length!==n*stride)throw Error('Incomplete model file');
 for(let k=0;k<stride;k++){
 let prev=0;
 for(let i=0;i<n;i++){prev=(prev+raw[k*n+i])&255;target[offset+i*stride+k]=prev}
 }
 done[0]();
 }catch(e){done[1](e)}finally{pending.delete(script);script.remove()}
}
(async()=>{
 let loading=document.querySelector('#loading small'),at=0,count=0;
 function insert(name,chunk){
 return new Promise((ok,fail)=>{
 let s=document.createElement('script');
 if(chunk)pending.set(s,[ok,fail]);else s.onload=ok;
 s.onerror=()=>fail(Error('Missing '+name+'. Extract all files into one folder.'));
 s.src=name;document.body.append(s)
 })}
 try{
 if(!window.DecompressionStream)throw Error('Please open in a current browser with gzip support.');
 async function worker(){while(at<parts.length){
 let name=parts[at++];await insert(name,true);
 loading.textContent='PREPARING THE WALKTHROUGH   '+Math.round(++count/parts.length*100)+'%'}}
 await Promise.all([worker(),worker(),worker()]);
 await insert('tour.js',false);
 mesh=faces=null;
 if(window.afterLoad)afterLoad();
 }catch(e){document.querySelector('#loading').textContent=e.message}
})();
