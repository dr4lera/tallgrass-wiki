const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const base=JSON.parse(fs.readFileSync('data.json')),updates=JSON.parse(fs.readFileSync('updates.json')),values={};
const els=new Map(),el=k=>{if(!els.has(k))els.set(k,{value:values[k]??'',checked:false,querySelectorAll:()=>[]});return els.get(k)};
const ctx=vm.createContext({document:{querySelector:el,querySelectorAll:()=>[]},console,Date,TextEncoder,TextDecoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),Uint8Array,Uint8ClampedArray});
for(const f of ['variants.js','breeding.js','breeding-pens.js','breeding-sprites.js','breeding-all-pens.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx);vm.runInContext(fs.readFileSync('app.js','utf8').split("$('#menu').onclick=")[0],ctx);ctx.data={...base,...updates};vm.runInContext('D=data',ctx);const run=s=>vm.runInContext(s,ctx);
for(const t of run('VARIANT_TRAITS'))el('#require-'+t).value='any';el('#glitch-unlocked').value='true';
// Optimized marginalization must equal full 2,048-pattern enumeration, including seasonal exclusions and all bonus filters.
let cases=0;const defs=run('breedingPreviewDefinitions()');
for(let n=0;n<8;n++){for(const t of ['perfect','alpha','costume','spectral','mirage','midnight','gilded','glitched'])el('#require-'+t).value=['any','yes','no'][(n+t.length)%3];ctx.state={p:{shiny:.17,umbral:.09,prismana:.03,perfect:.21,alpha:.18,costume:n%2,spectral:.04,mirage:.07,midnight:.09,gilded:.08,glitched:.06},exclusive:false};for(const def of defs){ctx.def=def;const fast=run('constrainedVariantChance(state,def,true)'),slow=run(`(()=>{let total=0;for(let mask=0;mask<2**VARIANT_TRAITS.length;mask++){const chosen=VARIANT_TRAITS.filter((t,i)=>mask&(1<<i));if(!def.requires.every(t=>chosen.includes(t))||def.excludes.some(t=>chosen.includes(t)))continue;if(['perfect','alpha','costume','spectral','mirage','midnight','gilded','glitched'].some(t=>valueOf('#require-'+t)==='yes'&&!chosen.includes(t)||valueOf('#require-'+t)==='no'&&chosen.includes(t)))continue;total+=variantPatternChance(state,VARIANT_TRAITS,chosen);}return total;})()`);assert(Math.abs(fast-slow)<1e-12);cases++;}}
ctx.pens=[{fields:{'breed-mon-0':'Flabébé','breed-shiny-0':true,'odds-charm':'15','require-alpha':'yes'},families:{flabebe:true}}];assert.equal(run('JSON.stringify(decodeBreedingPens(encodeBreedingPens(pens)))'),JSON.stringify(ctx.pens));assert.throws(()=>run("decodeBreedingPens('bad')"));assert.throws(()=>run('decodeBreedingPens(encodeBreedingPens(Array(6).fill(pens[0])))'));
assert(run('breedingOddsMarkup(1e-20)').includes('1.00e-18%'));assert(!run('breedingOddsMarkup(.999)').includes('1 in 2'));assert(run('breedingOddsMarkup(0)').includes('Unavailable'));
// A neutral solid interior becomes teal for Shiny Mirage, warm for normal Mirage; transparent pixels stay transparent.
ctx.pixels=new Uint8ClampedArray(7*7*4);for(let i=0;i<49;i++){ctx.pixels.set([120,120,120,255],i*4);}ctx.pixels[3]=0;const tinted=run("recolorBreedingPixels(new Uint8ClampedArray(pixels),7,7,'mirage',true)");assert.equal(tinted[3],0);const i=(3*7+3)*4;assert(tinted[i+1]>tinted[i]);assert(tinted[i+2]>tinted[i]);const warm=run("recolorBreedingPixels(new Uint8ClampedArray(pixels),7,7,'mirage',false)");assert(warm[i]>warm[i+1]);assert.equal(run('breedingPreviewDefinitions().length'),208);assert(run("babySprite({slug:'torchic'},['shiny','mirage']).includes('data-breed-season=\"mirage\"')"));
console.log(`PASS ${cases} fast-vs-exhaustive outcome cases; Unicode multi-pen link roundtrip, invalid/oversized links, tiny odds, 208 look/Alpha coverage and Shiny Mirage palette.`);
// Every outcome card stays inside the exported image, including a partial final row.
for(let count=1;count<=208;count++){ctx.count=count;const l=run('breedingSheetLayout(count)');for(let i=0;i<count;i++){assert(30+i%l.cols*350+334<l.width);assert(490+Math.floor(i/l.cols)*240+226<l.height);}assert(l.height/l.width<1.4);}
ctx.metrics={measureText:s=>({width:s.length*8})};for(const d of defs){ctx.label=d.label;const lines=run("breedingWrappedLines(metrics,label.replace(/ \\+ /g,' · '),306)");assert(lines.every(line=>line.length*8<=306));assert(lines.length<=2);}
ctx.long='Prismatic Shiny Mirage Glitched Ghost-sheet Charmander '.repeat(7);const wrapped=run('breedingWrappedLines(metrics,long,500)');assert(wrapped.every(line=>line.length*8<=500));assert.equal(wrapped.join(' '),ctx.long.trim());console.log('PASS all 208 image layout sizes, long stacked-look titles and wrapped parent settings stay within their bounds.');

assert(Math.abs(run('combinedPenVariantChance([.1,.2],[1,1])')-.28)<1e-12);assert.equal(run('combinedPenVariantChance([1,.5],[0,0])'),0);assert.equal(run('combinedPenVariantChance([1,.1],[1,10])'),1);assert(Math.abs(run('combinedPenVariantChance([.1,.2],[2,3])')-(1-.9**2*.8**3))<1e-12);assert(run('combinedPenVariantChance([1e-25],[1000000])')>0);
ctx.saved={eggs:1,fields:{'breed-mon-0':'Torchic','breed-mon-1':'Torchic','breed-mirage-0':true,'breed-shiny-0':true,'odds-rank':'0','odds-charm':'0','odds-season':'off','breed-island-0':'town','breed-island-1':'town','glitch-unlocked':'false'},families:{torchic:true}};
const model=run('breedingPenVariantModel(saved)');assert(model.ok);assert(model.state.familyStates[0].p.glitched>0);assert(model.state.familyStates[0].p.mirage>0);assert.equal(model.state.familyStates[0].p.spectral,0);ctx.saved.families.torchic=false;assert.equal(run('breedingPenVariantModel(saved).state.familyStates[0].p.glitched'),0);ctx.saved.fields['breed-mon-1']='Mewtwo';assert.equal(run('breedingPenVariantModel(saved).ok'),false);console.log('PASS combined multi-pen independent probabilities, egg exclusions, tiny chances, per-pen parent models and family unlocks.');

// Tallgrass 0.83.2 compares the parents' recorded origin directly.
ctx.saved.fields['breed-mon-1']='Torchic';
ctx.saved.fields['breed-island-0']='missing';
ctx.saved.fields['breed-island-1']='safari';
ctx.saved.fields['breed-umbral-0']=true;
const voidBase=run('D.odds.wildByRankCharm[0].marginal.shiny.probability')/2;
const penVoid=()=>run('breedingPenVariantModel(saved).state.familyStates[0].p.umbral');
assert(Math.abs(penVoid()-(2*voidBase+1/384))<1e-12);
ctx.saved.fields['breed-forged-umbral-0']=true;
assert(Math.abs(penVoid()-2*voidBase)<1e-12);
ctx.saved.fields['breed-island-1']='missing';
assert(Math.abs(penVoid()-voidBase)<1e-12);
ctx.saved.fields['breed-island-1']='town';
ctx.saved.fields['breed-origin-bonus']='false';
assert(Math.abs(penVoid()-voidBase)<1e-12);
ctx.saved.fields['midnight-active']='true';
const penMidnight=()=>run('breedingPenVariantModel(saved).state.familyStates[0].p.midnight');
const withMirage=penMidnight();
ctx.saved.fields['mirage-active']='false';
assert(penMidnight()>withMirage);

assert(!fs.readFileSync("breeding-all-pens.js","utf8").includes("data-pen-eggs"));

assert.equal(run('combinedPenVariantChance([1/64],[1])'),1/64);

assert.equal(run('decodeBreedingPens(encodeBreedingPens(Array(5).fill(pens[0]))).length'),5);assert.equal(run('BREEDING_PEN_LIMIT'),5);

assert.deepEqual(Array.from(run("breedingSpeedValues('nanny')")),[1,1.25,1.35,1.4,1.45,1.5,1.55,1.6,1.65,1.7,1.75,1.8,1.85,1.9,1.95,2]);assert.deepEqual(Array.from(run("breedingSpeedValues('hearth')")),[1,1.5,1.75,1.85,2,2.1,2.2,2.25,2.35,2.45,2.5,2.6,2.7,2.75,2.85,2.95,3]);console.log('PASS all 16 Nanny and 17 Hearth speed choices, including 1.95x.');

for(const t of ['perfect','alpha','costume','spectral','mirage','midnight','gilded','glitched'])el('#require-'+t).value='any';ctx.state={p:{shiny:.17,umbral:.09,prismana:.03,perfect:.21,alpha:1/64,costume:0,spectral:.04,mirage:.07,midnight:.09,gilded:.08,glitched:.06},exclusive:false};
const mass=run('breedingPreviewDefinitions().reduce((sum,d)=>sum+constrainedVariantChance(state,d,true),0)');assert(Math.abs(mass-1)<1e-12);const alphaMass=run("breedingPreviewDefinitions().filter(d=>d.requires.includes('alpha')).reduce((sum,d)=>sum+constrainedVariantChance(state,d,true),0)");assert(Math.abs(alphaMass-1/64)<1e-12);assert(run("babySprite({slug:'torchic'},['alpha','shiny']).includes('baby-alpha-mark')"));console.log('PASS automatic Alpha/non-Alpha outcome partition; all outcomes total 100%, Alpha outcomes total the inherited chance.');
