import assert from 'node:assert/strict';
import fs from 'node:fs';
import {budgetPicks,compareBudget} from './src/budget-comparison.mjs';
const data=JSON.parse(fs.readFileSync('public/draws.json','utf8')),t=data.length-1;
for(let plan=0;plan<4;plan++){
 const p=budgetPicks(data,t,plan,42);assert.equal(p.length,5);assert.equal(new Set(p.map(r=>r.red.join(',')+'|'+r.blue[0])).size,5);
 assert.deepEqual(p,budgetPicks(data.slice(0,t),t,plan,42));
 if(plan===2){assert.equal(new Set(p.map(r=>r.red.join(','))).size,1);assert.equal(new Set(p.map(r=>r.blue[0])).size,5);}
 if(plan===3)assert.equal(new Set(p.flatMap(r=>r.red)).size,30);
}
assert.throws(()=>compareBudget(data,{periods:9,samples:2,seed:1}));
const r=compareBudget(data,{periods:10,samples:2,seed:42});assert.equal(r.rows.length,8);for(const row of r.rows){assert.equal(row.sections[0].cost,80);assert.equal(row.sections[1].cost,20);assert.equal(row.sections[0].net,row.sections[0].prize-80);}
assert.deepEqual(r,compareBudget(data,{periods:10,samples:2,seed:42}));
console.log('PASS four-plan uniqueness, spread, shared reds, chronological boundaries, costs, reproducibility and no lookahead');
const full=compareBudget(data,{periods:1000,samples:20,seed:20261202});
for(let plan=0;plan<4;plan++){const rows=full.rows.filter(r=>r.plan===plan).map(r=>r.sections[1]);console.log(JSON.stringify({plan,validationPeriods:rows[0].periods,cost:rows[0].cost,meanNet:rows.reduce((s,r)=>s+r.net,0)/rows.length,meanWin:rows.reduce((s,r)=>s+r.winRate,0)/rows.length}));}
