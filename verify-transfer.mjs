import assert from 'node:assert/strict';
import {parsePickText,formatTrendPick} from './src/pick-transfer.mjs';
const p={red:[1,2,3,4,5,33],blue:[1,16]};assert.deepEqual(parsePickText(formatTrendPick(p)),p);
assert.deepEqual(parsePickText(formatTrendPick({dan:[1,2],tuo:[3,4,5,33],blue:[1,16]})),p);
for(const s of ['','红球：01 01 03 04 05 06；蓝球：01','红球：01 02 03 04 05 34；蓝球：01','红球：01 02 03 04 05 06；蓝球：17','红球：01 02；蓝球：01'])assert.throws(()=>parsePickText(s));
console.log('PASS clipboard roundtrip, compound pools, dan conversion and invalid input rejection');
