import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse,compileTemplate} from '@vue/compiler-sfc';
for(const name of ['BacktestView','PredictionView','MultiBetView']){
 const filename=`src/components/${name}.vue`,{descriptor}=parse(fs.readFileSync(filename,'utf8'));
 const result=compileTemplate({source:descriptor.template.content,filename,id:name});
 assert.equal(result.errors.length,0);
 const roots=result.ast.children.filter(n=>n.type!==3 && !(n.type===2&&!n.content.trim()));
 assert.equal(roots.length,1,`${name} must have one root for v-show`);
 assert.equal(roots[0].tag,'main');
}
console.log('PASS tab components have one main root; notices and budget comparison stay within tab visibility');
