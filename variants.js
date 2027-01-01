'use strict';
const VARIANT_TRAITS=['shiny','umbral','prismana','perfect','alpha','costume','spectral','mirage','midnight','gilded','glitched'];
const PARENT_TRAITS=['shiny','umbral','prismana','perfect','alpha','spectral','mirage','midnight','gilded','glitched'];
const valueOf=(id,fallback='')=>document.querySelector(id)?.value??fallback;
const clampProbability=x=>Math.max(0,Math.min(1,Number(x)||0));
// Tallgrass 0.83.2 Day Care: natural parent bonuses, separate seasonal slot, and eligible baby-family unlock.
function breedingVariantOdds({wildBase,perfectBase,parents={},islands=false,knot=false,spectral=false,mirage=true,midnight=false,glitchedUnlocked=false,costume=0,lookMultiplier=1,crystalMultiplier=1,seasonMultiplier=1}){
 const base=wildBase*1.5*(islands?2:1),count=t=>Math.max(0,Math.min(2,+parents[t]||0)),p={};
 p.shiny=base+count('shiny')/128;p.umbral=base/3+count('umbral')/384;p.prismana=base/8+count('prismana')/1024;
 p.perfect=(perfectBase+count('perfect')/48)*(knot?3:1);p.alpha=count('alpha')/64;p.costume=costume;
 p.spectral=spectral?(base/8+count('spectral')/1024)/1.25:0;
 p.midnight=midnight?(base/8+count('midnight')/1024)/1.25:0;
 p.mirage=mirage&&count('mirage')?wildBase/10*count('mirage'):0;
 p.gilded=count('gilded')?(base/8+count('gilded')/1024)/2:0;
 p.glitched=glitchedUnlocked?(base/8+count('glitched')/1024)/6:0;
 p.shiny*=lookMultiplier;for(const t of ['umbral','prismana','gilded','glitched'])p[t]*=lookMultiplier*crystalMultiplier;
 p.spectral*=lookMultiplier*crystalMultiplier*seasonMultiplier;p.midnight*=lookMultiplier*crystalMultiplier*seasonMultiplier;
 for(const t of Object.keys(p))p[t]=clampProbability(p[t]);
 // The client picks the first successful eligible seasonal layer: Spectral precedes Mirage.
 const mirageRoll=p.mirage;p.mirage*=1-p.spectral;p.midnight*=(1-p.spectral)*(1-mirageRoll);return p;
}
function currentOddsState(level){
 const st=legacyOddsState(level),s=st.source,rank=+valueOf('#odds-rank',0),charm=level??+valueOf('#odds-charm',0),r=D.odds.wildByRankCharm.find(r=>r.rankId===rank&&r.charmLevel===charm);
 const unlocked=valueOf('#glitch-unlocked','false')==='true';
 if(s==='daycare'){
  const parents=Object.fromEntries(PARENT_TRAITS.map(t=>[t,+valueOf('#parents-'+t,0)]));
  st.p=breedingVariantOdds({wildBase:r.marginal.shiny.probability,perfectBase:r.marginal.perfect.probability,parents,islands:valueOf('#parents-islands')==='true',knot:valueOf('#parents-knot')==='true',spectral:spectralActive(),mirage:valueOf('#mirage-active','true')!=='false',midnight:valueOf('#midnight-active')==='true',glitchedUnlocked:unlocked,costume:+valueOf('#parents-costume',0),lookMultiplier:+valueOf('#event-shiny',1),crystalMultiplier:+valueOf('#event-crystal',1),seasonMultiplier:+valueOf('#event-season',1)});
 }else{
  st.p.mirage=s==='safari'&&valueOf('#mirage-active','true')==='true'?st.p.prismana*(8/30):0;
  const eligible=['wild','safari','costume','gift','tower','prize','costumeoutbreak','guest'].includes(s);
  st.p.glitched=eligible&&unlocked?st.p.prismana/6:0;
  if(s==='safari')st.p.mirage*=1-st.p.spectral;
  st.p.midnight=eligible&&valueOf('#midnight-active')==='true'?st.p.prismana/1.25:0;
  const a=+valueOf('#event-shiny',1),b=+valueOf('#event-crystal',1),c=+valueOf('#event-season',1);
  st.p.shiny*=a;for(const t of ['umbral','prismana','gilded','glitched'])st.p[t]*=a*b;st.p.spectral*=a*b*c;st.p.midnight*=a*b*c*(1-st.p.spectral-st.p.mirage);
 }
 if(valueOf('#mirage-active','true')==='false')st.p.mirage=0;
 if(valueOf('#odds-gilded')==='off')st.p.gilded=0;
 st.p=Object.fromEntries(VARIANT_TRAITS.map(t=>[t,clampProbability(st.p[t])]));
 if(s==='daycare'){
 st.baseGlitched=breedingVariantOdds({wildBase:r.marginal.shiny.probability,perfectBase:r.marginal.perfect.probability,parents:{glitched:+valueOf('#parents-glitched',0)},islands:valueOf('#parents-islands')==='true',glitchedUnlocked:true,lookMultiplier:+valueOf('#event-shiny',1),crystalMultiplier:+valueOf('#event-crystal',1)}).glitched;
 if(typeof breedingCurrentFacts!=='undefined'&&breedingCurrentFacts?.ok&&document.querySelector('#breeding-builders')){st.familyStates=breedingCurrentFacts.babies.map(b=>({...babyVariantState(b,st),share:b.share}));for(const t of VARIANT_TRAITS)st.p[t]=st.familyStates.reduce((n,f)=>n+f.share*f.p[t],0);}
 }st.gildedRoll=st.p.gilded;return st;
}
// Midnight is suppressed when Gilded or Glitched succeeds, rather than rerolled.
function variantPatternChance(st,traits,chosen){
 if(st.familyStates)return st.familyStates.reduce((n,f)=>n+f.share*variantPatternChance(f,traits,chosen),0);
 const p=st.p,older=['shiny','umbral','prismana'],selected=older.filter(t=>chosen.includes(t));let chance=1;
 if(st.exclusive)chance=selected.length>1?0:selected.length?p[selected[0]]:Math.max(0,1-older.reduce((n,t)=>n+p[t],0));
 else for(const t of older)if(traits.includes(t))chance*=chosen.includes(t)?p[t]:1-p[t];
 const seasonal=['spectral','mirage','midnight'];
 for(const t of traits.filter(t=>!older.includes(t)&&!seasonal.includes(t)&&!['gilded','glitched'].includes(t)))chance*=chosen.includes(t)?(p[t]||0):1-(p[t]||0);
 let joint=0;
 for(const gilded of [false,true])for(const glitched of [false,true]){
  if(traits.includes('gilded')&&chosen.includes('gilded')!==gilded||traits.includes('glitched')&&chosen.includes('glitched')!==glitched)continue;
  const weight=(gilded?(p.gilded||0):1-(p.gilded||0))*(glitched?(p.glitched||0):1-(p.glitched||0));
  const midnight=gilded||glitched?0:(p.midnight||0),options=[['spectral',p.spectral||0],['mirage',p.mirage||0],['midnight',midnight],['',Math.max(0,1-(p.spectral||0)-(p.mirage||0)-midnight)]];
  joint+=weight*options.filter(([season])=>seasonal.every(t=>!traits.includes(t)||chosen.includes(t)===(season===t))).reduce((n,[,v])=>n+v,0);
 }
 return Math.max(0,chance*joint);
}
function variantMarginal(st,trait){return variantPatternChance(st,[trait],[trait]);}
function normalizeParentTraits(p,preferred=''){
 const seasons=['spectral','mirage','midnight'],keep=seasons.includes(preferred)&&p[preferred]?preferred:['midnight','mirage','spectral'].find(t=>p[t]);
 for(const t of seasons)p[t]=t===keep;
 if(p.midnight&&(p.gilded||p.glitched)){if(['gilded','glitched'].includes(preferred))p.midnight=false;else p.gilded=p.glitched=false;}
 return p;
}
function variantControls(){return `<div class="filters"><label>Glitched requirement unlocked<select id="glitch-unlocked"><option value="false">No — locked or not eligible</option><option value="true">Yes — unlocked and eligible</option></select></label><label>Midnight availability<select id="midnight-active"><option value="false">Inactive / roll not eligible</option><option value="true">Active and eligible server roll</option></select></label><label>Mirage availability<select id="mirage-active"><option value="true">Active Safari / inherited from Mirage parent</option><option value="false">Inactive / not eligible</option></select></label><label>Live Shiny event multiplier<input id="event-shiny" type="number" min="1" max="100" step="0.1" value="1"></label><label>Live crystal multiplier<input id="event-crystal" type="number" min="1" max="100" step="0.1" value="1"></label><label>Live seasonal multiplier<input id="event-season" type="number" min="1" max="100" step="0.1" value="1"></label></div><p class="small-note">Use the game’s current My odds and event display for eligibility and multipliers. Glitched needs the baby’s family unlocked (normally 10,000 sightings), an eligible online roll, and the client’s 10-minute unlock delay. A Glitched parent adds a bonus; it does not bypass the unlock. For mixed families, set the per-baby eligibility below. Spectral, Mirage and Midnight occupy one slot and cannot occur together. Midnight requires an active eligible event roll, including in Day Care; a Midnight parent adds a bonus but does not unlock the event. Midnight cannot coexist with Gilded or Glitched. Mirage requires a Mirage parent in Day Care; its inherited chance does not receive the different-islands or live crystal/seasonal bonus.</p>`;}
const babyGlitchEligibility=new Map();
function babyVariantState(b,st){const p={...st.p,costume:b.costume?1:0};const allowed=babyGlitchEligibility.get(b.slug)??(valueOf('#glitch-unlocked')==='true');if(!allowed)p.glitched=0;else if(st.baseGlitched!=null)p.glitched=st.baseGlitched;else if(!p.glitched){const rank=+valueOf('#odds-rank',0),c=+valueOf('#odds-charm',0),r=D.odds.wildByRankCharm.find(r=>r.rankId===rank&&r.charmLevel===c);p.glitched=breedingVariantOdds({wildBase:r.marginal.shiny.probability,perfectBase:r.marginal.perfect.probability,parents:{glitched:+valueOf('#parents-glitched',0)},islands:valueOf('#parents-islands')==='true',glitchedUnlocked:true,lookMultiplier:+valueOf('#event-shiny',1),crystalMultiplier:+valueOf('#event-crystal',1)}).glitched;}const {familyStates,...rest}=st;return {...rest,p,gildedRoll:p.gilded};}
function constrainedVariantChance(st,def,exact,requirements=null){
 if(st.familyStates)return st.familyStates.reduce((n,f)=>n+f.share*constrainedVariantChance(f,def,exact,requirements),0);
 const constraints=new Map(def.requires.map(t=>[t,true]));if(exact)def.excludes.forEach(t=>constraints.set(t,false));
 for(const t of ['perfect','alpha','costume','spectral','mirage','midnight','gilded','glitched']){const v=requirements?requirements[t]:valueOf('#require-'+t);if(v!=='yes'&&v!=='no')continue;const required=v==='yes';if(constraints.has(t)&&constraints.get(t)!==required)return 0;constraints.set(t,required);}
 if(!st.exclusive)return variantPatternChance(st,[...constraints.keys()],[...constraints].filter(([,v])=>v).map(([t])=>t));
 let total=0;for(let mask=0;mask<2**VARIANT_TRAITS.length;mask++){const chosen=VARIANT_TRAITS.filter((t,i)=>mask&(1<<i));if([...constraints].every(([t,v])=>chosen.includes(t)===v))total+=variantPatternChance(st,VARIANT_TRAITS,chosen);}return total;
}
function filteredVariantChance(def,st){return constrainedVariantChance(st,def,valueOf('#odds-match')!=='inclusive');}
function currentLookChance(def,st){return st.source==='daycare'&&typeof breedingCurrentFacts!=='undefined'&&breedingCurrentFacts?.ok&&document.querySelector('#breeding-builders')?breedingCurrentFacts.babies.reduce((n,b)=>n+b.share*filteredVariantChance(def,babyVariantState(b,st)),0):filteredVariantChance(def,st);}
function costumeEligible(c,now=Date.now()){
 if(!c||c.once||c.boss||['gible-gamer','torchic-gamer','pikachu-gift','eevee-cosy','psyduck-lights','shuckle-gift'].includes(c.slug))return false;
 if(c.event==='newyear26')return now>=Date.parse('2026-12-27T00:00:00Z')&&now<Date.parse('2027-01-04T00:00:00Z');
 if(c.event==='winter26'){const early=c.slug.endsWith('-snow');const start=early?'2026-12-01T00:00:00Z':'2026-12-18T00:00:00Z';return now>=Date.parse(start)&&now<Date.parse('2027-01-01T00:00:00Z');}
 if(c.event==='golden_leaf')return now>=Date.parse('2026-11-18T00:00:00Z')&&now<Date.parse('2026-11-29T00:00:00Z');
 return !c.event&&now<Date.parse(D.breedingRules.costumeInheritance.endsAtUtc);
}
