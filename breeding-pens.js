'use strict';
const BREEDING_PEN_LIMIT=8;
let breedingPens=[],breedingActivePen=0,breedingPenBusy=false;
function breedingOddsMarkup(chance){
 if(!chance)return '<strong class="odds-number">Unavailable</strong><span class="odds-frequency">0% for these settings</span>';
 if(chance>=1)return '<strong class="odds-number">100%</strong><span class="odds-frequency">Guaranteed</span>';
 const pct=chance*100,text=pct<.000001?pct.toExponential(2):Number(pct.toPrecision(4)).toLocaleString('en-US',{maximumFractionDigits:10});
 return `<strong class="odds-number">${text}%</strong><span class="odds-frequency">≈ 1 in ${breedingCompact(1/chance)}</span><span class="odds-confidence">90% chance by ≈ ${breedingCompact(Math.ceil(Math.log(.1)/Math.log1p(-chance)))} eggs</span>`;
}
function breedingCompact(n){for(const [v,name] of [[1e12,'trillion'],[1e9,'billion'],[1e6,'million']])if(n>=v)return `${Number((n/v).toPrecision(3)).toLocaleString('en-US')} ${name}`;return Number(n.toPrecision(4)).toLocaleString('en-US',{maximumFractionDigits:3});}
function breedingPenFields(){return [...document.querySelectorAll('#content input[id],#content select[id]')].filter(e=>/^(breed-(?!pen|seen)|odds-|parents-|require-|event-|glitch-unlocked|mirage-active)/.test(e.id));}
function captureBreedingPen(){return {fields:Object.fromEntries(breedingPenFields().map(e=>[e.id,e.type==='checkbox'?e.checked:e.value])),families:Object.fromEntries(babyGlitchEligibility)};}
function cleanBreedingPen(p){
 if(!p||typeof p!=='object'||!p.fields||typeof p.fields!=='object')throw Error('Invalid pen settings.');
 const fields={};for(const [id,v] of Object.entries(p.fields)){if(id.length>80||!/^(breed-|odds-|parents-|require-|event-|glitch-unlocked|mirage-active)/.test(id))continue;if(typeof v==='boolean'||typeof v==='string'&&v.length<=120)fields[id]=v;}
 return {fields,families:Object.fromEntries(Object.entries(p.families||{}).filter(([k,v])=>D.breedingRules.species.some(p=>p.slug===k)&&typeof v==='boolean'))};
}
function saveActiveBreedingPen(){if(breedingPenBusy||!breedingPens.length||!$('#breeding-builders'))return;breedingPens[breedingActivePen]=captureBreedingPen();try{localStorage.setItem('tg-wiki-breeding-pens-v1',JSON.stringify({v:1,pens:breedingPens,active:breedingActivePen}));}catch{}renderBreedingPenTabs();renderAllBreedingPens();}
function renderBreedingPenTabs(){const el=$('#breed-pen-tabs');if(!el)return;el.innerHTML=breedingPens.map((p,i)=>`<button class="btn ${i===breedingActivePen?'':'secondary'}" data-pen-index="${i}" aria-pressed="${i===breedingActivePen}"><span>Pen ${i+1}</span><small>${esc(p.fields['breed-mon-0']||'Parent 1')} + ${esc(p.fields['breed-mon-1']||'Parent 2')}</small></button>`).join('');el.querySelectorAll('[data-pen-index]').forEach(b=>b.onclick=()=>switchBreedingPen(+b.dataset.penIndex));$('#breed-add-pen').disabled=breedingPens.length>=BREEDING_PEN_LIMIT;$('#breed-remove-pen').disabled=breedingPens.length===1;}
function applyBreedingPen(p){
 breedingPenBusy=true;try{babyGlitchEligibility.clear();for(const [k,v] of Object.entries(p.families))babyGlitchEligibility.set(k,v);
 const apply=(id,v)=>{const e=document.getElementById(id);if(!e)return;if(e.type==='checkbox'){e.checked=v===true;return;}if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===v))return;if(e.type==='number'&&(!Number.isFinite(+v)||e.min!==''&&+v<+e.min||e.max!==''&&+v>+e.max))return;e.value=String(v);};
 for(const [id,v] of Object.entries(p.fields))if(!id.startsWith('breed-costume-'))apply(id,v);
 // Species changes rebuild their costume options before restoring the selected costumes.
 [0,1].forEach(i=>readBreedingParent(i));for(const [id,v] of Object.entries(p.fields))if(id.startsWith('breed-costume-'))apply(id,v);
 [0,1].forEach(i=>{if($('#breed-mirage-'+i).checked)$('#breed-spectral-'+i).checked=false;});syncBreeding();
 }finally{breedingPenBusy=false;}renderBreedingPenTabs();renderAllBreedingPens();
}
function switchBreedingPen(index){if(index<0||index>=breedingPens.length)return;saveActiveBreedingPen();breedingActivePen=index;applyBreedingPen(breedingPens[index]);saveActiveBreedingPen();}
const BREEDING_SHARE_FIELDS=[...[0,1].flatMap(i=>['mon','costume','island','nature','item',...PARENT_TRAITS,'forged-shiny','forged-umbral','forged-prismana'].map(k=>`breed-${k}-${i}`)),...['origin-bonus','warmer','nanny'].map(k=>'breed-'+k),...['source','rank','charm','season','gilded','match','target'].map(k=>'odds-'+k),...PARENT_TRAITS.map(k=>'parents-'+k),...['islands','knot','costume'].map(k=>'parents-'+k),...['perfect','alpha','costume','spectral','mirage','gilded','glitched'].map(k=>'require-'+k),...['shiny','crystal','season'].map(k=>'event-'+k),'glitch-unlocked','mirage-active'];
function encodeBreedingPens(pens){const compact={v:2,p:pens.map(p=>[BREEDING_SHARE_FIELDS.map(k=>p.fields[k]??null),p.families])};return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(compact)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function decodeBreedingPens(encoded){if(encoded.length>100000)throw Error('Pen link is too large.');let parsed=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(parsed.v===2&&Array.isArray(parsed.p))parsed={v:1,pens:parsed.p.map(p=>{if(!Array.isArray(p)||!Array.isArray(p[0]))throw Error('Invalid pen settings.');return {fields:Object.fromEntries(p[0].slice(0,BREEDING_SHARE_FIELDS.length).flatMap((v,i)=>v===null?[]:[[BREEDING_SHARE_FIELDS[i],v]])),families:p[1]};})};if(parsed.v!==1||!Array.isArray(parsed.pens)||!parsed.pens.length||parsed.pens.length>BREEDING_PEN_LIMIT)throw Error('Unsupported pen link.');return parsed.pens.map(cleanBreedingPen);}
function breedingPensURL(){saveActiveBreedingPen();return `${location.origin}${location.pathname}#/breeding/${encodeBreedingPens(breedingPens)}`;}
function setupBreedingPens(){
 syncBreeding();const initial=captureBreedingPen();let notice='';
 try{const encoded=location.hash.split('/')[2];if(encoded){breedingPens=decodeBreedingPens(encoded);breedingActivePen=0;notice='Shared pens loaded. Changes stay on this device until you share a new link.';}else{const saved=JSON.parse(localStorage.getItem('tg-wiki-breeding-pens-v1')||'null');if(saved?.v===1&&Array.isArray(saved.pens)&&saved.pens.length&&saved.pens.length<=BREEDING_PEN_LIMIT){breedingPens=saved.pens.map(cleanBreedingPen);breedingActivePen=Math.min(saved.active||0,breedingPens.length-1);}else{breedingPens=[initial];breedingActivePen=0;}}}catch{breedingPens=[initial];breedingActivePen=0;notice='That saved/share setup could not be loaded. A fresh example is ready.';}
 applyBreedingPen(breedingPens[breedingActivePen]);
 $('#breed-add-pen').onclick=()=>{saveActiveBreedingPen();if(breedingPens.length>=BREEDING_PEN_LIMIT)return;breedingPens.push(structuredClone(breedingPens[breedingActivePen]));breedingActivePen=breedingPens.length-1;applyBreedingPen(breedingPens[breedingActivePen]);saveActiveBreedingPen();$('#breed-pen-status').textContent='New pen copied from the previous pair. Change its parents to compare another pairing.';};
 $('#breed-remove-pen').onclick=()=>{if(breedingPens.length===1)return;breedingPens.splice(breedingActivePen,1);breedingActivePen=Math.min(breedingActivePen,breedingPens.length-1);applyBreedingPen(breedingPens[breedingActivePen]);saveActiveBreedingPen();};
 $('#breed-share-pens').onclick=async()=>{const url=breedingPensURL();try{await navigator.clipboard.writeText(url);$('#breed-pen-status').textContent='Link copied: all pens, parents, filters and family unlocks. Use Preview / download image to attach the actual PNG in chat.';}catch{$('#breed-pen-status').textContent='Copy this link: '+url;}};
 $('#breed-export-pens').onclick=()=>exportBreedingPens(false);
 const share=document.createElement('button');share.className='btn secondary';share.id='breed-share-images';share.textContent='Share preview image';share.onclick=()=>exportBreedingPens(true);$('#breed-export-pens').after(share);
 $('#content').addEventListener('change',e=>{if(e.target.id==='glitch-unlocked'){babyGlitchEligibility.clear();updateOdds();}saveActiveBreedingPen();});$('#content').addEventListener('input',saveActiveBreedingPen);
 if(notice)$('#breed-pen-status').textContent=notice;
}
function breedingSheetLayout(count,headerHeight=490){
 let best;for(let cols=3;cols<=8;cols++){const rows=Math.max(1,Math.ceil(count/cols)),width=60+cols*350,height=headerHeight+rows*240+44,score=Math.abs(Math.log(height/width));if(!best||score<best.score)best={cols,rows,width,height,score};}return best;
}
function breedingWrappedLines(ctx,text,maxWidth){
 const lines=[];let line='';for(const word of String(text).trim().split(/\s+/)){const next=line?line+' '+word:word;if(ctx.measureText(next).width<=maxWidth){line=next;continue;}if(line)lines.push(line);line='';for(const char of word){if(line&&ctx.measureText(line+char).width>maxWidth){lines.push(line);line='';}line+=char;}}if(line)lines.push(line);return lines;
}
async function breedingOutcomeSheet(b,st,penIndex){
 const defs=breedingPreviewDefinitions().filter(d=>babyLookChance(b,d,st)>0),required=['perfect','alpha'].filter(t=>valueOf('#require-'+t)==='yes'),p=mon(b.costume)||mon(b.slug),parents=[readBreedingParent(0),readBreedingParent(1)],canvas=document.createElement('canvas');
 const layout=breedingSheetLayout(defs.length),ctx=canvas.getContext('2d'),traits=p=>PARENT_TRAITS.filter(t=>p[t]).map(t=>nice(t)+(p.forged?.[t]?' (forged)':'')).join(', ')||'Normal';
 const header=[
  ['TALLGRASS · FAN WIKI / DAY CARE PLANNER','bold 16px system-ui','#b4d994',28],
  [`Pen ${penIndex+1} · ${p.name} · possible looks`,'bold 34px system-ui','#f1f3e9',44],
  [parents.map(p=>p.p.name).join(' + '),'18px system-ui','#f1f3e9',30],
  [`${num(b.share*100)}% species/costume outcome · Chances per egg, including selected filters`,'16px system-ui','#b5c2b7',28],
  ...parents.map((p,i)=>[`Parent ${i+1}: ${traits(p)}${p.costume?' · '+mon(p.costume)?.name:''}`,'16px system-ui','#b5c2b7',26]),
  [`Glitched family: ${babyVariantState(b,st).p.glitched?'unlocked / eligible':'locked / ineligible'} · ${$('#odds-rank').selectedOptions[0]?.textContent||''} · Charm ${valueOf('#odds-charm')}`,'16px system-ui','#b5c2b7',28],
  [`Required: ${['perfect','alpha','costume','spectral','mirage','gilded','glitched'].map(t=>[nice(t),valueOf('#require-'+t)]).filter(([,v])=>v!=='any').map(x=>x.join(' ')).join(', ')||'none'} · Exact look combinations`,'16px system-ui','#b5c2b7',28],
  ...parents.map((p,i)=>[`Parent ${i+1}: ${p.nature} · ${D.heldItems.find(h=>h.id===p.item)?.name||'No held item'} · ${D.regions.find(r=>r.id===p.island)?.name||'Origin not recorded'}`,'16px system-ui','#b5c2b7',26]),
  [`Island mode: ${valueOf('#breed-origin-bonus')} · Event boosts: Shiny ×${valueOf('#event-shiny')}, crystal ×${valueOf('#event-crystal')}, season ×${valueOf('#event-season')}`,'16px system-ui','#b5c2b7',26],
  [`Season: ${valueOf('#odds-season')} · Mirage: ${valueOf('#mirage-active')} · Gilded: ${valueOf('#odds-gilded')}`,'16px system-ui','#b5c2b7',26],
  ['90% egg counts are statistical estimates, not guarantees. Live events/server eligibility may differ.','16px system-ui','#b5c2b7',28]
 ];
 let y=42;const lines=[];header.forEach(([text,font,color,lineHeight],i)=>{ctx.font=font;for(const textLine of breedingWrappedLines(ctx,text,layout.width-(i<3?350:84))){lines.push({text:textLine,font,color,y});y+=lineHeight;}});
 const gridTop=Math.max(180,y+12),logicalHeight=gridTop+layout.rows*240+54,ratio=Math.min(4/3,Math.sqrt(15000000/(layout.width*logicalHeight)));canvas.width=Math.ceil(layout.width*ratio);canvas.height=Math.ceil(logicalHeight*ratio);ctx.scale(ratio,ratio);ctx.fillStyle='#101e18';ctx.fillRect(0,0,layout.width,logicalHeight);
 for(const line of lines){ctx.font=line.font;ctx.fillStyle=line.color;ctx.fillText(line.text,42,line.y);}
 for(let i=0;i<parents.length;i++){const parent=parents[i],art=await breedingLookRaster(mon(parent.costume)||parent.p,PARENT_TRAITS.filter(t=>parent[t]));ctx.imageSmoothingEnabled=false;ctx.drawImage(art,layout.width-290+i*125,36,104,104);}
 const srcs=await Promise.all(defs.map(d=>breedingLookRaster(p,d.requires)));
 for(let i=0;i<defs.length;i++){
  const d=defs[i],chance=babyLookChance(b,d,st),x=30+i%layout.cols*350,y=gridTop+Math.floor(i/layout.cols)*240;ctx.fillStyle='#1b2e23';ctx.fillRect(x,y,334,226);ctx.strokeStyle=d.requires.includes('mirage')?'#568d84':d.requires.includes('shiny')?'#9e9655':'#38513f';ctx.strokeRect(x+.5,y+.5,333,225);
  ctx.imageSmoothingEnabled=false;ctx.save();if(d.requires.includes('umbral'))ctx.filter='grayscale(1) brightness(.65) sepia(.8) hue-rotate(220deg) saturate(3)';else if(d.requires.includes('prismana'))ctx.filter='grayscale(1) sepia(.5) saturate(4)';ctx.drawImage(srcs[i],x+123,y+8,88,88);ctx.restore();
  if(d.requires.includes('shiny')){ctx.fillStyle='#e2c56d';ctx.font='bold 18px system-ui';ctx.fillText('✦',x+110,y+30);}if(d.requires.includes('glitched')){ctx.fillStyle='#8cecbb';ctx.font='11px system-ui';ctx.fillText('GLITCHED',x+12,y+23);}
  ctx.textAlign='center';ctx.fillStyle='#f1f3e9';ctx.font='bold 14px system-ui';const title=breedingWrappedLines(ctx,d.label.replace(/ \+ /g,' · '),306);title.forEach((line,j)=>ctx.fillText(line,x+167,y+112+j*17));
  ctx.fillStyle='#c3d8a7';ctx.font='12px system-ui';ctx.fillText([...required.map(nice),b.costume?'Costume':''].filter(Boolean).join(' · '),x+167,y+153);
  ctx.fillStyle='#f1f3e9';ctx.font='bold 20px system-ui';ctx.fillText((chance*100<.000001?(chance*100).toExponential(2):Number((chance*100).toPrecision(4)))+'%',x+167,y+180);
  ctx.fillStyle='#b5c2b7';ctx.font='12px system-ui';ctx.fillText(`≈ 1 in ${breedingCompact(1/chance)}`,x+167,y+199);ctx.fillText(`90%: ≈ ${breedingCompact(Math.ceil(Math.log(.1)/Math.log1p(-chance)))} eggs`,x+167,y+216);ctx.textAlign='left';
 }
 ctx.fillStyle='#b5c2b7';ctx.font='14px system-ui';breedingWrappedLines(ctx,'dr4lera.github.io/tallgrass-wiki · 0.81.2 egg formula + seasonal palettes · Styled stack effects',layout.width-84).forEach((line,i)=>ctx.fillText(line,42,logicalHeight-30+i*17));
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Image export failed.')),'image/png'));
}
function breedingDownload(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
async function combineBreedingSheets(blobs){
 const images=await Promise.all(blobs.map(blob=>createImageBitmap(blob))),canvas=document.createElement('canvas');const cellWidth=Math.max(...images.map(im=>im.width)),cellHeight=Math.max(...images.map(im=>im.height));let cols=1;for(let c=2;c<=Math.min(2,images.length);c++)if(Math.abs(Math.log(cellHeight*Math.ceil(images.length/c)/(cellWidth*c)))<Math.abs(Math.log(cellHeight*Math.ceil(images.length/cols)/(cellWidth*cols))))cols=c;const rows=Math.ceil(images.length/cols),width=cellWidth*cols,height=cellHeight*rows,scale=Math.min(1,Math.sqrt(15000000/(width*height)));canvas.width=Math.floor(width*scale);canvas.height=Math.floor(height*scale);const ctx=canvas.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle='#101e18';ctx.fillRect(0,0,width,height);images.forEach((im,i)=>{ctx.drawImage(im,i%cols*cellWidth,Math.floor(i/cols)*cellHeight);im.close();});return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not compose the preview.')),'image/png'));
}
async function exportBreedingPens(share){
 const status=$('#breed-pen-status'),buttons=[$('#breed-export-pens'),$('#breed-share-images')];buttons.forEach(b=>b.disabled=true);saveActiveBreedingPen();const content=$('#content');content.inert=true;
 try{const st=oddsState();if(!breedingCurrentFacts?.ok)throw Error('Choose a compatible pair first.');const blobs=[];for(const b of breedingCurrentFacts.babies.filter(b=>breedingPreviewDefinitions().some(d=>babyLookChance(b,d,st)>0))){status.textContent=`Rendering ${mon(b.slug).name}: possible looks…`;blobs.push(await breedingOutcomeSheet(b,st,breedingActivePen));}if(!blobs.length)throw Error('No outcomes match the selected filters. Adjust required traits or eligibility.');const blob=await combineBreedingSheets(blobs),name=`tallgrass-pen-${breedingActivePen+1}-possible-outcomes.png`,url=breedingPensURL();
 document.getElementById('breeding-share-dialog')?.remove();const dialog=document.createElement('dialog');dialog.id='breeding-share-dialog';dialog.className='breeding-share-dialog';const imageURL=URL.createObjectURL(blob);dialog.innerHTML=`<div class="section-head"><div><span class="eyebrow">READY TO SHARE</span><h2>Pen ${breedingActivePen+1} · possible outcomes</h2></div><button class="btn secondary" data-close>Close</button></div><p>One PNG, every baby family and possible look combinations. Attach it in chat for an image preview.</p><a class="btn" download="${name}" href="${imageURL}">Download PNG image</a> <button class="btn secondary" data-copy-image>Copy image</button> <button class="btn secondary" data-native-share>Share image + link</button><p class="small-note" data-image-status>Pen links reopen the editable calculator. GitHub Pages cannot serve personalized social link images; share the PNG alongside the link.</p><p><a href="${imageURL}" target="_blank" rel="noopener">Open full-size image ↗</a></p><img class="breeding-export-preview" src="${imageURL}" alt="All baby outcomes with sprites and exact combination odds for pen ${breedingActivePen+1}">`;
 document.body.append(dialog);const nativeShare=dialog.querySelector('[data-native-share]'),file=new File([blob],name,{type:'image/png'});nativeShare.hidden=!navigator.canShare?.({files:[file]});nativeShare.onclick=async()=>{try{await navigator.share({title:'Tallgrass breeding pen',text:url,files:[file]});}catch(e){dialog.querySelector('[data-image-status]').textContent=e.name==='AbortError'?'Sharing cancelled.':'Use Download PNG image to attach this preview in chat.';}};dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{URL.revokeObjectURL(imageURL);dialog.remove();});dialog.querySelector('[data-copy-image]').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);dialog.querySelector('[data-image-status]').textContent='Image copied. Paste it into Discord or another chat.';}catch{dialog.querySelector('[data-image-status]').textContent='Image copying is unavailable here. Download PNG image, then attach it to your message.';}};dialog.showModal();status.textContent=`Preview ready: ${blobs.length} baby ${blobs.length===1?'family':'families'}, possible looks each, in one PNG.`;
 }catch(e){status.textContent=e.name==='AbortError'?'Sharing cancelled.':e.message;}finally{buttons.forEach(b=>b.disabled=false);content.inert=false;}
}
