const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),base=JSON.parse(fs.readFileSync(path.join(root,'data.json'))),update=JSON.parse(fs.readFileSync(path.join(root,'updates.json')));
const merged=new Map(base.guides.map(g=>[g.id,g]));for(const g of update.guides)merged.set(g.id,g);
assert.equal(update.version,'0.83.9');assert(update.guides.length>=48);
for(const g of merged.values())for(const id of g.related||[])assert(merged.has(id),`${g.id} -> missing ${id}`);
for(const g of update.guides){assert(g.sections.length>0);assert(g.sources.length>0);assert(['0.80.6','0.80.18','0.81.2','0.82.0','0.82.1','0.83.0','0.83.1','0.83.4','0.83.5','0.83.6','0.83.7','0.83.8','0.83.9'].includes(g.verifiedVersion));for(const s of g.sources)assert(/^https:\/\//.test(s.url));}
const context=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(root,'looks.js'),'utf8'),context);
assert.equal(vm.runInContext("describeRareLooks(['shiny','umbral','prismana'],'').count",context),3);
assert.equal(vm.runInContext("describeRareLooks(['shiny','umbral','prismana','gilded','glitched'],'mirage').count",context),6);
assert.equal(vm.runInContext("describeRareLooks([],'').count",context),0);
const m=merged.get('mirage');assert(JSON.stringify(m).includes('Since 0.77.0'));assert(JSON.stringify(m).includes('two Mirage parents'));
assert(JSON.stringify(merged.get('ranked')).includes('Classic auto Ranked ended'));
assert(JSON.stringify(merged.get('glitched')).includes('10,000'));
assert(JSON.stringify(merged.get('winter-wonder')).includes('live event configuration'));
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('looks.js'));
console.log(`Feature checks passed: ${update.guides.length} reviewed guides; ${merged.size} total; all related links resolve; stack counts verified.`);
