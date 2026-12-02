import {compareBudget} from './budget-comparison.mjs';
self.onmessage=({data})=>{try{self.postMessage({result:compareBudget(data.draws,data.config,progress=>self.postMessage({progress}))});}catch(e){self.postMessage({error:e.message});}};
