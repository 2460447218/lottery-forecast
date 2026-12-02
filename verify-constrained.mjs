import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runBacktest,selectNumbers,validateConfig} from './src/engine.mjs';
const data=JSON.parse(fs.readFileSync('public/draws.json','utf8'));
const base={strategy:'constrained',type:'pool',redCount:10,blueCount:6,periods:1000,end:data.length};
for(const strategy of ['constrained','constrainedIn','constrainedOut']){
 const c=validateConfig({...base,strategy},data.length);assert.equal(c.redCount,6);assert.equal(c.blueCount,1);
 const result=runBacktest(data,c);
 for(let i=data.length-1000;i<data.length;i++){
 const p=result.records[i-(data.length-1000)].pick,h=selectNumbers(data,i,{...c,strategy:'blend',redCount:10,blueCount:6});
 const hot=p.red.filter(n=>h.red.includes(n)).length,repeat=p.red.filter(n=>data[i-1].red.includes(n)).length;
 assert.ok(hot>=2&&hot<=3);assert.ok(repeat>=1&&repeat<=2);assert.equal(new Set(p.red).size,6);
 for(let z=0;z<3;z++)assert.equal(p.red.filter(n=>Math.floor((n-1)/11)===z).length,2);
 assert.equal(h.blue.includes(p.blue[0]),strategy==='constrainedIn'||strategy==='constrained'&&i%2===0);
 }
 const cut=data.length-2;assert.deepEqual(selectNumbers(data,cut,c),selectNumbers(data.slice(0,cut),cut,c));
 console.log(strategy,JSON.stringify({periods:result.periods,cost:result.cost,prize:result.prize,first:result.counts[1],wins:result.winningPeriods}));
}
console.log('PASS constrained selection, fixed cost, blue groups and no-lookahead');
