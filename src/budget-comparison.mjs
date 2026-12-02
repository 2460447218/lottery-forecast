import {selectNumbers,scoreDraw} from './engine.mjs';
export const PLANS=['完全随机不重复','热号约束随机','红球共用、蓝球分散','红蓝球都分散'];
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(n,r){const a=Array.from({length:n},(_,i)=>i+1);for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function budgetPicks(data,t,plan,seed){
 const random=rng((seed^Math.imul(t+1,2654435761))>>>0),reds=shuffle(33,random),blues=shuffle(16,random),out=[],seen=new Set();
 for(let attempt=0;out.length<5&&attempt<10000;attempt++){
 const i=out.length;
 const p=plan===1?selectNumbers(data,t,{strategy:'constrained',type:'pool',redCount:6,blueCount:1,seed:Math.floor(random()*4294967295)+1}):{red:plan===2?reds.slice(0,6):plan===3?reds.slice(i*6,i*6+6):shuffle(33,random).slice(0,6),blue:[plan>=2?blues[i]:Math.floor(random()*16)+1],dan:[],tuo:[]};
 p.red.sort((a,b)=>a-b);const key=p.red.join(',')+'|'+p.blue[0];if(seen.has(key))continue;seen.add(key);out.push(p);
 }
 if(out.length!==5)throw new Error('未生成5注不同号码，请更换随机编号');return out;
}
export function compareBudget(data,{periods=1000,samples=20,seed=20261202},progress=()=>{}){
 if(!Number.isInteger(periods)||periods<10||periods>data.length-500||!Number.isInteger(samples)||samples<2||samples>100||!Number.isInteger(seed)||seed<1||seed>4294967295)throw new Error('期数需为10至可用期数，随机样本2–100组，编号1–4294967295。');
 const start=data.length-periods,split=start+Math.floor(periods*.8),rows=[];
 const empty=()=>({periods:0,prize:0,wins:0,breakeven:0,longest:0,run:0,unknown:0});
 for(let sample=0;sample<samples;sample++)for(let plan=0;plan<4;plan++){
 const sections=[empty(),empty()],sampleSeed=((seed+Math.imul(sample,7919))>>>0)||1;
 for(let t=start;t<data.length;t++){
 const scores=budgetPicks(data,t,plan,sampleSeed).map(p=>scoreDraw(data[t],p,{type:'pool'})),s=sections[t<split?0:1],prize=scores.reduce((a,b)=>a+b.payout,0),won=scores.some(r=>r.counts.slice(1).some(Boolean));
 s.periods++;s.prize+=prize;s.wins+=Number(won);s.breakeven+=Number(prize>=10);s.unknown+=scores.reduce((a,b)=>a+b.unknown,0);s.run=won?0:s.run+1;s.longest=Math.max(s.longest,s.run);
 }
 rows.push({plan,seed:sampleSeed,sections:sections.map(s=>({...s,cost:s.periods*10,net:s.prize-s.periods*10,winRate:s.wins/s.periods,breakevenRate:s.breakeven/s.periods}))});progress(rows.length/(samples*4));
 }
 return {periods,samples,seed,startIssue:data[start].issue,splitIssue:data[split].issue,endIssue:data.at(-1).issue,rows};
}
