import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse,compileTemplate} from '@vue/compiler-sfc';
import {clampZoom} from './src/trend-viewport.mjs';
assert.equal(clampZoom(.1),.3);assert.equal(clampZoom(5),2.5);assert.equal(clampZoom(1.2),1.2);
const filename='src/components/TrendView.vue',{descriptor}=parse(fs.readFileSync(filename,'utf8'));
const c=compileTemplate({source:descriptor.template.content,filename,id:'trend'});assert.deepEqual(c.errors,[]);
const roots=c.ast.children.filter(n=>n.type!==3&&!(n.type===2&&!n.content.trim()));assert.equal(roots.length,1);assert.equal(roots[0].tag,'main');
console.log('PASS zoom bounds and single-root trend template compilation');
