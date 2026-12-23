const fs=require('node:fs'),A=require('node:assert/strict'),z=require('node:zlib');
module.exports=function(folder,M,p){
 const a=p,s=M.stride;
 const src=fs.readFileSync(folder+'/'+p.name,'utf8');A.equal(src.length,p.length,p.name);
 let b=Buffer.from(src.slice(11,-3),'base64');
 const offset=a.vertices*s;
 if(M.lite){
  const c=z.gunzipSync(b,{maxOutputLength:4000000});b=Buffer.alloc(c.length);
  for(let [at,n,w] of [[0,a.vertices,24],[offset,a.count,2]])for(let j=0;j<w;j++)for(let i=0,v=0;i<n;i++)b[at+i*w+j]=v=(v+c[at+j*n+i])&255;
 }
 A.equal(b.length,offset+a.count*2);A.equal(z.crc32(b),p.crc,p.name+' final');
 return b
}
