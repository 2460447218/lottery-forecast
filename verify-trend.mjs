import assert from 'node:assert/strict';
import {trendModel,ticketCount} from './src/trend.mjs';
const ds=[{red:[1,2,3,4,5,6],blue:1},{red:[2,3,4,5,6,7],blue:2},{red:[1,2,3,4,5,6],blue:2}];
const m=trendModel(ds,3,2);assert.deepEqual(m.rows.map(r=>r.miss[0]),[1,0]);assert.equal(m.stats[0].count,1);assert.equal(m.stats[34].longest,2);assert.equal(m.rows[0].miss[32],2);assert.equal(m.rows[0].known[32],false);assert.equal(trendModel(ds,1,50).rows.length,1);assert.equal(trendModel(ds,2,1).stats[0].current,1);assert.equal(ticketCount({red:[1,2,3,4,5,6,7],blue:[1,2]}),14);assert.equal(ticketCount({red:[1],blue:[1]}),0);console.log('PASS: trend cutoff, historical omissions, unknown history, consecutive hits, combination counts.');

const patternData=[{red:[1,3,5,7,9,11],blue:2},{red:[2,3,12,20,21,33],blue:2}];
const pattern=trendModel(patternData,2,1).rows[0];
assert.equal(pattern.repeated[2],true);assert.equal(pattern.consecutive[2],true);
assert.equal(pattern.consecutive[1],true);assert.equal(pattern.repeated[1],false);
assert.equal(pattern.consecutive[19],true);assert.equal(pattern.consecutive[20],true);
assert.equal(pattern.consecutive[32],false);assert.equal(pattern.repeated[34],true);
assert.equal(pattern.priorMiss[1],1);assert.equal(pattern.priorKnown[1],false);assert.equal(pattern.miss[1],0);
assert.ok(trendModel(patternData,1,1).rows[0].repeated.every(v=>!v));
console.log('PASS consecutive/repeated overlap, blue repeat, prior omissions and display-window boundary');
