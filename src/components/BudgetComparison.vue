<script setup>
import {ref,computed,onUnmounted,toRaw} from 'vue';
import {PLANS} from '../budget-comparison.mjs';
import {downloadCsv} from '../utils.js';
const props=defineProps({draws:Array});
const periods=ref(Math.min(1000,props.draws.length-500)),samples=ref(20),seed=ref(20261202),result=ref(null),busy=ref(false),progress=ref(0),error=ref(''),section=ref(1);let worker;
function cancel(){worker?.terminate();worker=null;busy.value=false;}
function run(){cancel();error.value='';progress.value=0;busy.value=true;worker=new Worker(new URL('../budget-comparison-worker.mjs',import.meta.url),{type:'module'});worker.onmessage=({data})=>{if(data.progress!==undefined){progress.value=data.progress;return;}cancel();if(data.error)error.value=data.error;else result.value=data.result;};worker.onerror=()=>{cancel();error.value='计算失败，请重试';};worker.postMessage({draws:toRaw(props.draws),config:{periods:periods.value,samples:samples.value,seed:seed.value}});}
onUnmounted(cancel);
const summaries=computed(()=>result.value?PLANS.map((label,plan)=>{const a=result.value.rows.filter(r=>r.plan===plan).map(r=>r.sections[section.value]),avg=k=>a.reduce((s,r)=>s+r[k],0)/a.length,sorted=a.map(r=>r.net).sort((a,b)=>a-b);return {label,cost:a[0].cost,win:avg('winRate'),back:avg('breakevenRate'),net:avg('net'),median:(sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2,min:sorted[0],max:sorted.at(-1),long:Math.max(...a.map(r=>r.longest)),unknown:a.filter(r=>r.unknown).length};}):[]);
const pct=n=>(n*100).toFixed(2)+'%',money=n=>'¥'+n.toFixed(2);
function exportRows(){downloadCsv('同预算四方案对比.csv',[['方案','随机编号','区间','期数','投入','已知奖金','净额','至少中一注比例','回本期比例','最长未中奖期数','缺失奖金注数'],...result.value.rows.flatMap(r=>r.sections.map((s,i)=>[PLANS[r.plan],r.seed,i?'后20%验证':'前80%观察',s.periods,s.cost,s.prize,s.net,s.winRate,s.breakevenRate,s.longest,s.unknown]))]);}
</script>
<template>
<section class="card" style="padding:22px;margin-bottom:24px"><h2>同预算四方案对比 · 每期10元 / 5注</h2><p class="field-help">完全随机、热号约束随机、共用6红配5个不同蓝球、30个不同红球分成5注配5个不同蓝球。每组均排除完全重复的注。红球分散方案不额外限制三区。</p>
<div style="display:flex;gap:14px;flex-wrap:wrap"><label>总期数<input v-model.number="periods" type="number" min="10" :max="draws.length-500" :disabled="busy"></label><label>随机样本组数<input v-model.number="samples" type="number" min="2" max="100" :disabled="busy"></label><label>起始随机编号<input v-model.number="seed" type="number" min="1" max="4294967295" :disabled="busy"></label></div>
<p class="field-help">规则预先固定，按时间前80%观察、后20%验证，不按验证结果调参。每期仅用此前开奖选号；后段允许使用此前已开奖历史。历史已被看过，不等同真正未知的未来检验。多种子描述组号波动，不是多段独立开奖。</p>
<button class="primary" :disabled="busy" @click="run">{{busy?`计算中 ${Math.round(progress*100)}%`:'运行四方案对比'}}</button> <button v-if="busy" class="secondary" @click="cancel">取消</button><p role="alert">{{error}}</p>
<template v-if="result"><p>本次 {{result.startIssue}}—{{result.endIssue}}，{{result.samples}}组随机样本，起始编号 {{result.seed}}；验证从 {{result.splitIssue}} 期开始。</p><label>查看区间<select v-model.number="section"><option :value="0">前80%观察</option><option :value="1">后20%验证</option></select></label><button class="secondary" @click="exportRows">导出全部样本</button>
<div class="table-wrap"><table><thead><tr><th>方案</th><th>每样本投入</th><th>平均中奖期比例</th><th>平均回本期比例</th><th>平均净额</th><th>净额中位数</th><th>净额范围</th><th>最长未中奖</th><th>奖金缺失样本</th></tr></thead><tbody><tr v-for="s in summaries" :key="s.label"><td>{{s.label}}</td><td>{{money(s.cost)}}</td><td>{{pct(s.win)}}</td><td>{{pct(s.back)}}</td><td>{{money(s.net)}}</td><td>{{money(s.median)}}</td><td>{{money(s.min)}} ～ {{money(s.max)}}</td><td>{{s.long}}期</td><td>{{s.unknown}}</td></tr></tbody></table></div><p class="field-help">中奖：当期至少一注有奖；回本：当期合计奖金≥10元；最长未中奖为本区间所有样本最大值。样本投入不叠加。奖金缺失时净额为下限，回本比例也只是已知下限。不自动推荐最好种子或最高收益方案。</p></template>
</section>
</template>
