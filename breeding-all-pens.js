'use strict';
// Evaluate saved pen inputs without switching or mutating the active editor.
function breedingPenVariantModel(pen){
 const f=pen.fields,get=(k,fallback='')=>f[k]??fallback,parents=[0,1].map(i=>{const query=String(get(`breed-mon-${i}`)).trim().toLowerCase(),p=breedingOptions().find(p=>p.slug===query||p.name.toLowerCase()===query);if(!p)return null;const traits=Object.fromEntries(PARENT_TRAITS.map(t=>[t,get(`breed-${t}-${i}`,false)===true]));normalizeParentTraits(traits);return {p,...traits,costume:get(`breed-costume-${i}`),island:get(`breed-island-${i}`,'missing'),nature:get(`breed-nature-${i}`,'Hardy'),item:get(`breed-item-${i}`),forged:Object.fromEntries(['shiny','umbral','prismana'].map(t=>[t,get(`breed-forged-${t}-${i}`,false)===true]))};});
 if(parents.some(p=>!p))return {ok:false};const facts=pairFacts(...parents);if(!facts.ok)return {ok:false};
 const rank=+get('odds-rank',0),charm=+get('odds-charm',0),row=D.odds.wildByRankCharm.find(r=>r.rankId===rank&&r.charmLevel===charm);if(!row)return {ok:false};
 const origin=get('breed-origin-bonus','auto'),islands=breedingIslandBonus(parents,origin),mode=get('odds-season','current'),season=D.odds.spectral,now=Date.now(),spectral=mode==='active'||mode==='current'&&now>=Date.parse(season.start)&&now<Date.parse(season.end);
 const counts=Object.fromEntries(PARENT_TRAITS.map(t=>[t,parents.filter(p=>p[t]&&!p.forged[t]).length])),p=breedingVariantOdds({wildBase:row.marginal.shiny.probability,perfectBase:row.marginal.perfect.probability,parents:counts,islands,knot:parents.some(p=>p.item==='destiny_knot'),spectral,mirage:get('mirage-active','true')!=='false',midnight:get('midnight-active')==='true',glitchedUnlocked:true,lookMultiplier:+get('event-shiny',1),crystalMultiplier:+get('event-crystal',1),seasonMultiplier:+get('event-season',1)});
 if(get('odds-gilded','active')==='off')p.gilded=0;
 const familyStates=facts.babies.map(b=>({share:b.share,p:{...p,costume:b.costume?1:0,glitched:(pen.families[b.slug]??(get('glitch-unlocked')==='true'))?p.glitched:0}})),requirements=Object.fromEntries(['perfect','alpha','costume','spectral','mirage','midnight','gilded','glitched'].map(t=>[t,get('require-'+t,'any')]));
 return {ok:true,state:{familyStates},requirements};
}
function combinedPenVariantChance(probabilities,counts){
 let logFailure=0,trials=0,lastProbability=0;for(let i=0;i<probabilities.length;i++){const n=Math.max(0,Math.floor(counts[i]||0)),p=clampProbability(probabilities[i]);if(!n||!p)continue;if(p===1)return 1;trials+=n;lastProbability=p;logFailure+=n*Math.log1p(-p);}return trials===1?lastProbability:Math.max(0,-Math.expm1(logFailure));
}
function breedingPercentOnly(p){if(!p)return '0%';if(p>=1)return '100%';const n=p*100;return (n<.000001?n.toExponential(2):Number(n.toPrecision(4)).toLocaleString('en-US',{maximumFractionDigits:10}))+'%';}
function renderAllBreedingPens(){
 const el=document.getElementById('breeding-all-pens');if(!el||!breedingPens.length)return;
 const open=el.querySelector('details')?.open||false,models=breedingPens.map(breedingPenVariantModel),counts=models.map(m=>m.ok?1:0),valid=models.filter(m=>m.ok).length;
 const traitDefs=VARIANT_TRAITS.map(t=>({id:t,label:nice(t),requires:[t],excludes:[]})),combinations=breedingPreviewDefinitions();
 const row=def=>{const chances=models.map(m=>m.ok?constrainedVariantChance(m.state,def,!!def.excludes.length,m.requirements):0),combined=combinedPenVariantChance(chances,counts);return {def,chances,combined};};
 const traitRows=traitDefs.map(row).filter(r=>r.combined>0),lookRows=combinations.map(row).filter(r=>r.combined>0);
 const table=rows=>`<div class="all-pens-table"><table><thead><tr><th scope="col">Variant</th>${models.map((_,i)=>`<th scope="col">Pen ${i+1}<small>per egg</small></th>`).join('')}<th scope="col">All pens<small>at least one</small></th></tr></thead><tbody>${rows.map(({def,chances,combined})=>`<tr><th scope="row"><span class="pill">${esc(def.label)}</span></th>${chances.map((p,i)=>`<td>${models[i].ok?breedingPercentOnly(p):'—'}</td>`).join('')}<td><strong>${breedingPercentOnly(combined)}</strong></td></tr>`).join('')}</tbody></table></div>`;
 el.innerHTML=`<div class="section-head"><div><span class="eyebrow">VARIANTS ONLY</span><h2>All pens odds</h2></div><span class="pill">${valid} compatible ${valid===1?'pen':'pens'}</span></div><p>Compare variant percentages across your saved pens. Each pen column is per egg; All pens automatically shows the chance of at least one matching hatch from one egg in every compatible pen. Each pen uses its own trait filters and eligibility settings.</p>${traitRows.length?table(traitRows):'<p>No variant outcomes for the current pen settings.</p>'}<details ${open?'open':''}><summary>Exact variant combinations · ${lookRows.length} possible</summary>${lookRows.length?table(lookRows):'<p>No combinations match the current pen settings.</p>'}</details><p class="small-note">Combined chance = 1 − ∏(1 − each pen’s per-egg chance), assuming independent eggs and unchanged settings. Separate variant rows can overlap, so their combined percentages do not sum to 100%. Incompatible pens are excluded automatically.</p>`;

}
