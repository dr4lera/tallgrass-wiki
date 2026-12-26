const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const D=require('../data.json'),u=require('../updates.json');
const ctx=vm.createContext({D,Date:class extends Date{static now(){return Date.parse('2027-01-02T12:00:00Z')}}});
for(const file of ['variants.js','breeding.js'])vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),ctx);
const run=source=>vm.runInContext(source,ctx);
assert.equal(D.version,'0.83.0');
assert.equal(u.version,D.version);
assert(u.guides.some(g=>g.id==='new-year-fireworks'&&g.sources.some(s=>s.url.endsWith('/releases/tag/v0.83.0'))));
const party=D.breedingRules.costumes.filter(c=>c.event==='newyear26');
assert.equal(party.length,9);
for(const row of party){
 ctx.costume=row;
 const display=D.species.find(p=>p.slug===row.slug);
 assert.equal(display.base,row.base);
 for(const image of [display.image,display.shinyImage])assert(fs.existsSync(require('path').join(__dirname,'..',image)));
 for(const [date,active] of [['2026-12-26T23:59:59Z',false],['2026-12-27T00:00:00Z',true],['2027-01-03T23:59:59Z',true],['2027-01-04T00:00:00Z',false]]){
  assert.equal(run('costumeEligible(costume,'+Date.parse(date)+')'),active&&!row.boss,row.slug);
 }
}
const parent=(slug,costume)=>({p:D.species.find(p=>p.slug===slug),costume});
function pair(a,b){ctx.a=a;ctx.b=b;return run('pairFacts(a,b)');}
const ditto=parent('ditto');
const one=pair(parent('delphox','delphox-party'),ditto);
assert.equal(one.costume,.5);
assert.equal(one.babies.find(b=>b.costume).costume,'fennekin-party');
assert.equal(pair(parent('mr_mime','mr_mime-party'),parent('mime_jr','mime_jr-party')).costume,1);
for(const slug of ['basculegion','basculegion_f'])assert.equal(pair(parent(slug),ditto).babies[0].slug,'basculin_white_striped');
console.log('New Year window, costumes, artwork, Day Care and Basculegion family passed.');
