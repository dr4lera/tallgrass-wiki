import {simulateRaid} from './raid-core.mjs?v=0838-016';
self.onmessage=async({data})=>{try{const result=await simulateRaid(data,p=>self.postMessage({type:'progress',...p}));self.postMessage({type:'result',result});}catch(e){self.postMessage({type:'error',message:e.message||'Simulation failed. Check your squad and retry.'});}};
