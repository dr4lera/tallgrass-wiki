const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync('data.json'));const ctx=vm.createContext({D:data,Date,nice:s=>s});for(const file of ['variants.js','breeding.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);const run=s=>vm.runInContext(s,ctx);
const parent=(slug,costume='')=>({p:data.species.find(p=>p.slug===slug),costume});const now=Date.parse('2027-01-01T12:00:00Z');
function facts(a,b,serverTag,date=now){Object.assign(ctx,{a,b,options:{serverTag,now:date}});return run('pairFacts(a,b,options)');}
for(const slug of ['torchic','gible']){
 const costume=slug+'-gamer',a=parent(slug),ditto=parent('ditto');
 assert.equal(facts(a,ditto,false).costume,0);
 assert.equal(facts(a,ditto,true).costume,.01);
 assert.equal(facts(parent(slug,costume),ditto,true).costume,.02);
 assert.equal(facts(parent(slug,costume),parent(slug,costume),true).costume,.02);
 assert.equal(facts(parent(slug,costume),ditto,false).costume,0);
 assert.equal(facts(a,ditto,true,Date.parse('2026-01-01T00:00:00Z')).costume,0);
 assert(Math.abs(facts(a,ditto,true).babies.reduce((n,p)=>n+p.share,0)-1)<1e-12);
 ctx.costume=data.breedingRules.costumes.find(p=>p.slug===costume);assert.equal(run('costumeEligible(costume)'),false);
}
const f=facts(parent('torchic'),parent('gible'),true);assert.equal(f.ok,false);
const mixed=facts(parent('torchic'),parent('charmander'),true);assert.equal(mixed.costume,.005);assert(Math.abs(mixed.babies.reduce((n,p)=>n+p.share,0)-1)<1e-12);
for(const slug of ['gible-gamer','torchic-gamer'])for(const k of ['image','shinyImage'])assert(fs.existsSync(data.species.find(p=>p.slug===slug)[k]));
console.log('PASS Gamer Torchic/Gible tag gates, parent bonus, dates, mixed-family weighting, mass conservation and official art');
