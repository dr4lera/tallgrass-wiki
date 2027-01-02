'use strict';
let breedingCurrentFacts=null;
function costumeInheritanceActive(){return D.breedingRules.costumes.some(c=>costumeEligible(c));}
function breedingOptions(){
 const allowed=new Set(D.breedingRules.species.map(p=>p.slug));
 return D.species.filter(p=>allowed.has(p.slug));
}
function costumeOptions(slug,selected=''){
 return '<option value="">None</option>'+D.species.filter(p=>p.entryKind==='costume'&&p.base===slug).map(p=>`<option value="${p.slug}" ${p.slug===selected?'selected':''}>${esc(p.name)}</option>`).join('');
}
function natureOptions(selected='Hardy'){
 return D.natures.map(n=>`<option value="${esc(n.name)}" ${n.name===selected?'selected':''}>${esc(n.name)}</option>`).join('');
}
function parentCard(i,slug,costume='',alpha=false){
 return `<section class="article-section parent-card"><div class="parent-heading"><span class="card-icon">${i+1}</span><h2>Parent ${i+1}</h2></div><label class="builder-label">Pokémon<input id="breed-mon-${i}" list="breeding-options" value="${esc(mon(slug).name)}" autocomplete="off" aria-label="Parent ${i+1} Pokémon"></label><div id="breed-preview-${i}" class="parent-preview"></div><div class="trait-choices">${PARENT_TRAITS.map(t=>`<label title="${t==='perfect'?'Use the game’s Perfect badge; high IVs alone do not add the parent bonus.':nice(t)}"><input id="breed-${t}-${i}" type="checkbox" ${t==='alpha'&&alpha?'checked':''}>${nice(t)}</label>`).join('')}</div><div class="forged-parent"><span>Which looks above were forged at the Altar? Forged looks add no egg bonus.</span><div class="trait-choices">${['shiny','umbral','prismana'].map(t=>`<label><input type="checkbox" id="breed-forged-${t}-${i}">${nice(t)} forged</label>`).join('')}</div></div><div class="filters"><label>Costume<select id="breed-costume-${i}" data-species="${slug}">${costumeOptions(slug,costume)}</select></label><label>Caught on<select id="breed-island-${i}"><option value="missing">Not recorded</option><option value="safari">Safari Zone</option>${D.regions.map(r=>`<option value="${r.id}" ${r.id==='town'?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label><label>Born nature<select id="breed-nature-${i}">${natureOptions()}</select></label><label>Held item<select id="breed-item-${i}"><option value="">None</option>${D.heldItems.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label></div></section>`;
}
// Verified Tallgrass 0.83.9 _f(), bf(): Midnight uses the ordinary seasonal bonus.
// base: 1.25/1.5 for an eligible Nanny; 1.5/2 for an eligible Hearth warmer.
function breedingSupportSpeed(kind,{base=1,shiny=false,umbral=false,prismana=false,season='',glitched=false}={}){
 if(base<=1)return 1;
 const nanny=kind==='nanny',special=['spectral','mirage'].includes(season);
 const bonus=(shiny?(nanny ? .1 : .25):0)+(umbral?(nanny ? .15 : .35):0)+(prismana?(nanny ? .2 : .5):0)+(season?(special?(nanny ? .2 : .5):(nanny ? .15 : .35)):0)+(glitched?(nanny ? .2 : .5):0);
 return Math.round((nanny?Math.min(2,base+bonus):base+Math.min(1,bonus))*100)/100;
}
function breedingSpeedValues(kind){
 const bases=kind==='nanny'?[1.25,1.5]:[1.5,2],values=new Set([1]);
 for(const base of bases)for(let mask=0;mask<8;mask++)for(const season of ['', 'spectral','mirage','midnight'])for(const glitched of [false,true]){
  if(season==='midnight'&&glitched)continue;
  values.add(breedingSupportSpeed(kind,{base,shiny:!!(mask&1),umbral:!!(mask&2),prismana:!!(mask&4),season,glitched}));
 }
 return [...values].sort((a,b)=>a-b);
}
function breedingSpeedOptions(kind){return breedingSpeedValues(kind).map(v=>`<option value="${v}">${v===1?(kind==='nanny'?'No Nanny':'No warmer'):kind==='nanny'?'Nanny':'Hearth'} · ×${v}</option>`).join('');}
function breedingBuilderUI(){
 return `<div id="breeding-builders"><section class="article-section pen-manager"><div class="section-head"><div><span class="eyebrow">Your Day Care planner</span><h2>Breeding pens</h2></div><button class="btn" id="breed-add-pen">+ Add another pen</button></div><div id="breed-pen-tabs" class="button-row" aria-label="Breeding pens"></div><div class="button-row"><button class="btn secondary" id="breed-share-pens">Copy pen share link</button><button class="btn secondary" id="breed-export-pens">Preview / download image</button><button class="btn secondary" id="breed-remove-pen">Remove this pen</button></div><p id="breed-pen-status" class="small-note" role="status">Up to five pens. Each keeps its own parents, eligibility and odds settings. One preview image includes every possible baby family and look in the selected pen. Zero-chance outcomes are hidden.</p></section><section id="breeding-all-pens" class="article-section"></section><div class="note-band"><div><h3>Your parents, your egg odds</h3><p>Starts with an example: Ghost-sheet Charmander + Alpha Charizard. Change both cards to match your pair. These are ordinary gameplay probabilities, not a forecast for a particular egg. Old event costumes may be selected for display without currently being inheritable. Gamer Gible and Gamer Torchic eggs use a separate tag-gated roll: 1 in 100, or 1 in 50 with a matching Gamer parent. Live server settings remain authoritative.</p></div></div><datalist id="breeding-options">${breedingOptions().map(p=>`<option value="${esc(p.name)}">#${p.number} · ${p.types.map(nice).join(' / ')}</option>`).join('')}</datalist><div class="button-row variation-controls"><button class="btn secondary" data-breed-preset="costume">Costume + Alpha example</button><button class="btn secondary" data-breed-preset="ditto">Shiny Ditto example</button><button class="btn secondary" data-breed-preset="plain">Ordinary pair</button><button class="btn secondary" data-breed-preset="gilded">Gilded parents example</button></div><div class="details-grid">${parentCard(0,'charmander','charmander-ghost')}${parentCard(1,'charizard','',true)}</div><div class="filters variation-controls"><label>Different catch islands<select id="breed-origin-bonus"><option value="auto">Use parents’ Caught on islands</option><option value="true">True · ×2 base look odds</option><option value="false">False · no island bonus</option></select></label><label>TG Discord server tag<select id="breed-server-tag"><option value="false">Not wearing tag</option><option value="true">Wearing TG server tag</option></select></label><label>Egg warming<select id="breed-warmer">${breedingSpeedOptions('hearth')}</select></label><label>Nanny laying speed<select id="breed-nanny">${breedingSpeedOptions('nanny')}</select></label></div><p class="small-note">Use the game’s Perfect badge for the Perfect checkbox. Gender, level and language do not change pairing or trait chances. Set each parent’s born nature; an Everstone passes that nature, not a Mint’s battle nature. Bottle Cap training is not the Perfect trait. If both parents hold Everstones, one holder is chosen at random for each egg. Catch islands are the parents’ recorded origins. Warmers do not stack. Nanny speed is capped at ×2: the base is ×1.25 (Happiny, Chansey, Togepi or Togetic) or ×1.5 (Blissey or Togekiss), plus Shiny +0.1, Void +0.15, Prismatic +0.2, Spectral/Mirage +0.2, Midnight +0.15 and Glitched +0.2. Hearth starts at ×1.5 for a Fire type or ×2 for a warming ability, with Shiny +0.25, Void +0.35, Prismatic +0.5, Spectral/Mirage +0.5, Midnight +0.35 and Glitched +0.5. The total Hearth look bonus is capped at +1. Gilded, Alpha and Perfect add no warming or Nanny speed bonus.</p><div id="breeding-pair" aria-live="polite"></div></div>`;
}
function readBreedingParent(i){
 const q=$('#breed-mon-'+i).value.trim().toLowerCase();
 const p=breedingOptions().find(p=>p.slug===q||p.name.toLowerCase()===q);
 if(!p)return null;
 const costume=$('#breed-costume-'+i);
 if(costume.dataset.species!==p.slug){costume.innerHTML=costumeOptions(p.slug);costume.dataset.species=p.slug;}
 return normalizeParentTraits({p,forged:Object.fromEntries(['shiny','umbral','prismana'].map(t=>[t,$(`#breed-forged-${t}-${i}`).checked])),costume:costume.value,island:$('#breed-island-'+i).value,item:$('#breed-item-'+i).value,nature:$('#breed-nature-'+i).value,...Object.fromEntries(PARENT_TRAITS.map(t=>[t,$(`#breed-${t}-${i}`).checked]))});
}
function breedingIslandBonus(parents,mode){
 return mode==='auto'?parents[0].island!==parents[1].island:mode==='true';
}
function natureInheritance(a,b){
 const holders=[a,b].filter(p=>p.item==='everstone');
 const names=[...new Set(holders.map(p=>p.nature))];
 if(!names.length)return {kind:'none',text:'No Everstone guarantee is selected; the builder does not assign a parent nature to the baby.'};
 if(names.length===1)return {kind:'guaranteed',text:`Guaranteed baby nature: ${names[0]} (Everstone).`};
 return {kind:'conflict',text:`Both parents hold Everstones with different natures (${names.join(' / ')}). The game chooses an Everstone holder at random for each egg.`};
}
function inheritedBabyCostume(slug,babySlug){
 const seen=new Set();
 while(slug&&!seen.has(slug)){
  seen.add(slug);
  const c=D.breedingRules.costumes.find(c=>c.slug===slug);
  if(!c||!costumeEligible(c))return null;
  if(c.base===babySlug)return c.slug;
  slug=D.breedingRules.costumes.find(c=>costumeEligible(c)&&c.evolvesTo===slug)?.slug;
 }
 return null;
}
function pairFacts(a,b,{serverTag=false,now=Date.now()}={}){
 const map=new Map(D.breedingRules.species.map(p=>[p.slug,p]));
 const ra=map.get(a.p.slug),rb=map.get(b.p.slug);
 if(!ra||!rb)return {ok:false,reason:'No current breeding-family record for this selection.'};
 if(!ra.canBreed||!rb.canBreed)return {ok:false,reason:'A Legendary or Mythical evolution family cannot breed in this version of Tallgrass.'};
 const da=a.p.slug==='ditto',db=b.p.slug==='ditto';
 if(da&&db)return {ok:false,reason:'Ditto + Ditto cannot produce eggs.'};
 const same=ra.babySlug===rb.babySlug,shared=a.p.types.filter(t=>b.p.types.includes(t));
 if(!da&&!db&&!same&&!shared.length)return {ok:false,reason:'These parents share neither an evolution family nor a type, and neither is Ditto.'};
 const roots=da?[rb.babySlug]:db?[ra.babySlug]:same?[ra.babySlug]:[ra.babySlug,rb.babySlug];
 const activeCostumes=D.breedingRules.costumes.filter(c=>costumeEligible(c));
 const eventOrder=['golden_leaf','winter26','newyear26','halloween'];
 const eventActive=costumeInheritanceActive();
 const dressed=[a,b].filter(p=>{const c=D.breedingRules.costumes.find(c=>c.slug===p.costume);return c&&!c.once&&!c.boss&&!['pikachu-gift','eevee-cosy','psyduck-lights','shuckle-gift'].includes(c.slug)}).length;
 let babies=roots.flatMap(slug=>{const fits=eventOrder.map(event=>[...new Set([a,b].filter(p=>activeCostumes.some(c=>c.slug===p.costume&&(c.event||'halloween')===event)).map(p=>inheritedBabyCostume(p.costume,slug)).filter(Boolean))]).find(matches=>matches.length)||[];const chance=fits.length?(dressed>=2?1:.5):0;return [...fits.map(costume=>({slug,share:chance/roots.length/fits.length,costume})),...chance<1?[{slug,share:(1-chance)/roots.length,costume:null}]:[]];});
 // Gamer looks roll only for their own baby family and the selected tag eligibility.
 babies=babies.flatMap(baby=>{const gamer=D.breedingRules.gamerCostumes?.find(g=>g.base===baby.slug);if(baby.costume||!serverTag||!gamer||now<Date.parse(gamer.startsAtUtc))return [baby];const denominator=[a,b].some(p=>p.costume===gamer.slug)?Math.min(gamer.breedDenominator,gamer.parentDenominator):gamer.breedDenominator;return [{...baby,share:baby.share/denominator,costume:gamer.slug},{...baby,share:baby.share*(1-1/denominator)}];});
 return {ok:true,encounters:same&&!da&&!db?D.breedingRules.production.sameFamilyEncountersPerEgg:D.breedingRules.production.normalEncountersPerEgg,babies,costume:babies.reduce((n,b)=>n+(b.costume?b.share:0),0),eventActive,nature:natureInheritance(a,b),reason:da||db?'Ditto follows the other parent’s family.':same?'Same-family pair.':`Shared type: ${shared.map(nice).join(' / ')}. Each parent family is equally likely; costumes then roll within that family.`};
}
function syncBreeding(){
 const parents=[readBreedingParent(0),readBreedingParent(1)];
 parents.forEach((p,i)=>{$('#breed-preview-'+i).innerHTML=p?`${babySprite({slug:p.p.slug,costume:p.costume},['shiny','umbral','prismana','spectral','mirage','midnight','gilded','glitched','alpha'].filter(t=>p[t]))}<div><h3>${esc(mon(p.costume)?.name||p.p.name)}</h3>${types(p.p.types)}</div>`:'<p>Choose a Pokémon from the list, or enter its full name.</p>';});
 const facts=parents.every(Boolean)?pairFacts(...parents,{serverTag:valueOf('#breed-server-tag','false')==='true'}):{ok:false,reason:'Choose a valid Pokémon for each parent to calculate an egg.'};breedingCurrentFacts=facts;
 $('#breeding-pair').innerHTML=facts.ok?`<section class="article-section"><h2>Compatible pair</h2><label class="glitch-unlock"><input type="checkbox" id="breed-seen-all" ${facts.babies.every(b=>babyGlitchEligibility.get(b.slug)??(valueOf('#glitch-unlocked')==='true'))?'checked':''}><span><strong>Glitched · Seen all 10,000 requirement unlocked</strong><small>Enable for all baby families in this pen. Requires the family’s 10,000 sightings unlock, eligible online rolls and the 10-minute unlock delay. This enables a chance, never a guaranteed hatch. Individual family overrides are below.</small></span></label><p>${esc(facts.reason)} Base production: one egg per ${facts.encounters} wild encounters, while the basket has room (before Nanny or live Hatch Rush speed bonuses). With the selected Nanny, about ${Math.ceil(facts.encounters/(+$('#breed-nanny')?.value||1))} encounters per egg before live events. Babies hatch at level 5.</p><p class="meta"><span class="pill">${esc(facts.nature.text)}</span></p><div class="catalog-grid baby-grid">${facts.babies.map(b=>`<div class="entry-card"><h3>${esc(mon(b.slug)?.name||nice(b.slug))}</h3><span class="pill">${num(b.share*100)}% of eggs</span><p>${b.costume?esc(mon(b.costume).name)+' costume inherited.':'No inherited costume for this family.'}</p><p class="small-note">${esc(facts.nature.text)}</p><p class="small-note">Base egg warmth: ${D.breedingRules.species.find(p=>p.slug===b.slug)?.hatchEncounters||'—'} wild encounters. About ${Math.ceil((D.breedingRules.species.find(p=>p.slug===b.slug)?.hatchEncounters||0)/+$('#breed-warmer').value)} with this warmer, before warmth already gained.</p>${monLink(b.slug)}</div>`).join('')}</div><p class="small-note">${facts.eventActive?'Event costumes use their individual inheritance windows. One eligible costumed parent gives a 50% costume roll; two eligible costumed parents give 100%, with matching costumes selected for the baby’s family. Client defaults may be overridden by live event settings.':'No costume inheritance window is active in the documented client schedule. Check the in-game breeding calculator for live overrides.'} Costume odds below are across all eggs from this pair.</p></section>`:`<div class="note-band"><div><h3>This pair cannot produce an egg</h3><p>${esc(facts.reason)}</p></div></div>`;
 const unlock=$('#breed-seen-all');if(unlock)unlock.oninput=()=>{facts.babies.forEach(b=>babyGlitchEligibility.set(b.slug,unlock.checked));$('#glitch-unlocked').value=String(unlock.checked);updateOdds();saveActiveBreedingPen();};
 $('#odds-source').value='daycare';
 if(facts.ok){
  for(const t of PARENT_TRAITS)$('#parents-'+t).value=String(parents.filter(p=>p[t]&&!p.forged?.[t]).length);
  const islandChoice=$('#breed-origin-bonus')?.value||'auto';
  $('#parents-islands').value=String(breedingIslandBonus(parents,islandChoice));
  $('#parents-knot').value=String(parents.some(p=>p.item==='destiny_knot'));
  $('#parents-costume').value=String(facts.costume);
 }
 $('#breeding-pair').insertAdjacentHTML('beforeend','<div id="breeding-results"></div>');updateOdds();
 $('#odds-results').hidden=!facts.ok;$('#selected-odds').hidden=!facts.ok;
 $('#all-six').disabled=!facts.ok;
 const regionText=facts.ok?$('#parents-islands').value==='true'?'Different catch islands: ×2 to the base look chances.':'Same catch island: no extra island multiplier.':'';
 $('#breeding-pair').insertAdjacentHTML('beforeend',facts.ok?`<div class="meta pair-bonuses"><span class="pill">${regionText}</span><span class="pill">${parents.some(p=>p.item==='destiny_knot')?'Destiny Knot: ×3 Perfect chance; does not stack.':'No Destiny Knot bonus.'}</span><span class="pill">${esc(facts.nature.text)}</span></div>`:'');
}
function setupBreeding(){
 $('#breeding-builders').querySelectorAll('input,select').forEach(e=>e.addEventListener(e.tagName==='INPUT'?'input':'change',()=>{for(let i=0;i<2;i++){const p=Object.fromEntries(PARENT_TRAITS.map(t=>[t,$(`#breed-${t}-${i}`).checked]));normalizeParentTraits(p,e.id.replace('breed-','').replace('-'+i,''));for(const t of PARENT_TRAITS)$(`#breed-${t}-${i}`).checked=p[t];}syncBreeding();}));
 $('#breeding-builders').querySelectorAll('[data-breed-preset]').forEach(button=>button.onclick=()=>{
  for(let i=0;i<2;i++)for(const t of PARENT_TRAITS)$(`#breed-${t}-${i}`).checked=false;
  for(let i=0;i<2;i++)for(const t of ['shiny','umbral','prismana'])$(`#breed-forged-${t}-${i}`).checked=false;
  const preset=button.dataset.breedPreset;
  $('#breed-origin-bonus').value='auto';
  $('#breed-mon-0').value=preset==='ditto'?'Ditto':'Charmander';$('#breed-mon-1').value='Charizard';
  [0,1].forEach(i=>{$('#breed-costume-'+i).dataset.species='';$('#breed-island-'+i).value='town';$('#breed-item-'+i).value='';$('#breed-nature-'+i).value='Hardy';});
  syncBreeding();
  if(preset==='costume'){$('#breed-costume-0').value='charmander-ghost';$('#breed-alpha-1').checked=true;}
  if(preset==='ditto')$('#breed-shiny-0').checked=true;
  $('#require-gilded').value=preset==='gilded'?'yes':'any';
  if(preset==='gilded'){[0,1].forEach(i=>$('#breed-gilded-'+i).checked=true);$('#odds-gilded').value='active';$('#odds-target').value='normal';$('#odds-match').value='inclusive';}
  syncBreeding();
 });
 setupBreedingPens();
}
function zeroExplanation(trait,st){
 if(trait==='gilded'&&st.source==='safari')return 'Safari explicitly disables Gilded rolls, including during Golden Hour.';
 if(trait==='costume'&&st.source==='safari')return 'Select a costume target / voucher encounter to model its conditional look odds.';
 if(trait==='gilded')return st.source==='daycare'?'Select an eligible Gilded rollout and at least one Gilded parent in this pen.':'Choose the source-appropriate eligible rollout: early wild, or public Raid / Tower. Starter, gift and costume sources have no Gilded roll here.';
 if(st.p[trait]>0)return '';
 if(trait==='spectral')return st.source==='founder'?'The Founder reward fixes its traits.':'New Spectral rolls need an active Spooky season and an eligible server-issued roll. Use the season selector to preview the active-season chance.';
 if(trait==='alpha')return st.source==='daycare'?'Neither parent is Alpha. Each Alpha parent adds a 1-in-64 chance.':'This source does not roll Alpha. Alpha bosses can join after victory; Alpha parents can produce Alpha babies.';
 if(trait==='costume')return st.source==='daycare'?(!costumeInheritanceActive()?'No inheritance window is active for the selected event costume.':'No matching, currently inheritable event costume was selected for this baby family.'):'No costume is assigned by this source. Try a costume prize, Costume Egg, costume outbreak, guest, or eligible Halloween breeding.';
 if(st.source==='founder')return 'The Founder reward fixes its traits; it does not use ordinary starter rolls.';
 if(trait==='midnight')return 'Midnight requires an active eligible server event, including in Day Care. A Midnight parent adds a bonus; Gilded or Glitched suppresses Midnight.';
 if(trait==='mirage')return 'Day Care requires a Mirage parent; Safari requires an eligible active Mirage roll. Other sources need their own explicit eligibility.';
 if(trait==='glitched')return 'The resulting baby/target family must be unlocked and eligible, including the online-roll delay. A Glitched parent adds a bonus but does not bypass eligibility.';
 if(trait==='perfect')return 'No dedicated Perfect bonus roll for this source. This does not estimate naturally perfect IV spreads.';
 return 'Not rolled by this source.';
}
function babySprite(b,looks=[]){
 const p=mon(b.costume)||mon(b.slug),shiny=looks.includes('shiny');
 const src=shiny?(p.shinyImage||p.image):p.image;
 const rare=looks.includes('umbral')||looks.includes('prismana');
 const gold=looks.includes('gilded')&&typeof GILDED_SPRITES!=='undefined'?GILDED_SPRITES.positions[p.slug]:null;
 const season=looks.includes('midnight')?'midnight':looks.includes('mirage')?'mirage':looks.includes('spectral')?'spectral':'';
 const goldOnly=gold&&!season;
 const sprite=goldOnly?`<span class="gilded-frame" role="img" aria-label="${esc([...looks.map(nice),p.name].join(' '))}" style="display:block;width:100%;height:100%;background-image:url('gilded-atlas.png?v=20261105');background-repeat:no-repeat;background-size:${GILDED_SPRITES.cols*100}% ${GILDED_SPRITES.rows*100}%;background-position:${gold[0]/(GILDED_SPRITES.cols-1)*100}% ${gold[1]/(GILDED_SPRITES.rows-1)*100}%;image-rendering:pixelated"></span>`:`<img src="${src}" ${season?`data-breed-source="${src}" data-breed-season="${season}" data-breed-shiny="${shiny}"`:""} alt="${esc([...looks.map(nice),p.name].join(' '))}" loading="lazy">`;

 return src?`<div class="baby-sprite ${looks.includes('alpha')?'baby-alpha':''} ${shiny?'baby-shiny':''} ${looks.includes('umbral')?'baby-umbral':''} ${looks.includes('prismana')?'baby-prismana':''} ${looks.includes('spectral')?'baby-spectral':''} ${looks.includes('midnight')?'baby-midnight':''} ${looks.includes('gilded')?'baby-gilded':''} ${looks.includes('mirage')?'baby-mirage':''} ${looks.includes('glitched')?'baby-glitched':''}" style="--baby-mask:url('${src}')">${sprite}${looks.includes('alpha')?'<span class="baby-alpha-mark" aria-hidden="true">α</span>':''}${looks.includes('mirage')?'<span class="baby-heat" aria-hidden="true"></span>':''}${looks.includes('glitched')?'<span class="baby-glitch" aria-hidden="true"></span>':''}${rare?'<span class="baby-facets" aria-hidden="true"></span><span class="baby-sheen" aria-hidden="true"></span>':''}${looks.includes('prismana')?Array.from({length:4},(_,i)=>`<span class="baby-shard" style="--shard:${i}" aria-hidden="true"></span>`).join(''):''}${shiny?Array.from({length:3},(_,i)=>`<span class="baby-sparkle" style="--spark:${i}" aria-hidden="true">✦</span>`).join(''):''}</div>`:'<div class="baby-sprite">◇</div>';
}
function spectralPreviewDefinitions(){return D.odds.lookDefinitions.flatMap(d=>['','spectral','mirage','midnight'].map(season=>({...d,id:d.id+(season?'_'+season:''),label:[d.id==='normal'?'':d.label,nice(season)].filter(Boolean).join(' + ')||'Normal',requires:[...d.requires,...season?[season]:[]],excludes:[...d.excludes,...['spectral','mirage','midnight'].filter(t=>t!==season)]})));}
function breedingPreviewDefinitions(){return spectralPreviewDefinitions().flatMap(d=>[0,1,2,3,4,5,6,7].map(bits=>{const added=['gilded','glitched','alpha'].filter((t,i)=>bits&(1<<i));return {...d,id:d.id+'_'+bits,label:[d.label==='Normal'?'':d.label,...added.map(nice)].filter(Boolean).join(' + ')||'Normal',requires:[...d.requires,...added],excludes:[...d.excludes,...['gilded','glitched','alpha'].filter(t=>!added.includes(t))]}})).filter(d=>!d.requires.includes('midnight')||!d.requires.some(t=>['gilded','glitched'].includes(t)));}
function babyLookChance(b,def,st){return constrainedVariantChance(babyVariantState(b,st),def,true)*b.share;}

function renderBreedingResults(st){
 const el=$('#breeding-results'),facts=breedingCurrentFacts;
 if(!el||!facts?.ok){if(el)el.innerHTML='';return;}
 const open=new Map([...el.querySelectorAll('details')].map(d=>[d.dataset.baby,d.open]));
 const required=['perfect'].filter(t=>$('#require-'+t).value==='yes');
 el.innerHTML=`<section class="article-section baby-results"><div class="section-head"><h2>Possible baby Pokémon</h2><span class="pill">Level 5</span></div><p>The species and inherited costume are shown below. Rare looks still roll independently. Midnight, Mirage and Spectral previews use the checked 0.82.1 game palettes. Other stacked effects are illustrative; previews are not promised hatches.</p>${facts.babies.map(b=>{
  const p=mon(b.costume)||mon(b.slug);
  const preview=D.odds.lookDefinitions.find(d=>d.id===$('#odds-target').value);
  return `<article class="baby-outcome"><div class="baby-result-heading">${babySprite(b)}<div><span class="eyebrow">${num(b.share*100)}% species chance</span><h3>${esc(p.name)}</h3>${types(mon(b.slug).types)}<div class="related">${b.costume?'<span class="pill">Costume inherited</span>':''}<span class="pill">Hatches at Lv. 5</span></div></div></div><label class="builder-label">Glitched requirement unlocked for ${esc(mon(b.slug)?.name)} family<select data-baby-glitch="${b.slug}"><option value="false" ${!(babyGlitchEligibility.get(b.slug)??(valueOf('#glitch-unlocked')==='true'))?'selected':''}>No — locked or not eligible</option><option value="true" ${(babyGlitchEligibility.get(b.slug)??(valueOf('#glitch-unlocked')==='true'))?'selected':''}>Yes — unlocked and eligible</option></select></label><div class="baby-trait-chances">${PARENT_TRAITS.map(t=>`<div><span>${nice(t)}</span><strong>${probability(variantMarginal(babyVariantState(b,st),t))}</strong></div>`).join('')}</div><details data-baby="${b.slug}" ${open.get(b.slug)!==false?'open':''}><summary>Possible looks · ${breedingPreviewDefinitions().filter(d=>babyLookChance(b,d,st)>0).length} outcomes</summary><p class="small-note">Alpha and non-Alpha are separate outcomes, automatically included whenever possible. Only exact combinations with a nonzero chance for these parents and settings are shown. The chances below are per egg from this pair, including this baby’s species chance and your Perfect, Alpha, Gilded and Costume filters. Required bonus traits are marked with badges.</p><div class="baby-looks">${breedingPreviewDefinitions().filter(d=>babyLookChance(b,d,st)>0).map(d=>{
   const chance=babyLookChance(b,d,st);
   return `<div class="baby-look ${d.requires.map(t=>'look-'+t).join(' ')} ${d.requires.filter(t=>['shiny','umbral','prismana'].includes(t)).join('|')===preview.requires.join('|')?'chosen-look':''} ${chance===0?'unavailable-look':''}">${babySprite(b,[...d.requires,...required])}<h4>${esc(d.label)}</h4><div class="look-badges">${[...required,...d.requires.filter(t=>['gilded','alpha'].includes(t))].map(t=>`<span class="pill trait-badge trait-${t}">${nice(t)}</span>`).join('')}${b.costume?'<span class="pill">Costume</span>':''}</div><div class="baby-look-chance">${breedingOddsMarkup(chance)}${chance===0&&d.requires.includes('gilded')&&st.p.gilded===0?`<p>${esc(zeroExplanation('gilded',st))}</p>`:''}</div></div>`;
  }).join('')||'<p class="small-note">No looks match these filters. Check required traits and eligibility.</p>'}</div></details><div class="related">${monLink(b.costume||b.slug)}</div></article>`;
 }).join('')}<p class="small-note">Trait percentages above are within each baby family. Sprite previews use the game’s regular, shiny and costume artwork; Midnight, Mirage and Spectral use the checked 0.82.1 seasonal palettes; other stacked effects are illustrative. Spectral has a 10% Ghostly dodge outside Raids. Gilded inheritance requires a Gilded parent in this pen and an eligible server roll. Check live Gilded eligibility; choose Not active / ineligible to model an excluded roll. Each Gilded parent adds 1/2048 to the Gilded probability; different islands double only its egg base. Prismatic parents do not replace Gilded parents, and Destiny Knot only changes Perfect odds. The 208 valid look/Alpha patterns include Gilded combinations, including Gilded + Prismatic. Two Gilded parents add two parent bonuses; Gilded is a single trait on the baby, not a second stacked copy. The exact-pattern table also includes Perfect, Alpha and Costume.</p></section>`;
}

const renderBreedingResultsBase=renderBreedingResults;renderBreedingResults=function(st){renderBreedingResultsBase(st);const unlock=$('#breed-seen-all');if(unlock&&breedingCurrentFacts?.ok){const eligible=breedingCurrentFacts.babies.map(b=>babyGlitchEligibility.get(b.slug)??(valueOf('#glitch-unlocked')==='true'));unlock.checked=eligible.every(Boolean);unlock.indeterminate=eligible.some(Boolean)&&!unlock.checked;}if(typeof hydrateBreedingSprites==='function')hydrateBreedingSprites();document.querySelectorAll("[data-baby-glitch]").forEach(el=>el.onchange=()=>{babyGlitchEligibility.set(el.dataset.babyGlitch,el.value==="true");updateOdds();saveActiveBreedingPen();});};
