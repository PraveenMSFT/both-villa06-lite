'use strict';
// V17 | verify the actual shipped geometry, not just the scene's labels.
const fs=require('node:fs'),A=require('node:assert/strict'),dir=process.argv[2]||'.',raw=process.argv.includes('--raw');
const read=p=>fs.readFileSync(dir+'/'+p,'utf8');
const plan=JSON.parse(read('plan.js').slice(12).split(';')[0]);
const near=(x,y,e=.0012)=>Math.abs(x-y)<e;
const a=plan.actions.find(v=>v.key==='gardenSeat17');
A(a&&a.kind==='storage'&&a.style==='drawer'&&a.f===-6.3&&near(a.x,-4.125)&&near(a.z,.918),'missing sit-out drawer');
const groups=plan.rigs.flatMap((r,i)=>r[0]===a.id?[i]:[]);
A.equal(groups.length,1,'both storage fronts must move together');
const group=groups[0]+35,rig=plan.rigs[groups[0]];
A(rig[1]===0&&rig[2]===0&&rig[3]>.31&&rig[3]<.37&&rig[5]===25,'incorrect travel or material group');
const sit=plan.services.find(v=>v[5]==='Sit-out'&&v[0]===-6.3);
A(sit&&sit[2]<-4.99&&near(sit[3],.934),'power plate needs independent solid support');
A(plan.obstacles.some(v=>v[0]===-1.65&&v[1]<4.9&&v[3]>7.12&&v[2]<2.46&&v[4]>2.46),'unprotected family garden edge');
const ends=new Set,paint=new Set,peaks=new Set,steps=new Set,veins=new Set,flowers=new Set,herbs=new Set,rail=new Set;
let wallCount=0,bricks=0,ghost=0,trees=0,shoes=0,clay=0,travel=0,newel=0,cavity=0;
const crowns=new Set([0x37633a,0x4d7537,0x597e3e,0x31684c,0x749748,0x395e32]);
let leaves=0;
function inspect(x,y,z,c,g,b,i,lite){
 if(x>7.255&&g===25&&crowns.has(c)){
   const n=!b?i:lite?Math.hypot(b.readInt8(i+6),b.readInt8(i+7),b.readInt8(i+8))/127:
     Math.hypot(b.readFloatLE(i+12),b.readFloatLE(i+16),b.readFloatLE(i+20));
   A(Number.isFinite(n)&&n>.92,'undefined or collapsed tree normal at '+[x,y,z]);
   leaves++;
 }
 if(g===group){
   // Every translated point retains its lateral position and height.
   A(x>=-4.866&&x<=-3.384&&y>=-6.24&&y<=-5.95,'drawer fouls a jamb, seat or plinth');
   A(z>.515&&z+rig[3]<1.34,'shoe tray hits back plate or standing area');
   if(c===0x292624)shoes++;
   if(c===0xa65030||c===0xaf5838)clay++;
   travel++;return;
 }
 if(x>.672&&x<3.535&&z>14.318&&z<15.57){
   if(g===25&&c===0xcb995e)for(let [i,h,Z] of [[1,.15,14.852],[2,-.047,15.34],[3,-.244,15.568]]){
     if(near(y,h)&&near(z,Z))paint.add(i);
   }
   if(z>=15.341&&c===0x984f32&&y<-.24)bricks++;
   if(z>15.01&&y>.15&&y<.58&&(c===0xbad2a2||c===0xf29d71))veins.add(c);
   if(y>.75&&[0xff641b,0xff8c19,0xed3120,0xd92649].includes(c))flowers.add(c);
 }
 if(x>4.78&&x<7.23&&y>-1.78&&y<-.49){
   if(c===0x7e4927&&z>2.41&&z<2.55){
     A(Math.abs(y+.66)<=.039,'pitched or stepped handrail');
     ends.add(Math.round(1000*x));
   }
   if(z>5.374&&z<5.46&&x>4.993&&x<6.05&&(c===0x7e4927||c===0x302926))ghost++;
   if(c===0x302926&&near(z,2.46,.048)&&y<-.655&&y>-.717)rail.add(Math.round(x*8));
   if(c===0x302926&&near(x,7.113)&&near(y,-.631)&&near(z,2.411))newel++;
 }
 if(x>7.22&&z>-7&&z<9.53){
   if(c===0x806344)wallCount++;
   if(c===0x574333)trees++;
   if(c===0xb0a287&&x>7.95&&x<9.21)steps.add(Math.round(100*(y-.022)));
   if(near(x,7.235)&&[0x748548,0x697e3b,0x64793c].includes(c))peaks.add(Math.round(y*100));
 }
 if(x<-5.62&&x>-6.31&&y>-5.099&&y<-4.39&&z>.33&&z<2.39&&c===0xaec75c)herbs.add(Math.round(z*4));
 if(g===25&&x>-4.89&&x<-3.361&&z>.44&&z<.94&&y>-6.246&&y<-5.944&&c===0xe3d5bb){
   A(!near(z,.934)||x<=-4.869||x>=-3.381||y<=-6.244||y>=-5.946,'filled drawer face');
   if(near(z,.497))cavity++;
 }
}
if(raw){
 const b=fs.readFileSync(dir+'/../vert.bin'),v=new Float32Array(b.buffer,b.byteOffset,b.length/4);
 for(let i=0;i<v.length;i+=10)inspect(v[i],v[i+1],v[i+2],v[i+8],v[i+9]>>8,null,v[i]>7.255?Math.hypot(v[i+3],v[i+4],v[i+5]):0);
}else{
 const M=JSON.parse(read('scene.js').slice(12,-1));
 for(const p of M.parts){
   if(p.group>0)continue;
   const b=require('./packets.cjs')(dir,M,p);
   for(let j=0;j<p.vertices*M.stride;j+=M.stride){
     const c=j+(M.lite?14:32);
     if(M.lite)inspect(b.readInt16LE(j)/1e3,b.readInt16LE(j+2)/1e3,b.readInt16LE(j+4)/1e3,b.readUIntBE(c,3),b[c+9],b,j,true);
     else inspect(b.readFloatLE(j),b.readFloatLE(j+4),b.readFloatLE(j+8),b.readUIntBE(c,3),b[c+9],b,j,false);
   }
 }
}
console.log('V17 planting & garden checks',{paint:[...paint],bricks,veins:veins.size,flowers:flowers.size,rail:[...ends],posts:rail.size,newel,ghost,steps:steps.size,levels:peaks.size,trees,wallCount,herbs:herbs.size,travel,clay,shoes,cavity});
A(paint.size===3&&!bricks&&veins.size===2&&flowers.size===4,'kitchen finish, contrasting middle tier or tall flowering screen');
A(ends.size===2&&ends.has(4857)&&ends.has(7159)&&rail.size>=15&&newel&&!ghost,'family edge must close at both ends, with no rail on the solid wall');
A(steps.size>=40&&peaks.size===8&&trees>200&&wallCount>500&&leaves>9000,'neighbouring terraced woodland missing levels, trees or stone flights');
A(herbs.size>=4&&travel>1000&&shoes>100&&clay>200&&cavity,'sit-out leaves, recessed bay, footwear or moving clay fronts');
