const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({});vm.runInContext(fs.readFileSync('breeding.js','utf8'),context);
const run=code=>vm.runInContext(code,context);
// Independent transcription of the 0.83.9 native _f/bf and Hearth bonus tables.
// Regression: Midnight is not in native gf=['spectral','mirage'].
const nativeBonus=(p,kind)=>{
 const table=kind==='nanny'?{shiny:.1,umbral:.15,prismana:.2,season:.15,spectral:.2}:{shiny:.25,umbral:.35,prismana:.5,season:.35,spectral:.5};
 const entries=[];
 for(const key of ['shiny','umbral','prismana'])if(p[key])entries.push(table[key]);
 if(p.season)entries.push(table[['spectral','mirage'].includes(p.season)?'spectral':'season']);
 if(p.glitched)entries.push(table.spectral);
 return entries.reduce((a,b)=>a+b,0);
};
let cases=0;
for(const kind of ['nanny','hearth'])for(const base of kind==='nanny'?[1.25,1.5]:[1.5,2])for(let mask=0;mask<8;mask++)for(const season of ['', 'spectral','mirage','midnight'])for(const glitched of [false,true]){
 if(season==='midnight'&&glitched)continue;
 const p={base,shiny:!!(mask&1),umbral:!!(mask&2),prismana:!!(mask&4),season,glitched};context.p=p;context.kind=kind;
 const bonus=nativeBonus(p,kind),expected=Math.round((kind==='nanny'?1+Math.min(1,base-1+bonus):base+Math.min(1,bonus))*100)/100;
 assert.equal(run('breedingSupportSpeed(kind,p)'),expected,JSON.stringify({kind,...p}));cases++;
}
assert.equal(run("breedingSupportSpeed('nanny',{base:1.5,season:'midnight'})"),1.65);
assert.equal(run("breedingSupportSpeed('nanny',{base:1.5,season:'mirage'})"),1.7);
assert.equal(run("breedingSupportSpeed('hearth',{base:2,season:'midnight'})"),2.35);
assert.equal(run("breedingSupportSpeed('hearth',{base:2,season:'spectral'})"),2.5);
assert.equal(run("breedingSupportSpeed('nanny',{base:1,shiny:true})"),1);
assert.equal(run("breedingSupportSpeed('nanny',{base:1.5,gilded:true,alpha:true,perfect:true})"),1.5);
assert.equal(run("breedingSpeedValues('nanny').includes(1.95)"),true);
console.log(`PASS ${cases} native 0.83.9 Nanny/Hearth comparisons, Midnight-specific bonuses, caps and non-bonus traits.`);
