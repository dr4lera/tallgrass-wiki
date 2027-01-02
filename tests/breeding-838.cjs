const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const D=JSON.parse(fs.readFileSync('data.json','utf8'));
const elements=new Map(),element=id=>{
 if(!elements.has(id))elements.set(id,{value:'',checked:false,type:'text',tagName:'INPUT',options:[],dataset:{},querySelectorAll:()=>[]});
 return elements.get(id);
};
const context=vm.createContext({D,console,$:element,Date:class extends Date{static now(){return Date.parse('2027-01-02T12:00:00Z');}},document:{querySelector:element,querySelectorAll:()=>[],getElementById:id=>element('#'+id)},TextEncoder,TextDecoder,Uint8Array,Uint8ClampedArray,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),nice:s=>s});
for(const f of ['variants.js','breeding.js','breeding-pens.js','breeding-all-pens.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context);
const run=s=>vm.runInContext(s,context),parent=(slug,costume='')=>({p:D.species.find(p=>p.slug===slug),costume,item:'',nature:'Hardy'});
function pair(a,b,options){context.a=a;context.b=b;context.options=options;return run('pairFacts(a,b,options)');}
const manaphy=parent('manaphy'),phione=parent('phione'),ditto=parent('ditto');
for(const p of [manaphy,phione]){
 const facts=pair(p,ditto);assert(facts.ok);assert.equal(facts.encounters,100);assert.equal(facts.babies.length,1);assert.equal(facts.babies[0].slug,'phione');
 assert.equal(D.breedingRules.species.find(p=>p.slug==='phione').hatchEncounters,120);
}
const both=pair(manaphy,phione);assert(both.ok);assert.equal(both.encounters,50);assert.equal(both.babies[0].slug,'phione');
const water=pair(manaphy,parent('squirtle'));assert(water.ok);assert.equal(water.babies.length,2);assert.deepEqual(Array.from(water.babies,b=>[b.slug,b.share]),[['phione',.5],['squirtle',.5]]);
for(const slug of ['mewtwo','kyogre','lugia'])assert.equal(pair(parent(slug),ditto).ok,false);
assert.equal(pair(ditto,ditto).ok,false);
// Gamer costumes are a separate family-specific roll, not normal Halloween inheritance.
const torchic=parent('torchic'),gamer=parent('torchic','torchic-gamer');
assert.equal(pair(torchic,ditto).costume,0);
assert.equal(pair(gamer,ditto,{serverTag:false}).costume,0);
assert.equal(pair(torchic,ditto,{serverTag:true}).costume,.01);
assert.equal(pair(gamer,ditto,{serverTag:true}).costume,.02);
assert.equal(pair(gamer,torchic,{serverTag:true}).costume,.02);
assert.equal(pair(gamer,ditto,{serverTag:true,now:Date.parse('2026-12-31T21:59:59Z')}).costume,0);
const fire=pair(torchic,parent('charmander'),{serverTag:true});assert.equal(fire.costume,.005);assert(Math.abs(fire.babies.reduce((sum,b)=>sum+b.share,0)-1)<1e-12);
for(const slug of ['gible-gamer','torchic-gamer']){context.costume=D.breedingRules.costumes.find(c=>c.slug===slug);assert.equal(run('costumeEligible(costume)'),false);}
// Per-pen calculations must not borrow the active editor's account-tag selection.
const fields={'breed-mon-0':'Torchic','breed-mon-1':'Ditto','odds-rank':'0','odds-charm':'0','odds-season':'off','breed-server-tag':'true'};
context.pen={fields:{...fields},families:{}};
const costumeChance=model=>model.state.familyStates.reduce((sum,f)=>sum+f.share*f.p.costume,0);
assert.equal(costumeChance(run('breedingPenVariantModel(pen)')),.01);
delete context.pen.fields['breed-server-tag'];element('#breed-server-tag').value='true';assert.equal(costumeChance(run('breedingPenVariantModel(pen)')),0);
// New compact-share fields are appended. Old v2 links decode without inventing tag eligibility.
context.pen={fields:{...fields},families:{}};const encoded=run('encodeBreedingPens([pen])');const decoded=run('decodeBreedingPens(encodeBreedingPens([pen]))');assert.equal(decoded[0].fields['breed-server-tag'],'true');
const compact=JSON.parse(Buffer.from(encoded.replace(/-/g,'+').replace(/_/g,'/'),'base64').toString('utf8'));compact.p[0][0].pop();context.oldLink=Buffer.from(JSON.stringify(compact),'utf8').toString('base64url');assert.equal(run("decodeBreedingPens(oldLink)[0].fields['breed-server-tag']"),undefined);
// Switching to an old pen actively clears the new setting instead of retaining the previous pen's tag.
run('readBreedingParent=()=>null;syncBreeding=()=>{};renderBreedingPenTabs=()=>{};renderAllBreedingPens=()=>{};');
const select=element('#breed-server-tag');select.type='select-one';select.tagName='SELECT';select.options=[{value:'false'},{value:'true'}];select.value='true';
context.oldPen={fields:{},families:{}};run('applyBreedingPen(oldPen)');assert.equal(select.value,'false');
console.log('PASS 0.83.9 Manaphy/Phione compatibility, legendary exclusions, Gamer-tag odds/windows, per-pen isolation and old-link defaults.');
