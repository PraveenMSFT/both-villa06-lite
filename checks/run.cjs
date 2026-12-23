// From the extracted folder run node checks/run.cjs. No packages required.
'use strict';
const path=require('node:path'), {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
let fail=0;
for(let file of ['court','ground','terrace','guards','roads','tour','artwork', 'wash', 'hoods', 'gatescheck','greencheck','bathcheck','watercheck','changes18','changes19','changes20']){
 const result=spawnSync(process.execPath,[path.join(__dirname,file+'.cjs'),root],{stdio:'inherit',cwd:root,timeout:180000});
 if(result.status!==0){console.error(file+' failed');fail++}
}
process.exitCode=fail?1:0;
console.log(fail?fail+' checks failed':'All 16 regression groups passed.');
