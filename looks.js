'use strict';
function legacyModelNote(kind){
 const name=kind==='forge'?'0.80.18 checked Forge defaults':'0.82.1 variant compatibility';
 return `<div class="note-band model-boundary"><div><h3>Model coverage: ${name}</h3><p>Forge only infuses Shiny, Void and Prismatic; Spectral, Mirage, Midnight, Glitched and Gilded targets are excluded. Alpha eligibility was updated. Defaults were checked against the installed client, but live server settings, target ownership and event requirements remain authoritative.</p><div class="related"><a href="#/guide/mirage">Mirage rules</a><a href="#/guide/glitched">Glitched rules</a><a href="#/guide/full-art-cards">Cards and costumes</a></div></div></div>`;
}
function rareLooksPage(){
 return intro('Collection','Build a rare-look stack','Choose cosmetic layers to see what counts together. This explorer describes combinations; it does not predict encounter counts.')+`<section class="article-section"><h2>Choose the layers</h2><div class="look-controls">${[['shiny','Shiny'],['umbral','Void'],['prismana','Prismatic'],['gilded','Gilded'],['glitched','Glitched']].map(([id,name])=>`<label class="look-toggle"><input type="checkbox" data-look="${id}" ${['shiny','umbral','prismana'].includes(id)?'checked':''}><span>${name}</span></label>`).join('')}<label class="look-season">Seasonal layer<select id="look-season"><option value="">None</option><option value="spectral">Spectral</option><option value="mirage">Mirage</option><option value="midnight">Midnight</option></select></label></div><label class="look-season">Preview Pokémon<select id="look-mon">${D.species.filter(p=>p.entryKind==='pokemon').map(p=>`<option value="${p.slug}">${esc(p.name)}</option>`).join('')}</select></label><div id="look-result" class="look-result" aria-live="polite"></div></section><section class="article-section"><h2>What the count means</h2><p>The five independent cosmetic layers plus one seasonal layer allow 104 valid descriptive combinations, including plain. Spectral, Mirage and Midnight occupy the same seasonal slot. These are descriptions, not 104 equally likely outcomes or a promise that every source can produce every combination.</p><p>Alpha, Perfect IVs, costumes, Full Art cards, Lucky status and Altar provenance are separate properties. Inspect the actual marks when agreeing on a trade.</p></section>`+related(['rare-variants','glitched','mirage','gilded','spectral','full-art-cards','odds-combinations']);
}
function describeRareLooks(traits,season){
 const labels={shiny:'Shiny',umbral:'Void',prismana:'Prismatic',gilded:'Gilded',glitched:'Glitched',spectral:'Spectral',mirage:'Mirage',midnight:'Midnight'};
 const layers=[...traits,...season?[season]:[]];
 return {count:layers.length,label:layers.map(t=>labels[t]).join(' + ')||'Plain · no selected rare looks'};
}
function setupRareLooks(){
 const update=()=>{
  const selected=[...document.querySelectorAll('[data-look]:checked')].map(e=>e.dataset.look),season=document.getElementById('look-season').value;
  if(season==='midnight'){for(const t of ['gilded','glitched']){const e=document.querySelector(`[data-look="${t}"]`);e.checked=false;e.disabled=true;}selected.splice(0,selected.length,...selected.filter(t=>!['gilded','glitched'].includes(t)));}else for(const t of ['gilded','glitched'])document.querySelector(`[data-look="${t}"]`).disabled=false;
  const model=describeRareLooks(selected,season);let tips=[];if(season==='midnight')tips.push('Midnight supports costumes and any Shiny/Void/Prismatic mix, but never Gilded or Glitched. New rolls need an active eligible server event; the client’s fallback date is not a release announcement.');
  if(selected.includes('glitched'))tips.push('Glitched needs an unlocked family: the documented threshold is 10,000 sightings of a species. The unlock permits a chance, not a guaranteed next find.');
  if(season==='mirage')tips.push('Mirage begins in the Safari Zone and can pass through the Day Care from Mirage parents. Two Mirage parents double the chance. Mirage trading is allowed under the later rules; the Altar still excludes it.');
  if(season==='spectral')tips.push('Spooky season has ended. Owned Spectrals remain; check the live Calendar for any new availability.');
  if(selected.includes('gilded'))tips.push('Gilded eligibility depends on the source. Altar marks and naturally found looks are tracked separately.');
  tips.push('A triple-or-higher stack is not a countdown. Source eligibility, boosts and each selected layer determine its odds.');
  document.getElementById('look-result').innerHTML=`<span class="eyebrow">${model.count>=3?'Triple-or-higher cosmetic stack':model.count===2?'Double cosmetic stack':'Cosmetic layers'}</span><h2>${esc(model.label)}</h2><p class="look-count">${model.count} cosmetic ${model.count===1?'variant':'variants'}</p>${babySprite({slug:document.getElementById('look-mon').value},[...selected,...season?[season]:[]])}<p class="small-note">Illustrative layered preview, using official artwork with styled variant effects.</p><ul>${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
  hydrateBreedingSprites(document.getElementById('look-result'));
 };
 document.querySelectorAll('[data-look],#look-season,#look-mon').forEach(e=>e.addEventListener('change',update));update();
}
