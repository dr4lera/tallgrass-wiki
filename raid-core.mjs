// Read-only raid adapter. No account, save, shop or live-service entrypoints.
let engine;
export async function initRaidEngine(){
 if(engine)return engine;
 const root=new URL('./raid-engine/',import.meta.url),nativeFetch=globalThis.fetch.bind(globalThis);
 globalThis.window??={addEventListener(){},dispatchEvent(){},location:{hostname:'localhost',protocol:'file:'}};
 globalThis.localStorage??={getItem:()=>null,setItem(){},removeItem(){}};
 globalThis.fetch=async input=>{const rel=String(input);if(!/^\.\/creatures\/(index|battle|tutor|megas|costumes)\.json$/.test(rel))throw Error('Only bundled combat data can be loaded.');return nativeFetch(new URL(rel,root));};
 const [nativeNet,nativeBattle,nativeGame]=await Promise.all([import('./raid-engine/net-DN6kk6xG.js'),import('./raid-engine/battle-B4VCKAN_.js'),import('./raid-engine/game-DDam8sWx.js')]);
 const net={"Qa":nativeNet["eo"],"Co":nativeNet["To"],"So":nativeNet["wo"],"xo":nativeNet["Co"]};
 const battle={"Et":nativeBattle["Et"],"St":nativeBattle["St"],"c":nativeBattle["c"],"Gt":nativeBattle["oi"],"r":nativeBattle["r"],"S":nativeBattle["S"],"at":nativeBattle["at"],"j":nativeBattle["j"],"rt":nativeBattle["rt"],"xt":nativeBattle["xt"],"in":nativeBattle["yi"],"Yt":nativeBattle["ui"],"kt":nativeBattle["Wr"],"ln":nativeBattle["wi"],"T":nativeBattle["T"],"I":nativeBattle["I"],"Lt":nativeBattle["Qr"],"Ut":nativeBattle["ii"],"C":nativeBattle["C"],"U":nativeBattle["U"],"rn":nativeBattle["vi"],"d":nativeBattle["d"],"B":nativeBattle["B"],"M":nativeBattle["M"],"Ot":nativeBattle["Ur"],"it":nativeBattle["it"],"cn":nativeBattle["Ci"],"en":nativeBattle["hi"],"Q":nativeBattle["Q"],"$":nativeBattle["$"],"Tt":nativeBattle["Tt"],"z":nativeBattle["z"],"st":nativeBattle["st"],"nt":nativeBattle["nt"],"Dt":nativeBattle["Hr"],"n":nativeBattle["n"]};
 const game={"Ao":nativeGame["jo"],"Jo":nativeGame["Yo"],"Nr":nativeGame["Nr"],"Or":nativeGame["Or"],"Ro":nativeGame["zo"],"_a":nativeGame["_a"],"at":nativeGame["at"],"es":nativeGame["ts"],"gt":nativeGame["gt"],"q":nativeGame["q"],"qo":nativeGame["Jo"],"r":nativeGame["r"],"ts":nativeGame["ns"],"$t":nativeGame["$t"],"C":nativeGame["C"],"Po":nativeGame["Fo"],"ns":nativeGame["rs"],"_":nativeGame["_"],"t":nativeGame["t"],"zo":nativeGame["Bo"],"as":nativeGame["os"]};
 await Promise.all([battle.en(),battle.Q(),battle.$()]);net.xo.on=true;battle.d.on=true;battle.c.v=1;
 const [catalog,db,tutor]=await Promise.all(['./raid-catalog.json','./raid-engine/creatures/battle.json','./raid-engine/creatures/tutor.json'].map(async p=>{const r=await nativeFetch(new URL(p,import.meta.url));if(!r.ok)throw Error('Combat data could not be loaded. Reload and try again.');return r.json();}));
 engine={net,battle,game,catalog,db,tutor,species:new Map(catalog.species.map(p=>[p.slug,p]))};return engine;
}
const bounded=(v,min,max,fallback)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Math.floor(Number(v)))):fallback;
export function legalRaidMoves(slug,level,e){const seen=new Set(),moves=new Set(e.tutor[slug]||[]);for(let at=slug;at&&!seen.has(at);at=e.species.get(at)?.from){seen.add(at);for(const [lv,id]of e.db.mons[at]?.l||[])if(lv<=level)moves.add(id);}return [...moves].filter(id=>e.db.moves[id]);}
export function prepareRaid(config,e){
 const boss=String(config.boss||'keldeo');if(!e.db.mons[boss])throw Error('Choose a supported raid boss.');
 if(!Array.isArray(config.slots)||config.slots.length!==4)throw Error('Choose four Pokémon.');
 globalThis.__tgPlannerGenes=Object.create(null);
 const team=config.slots.map((s,i)=>{
  if(!s||!e.db.mons[s.slug])throw Error(`Choose a Pokémon for slot ${i+1}.`);
  const level=bounded(s.level,1,100,100),pool=new Set(legalRaidMoves(s.slug,level,e));
  if(!Array.isArray(s.moves)||s.moves.length!==4||new Set(s.moves.map(Number)).size!==4||s.moves.some(id=>!pool.has(Number(id))))throw Error(`Slot ${i+1}: choose four different legal moves.`);
  const id=(s.perfect?'p6v-':'')+'wiki-slot-'+i,genes=structuredClone(e.battle.z(id));
  if(!Array.isArray(s.ivs)||s.ivs.length!==6||s.ivs.some(v=>!Number.isInteger(Number(v))||v<0||v>31))throw Error(`Slot ${i+1}: IVs must be six whole numbers from 0 to 31.`);
  genes.ivs=s.perfect?Array(6).fill(31):s.ivs.map(Number);genes.nature=bounded(s.nature,0,24,0);
  const ability=bounded(s.ability,0,2,0);if(!e.db.mons[s.slug].a[ability])throw Error(`Slot ${i+1}: select an available ability.`);genes.slot=ability;globalThis.__tgPlannerGenes[id]=genes;
  const held=String(s.held||'');if(held&&!e.catalog.items.some(x=>x.id===held))throw Error(`Slot ${i+1}: unknown held item.`);
  const mega=String(s.mega||'');if(mega&&!Object.values(e.catalog.megas.forms).some(x=>x.base===s.slug&&x.stone===mega))throw Error(`Slot ${i+1}: incompatible form item.`);
  const costume=String(s.costume||'');if(costume&&e.catalog.costumes[costume]?.base!==s.slug)throw Error(`Slot ${i+1}: incompatible costume.`);
  if(s.season==='midnight'&&(s.gilded||s.glitched))throw Error(`Slot ${i+1}: Midnight cannot combine with Gilded or Glitched.`);
  return {id,slug:s.slug,level,moves:s.moves.map(Number),shiny:s.shiny===true,umbral:s.umbral===true,prismana:s.prismana===true,alpha:s.alpha===true,glitched:s.glitched===true,gilded:s.gilded===true,...['spectral','mirage','midnight'].includes(s.season)?{season:s.season}:{},pw:bounded(s.power,0,10,0),mint:genes.nature,held,...mega?{mega}:{},...costume?{costume}:{}};
 });
 return {team:e.net.So(team.map(e.net.Co)),boss,level:bounded(config.bossLevel,1,100,100),mult:Math.max(.1,Math.min(5,Number(config.mult)||1.15)),cap:bounded(config.cap,1,99000,99000),trials:bounded(config.trials,36,512,120),key:String(config.seed||'wiki-raid').slice(0,80)};
}
export async function simulateRaid(config,progress=()=>{}){
 const e=await initRaidEngine(),c=prepareRaid(config,e),ids=c.team.map(p=>p.id),save={caught:c.team,party:ids,raidSquad:ids,pens:[],eggs:[],unopened:[]};let points=[],trace=[],contributions=Object.fromEntries(ids.map(id=>[id,{damage:0,shield:0,heal:0,blocks:0}]));
 for(let i=0;i<c.trials;i++){
  const r=e.battle.Tt(`est|${c.boss}|${c.key}|${c.level}|${c.mult}|${c.cap}|${i}`,()=>e.net.Qa(save,c.level,c.boss,c.team,c.key,{mult:c.mult,cap:c.cap}));points.push(r.points);
  for(const x of r.report){const t=contributions[x.id];if(t){t.damage+=x.dealt||0;t.shield+=x.shield||0;t.heal+=x.heal||0;}}
  for(const [id,n]of Object.entries(r.blocks||{}))if(contributions[id])contributions[id].blocks+=n;
  if(i===0)trace=r.steps.map((s,j)=>({sequence:j+1,say:s.say||'',active:s.line?.find(p=>p.on)?.id||'',hits:(s.hits||[]).map(x=>({side:x.side,move:x.move||x.name||'',damage:x.dmg||0})),hp:s.meHp,boss:s.boss}));
  if((i+1)%12===0){progress({done:i+1,total:c.trials});await new Promise(r=>setTimeout(r,0));}
 }
 const sorted=[...points].sort((a,b)=>a-b),avg=points.reduce((a,b)=>a+b)/points.length,variance=points.reduce((a,b)=>a+(b-avg)**2,0)/Math.max(1,points.length-1);
 const result={version:'0.83.8',cap:c.cap,avg:Math.round(avg),lo:sorted[Math.floor(sorted.length*.1)],hi:sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.9))],min:sorted[0],max:sorted.at(-1),standardError:Math.round(Math.sqrt(variance/points.length)),trials:points.length,thresholds:[10000,20000,35000,50000,60000,99000].map(target=>({target,hits:points.filter(p=>p>=target).length,rate:points.filter(p=>p>=target).length/points.length})),points,trace,team:c.team.map(p=>({slug:p.slug,id:p.id,role:e.game.ts(p.slug),stats:e.game.es(p.slug,p.level,p,p.moves).stats,ability:e.battle.nt(p),...Object.fromEntries(Object.entries(contributions[p.id]).map(([k,v])=>[k,Math.round(v/points.length*10)/10]))})),leader:e.game.Po(c.team).lead?.name||'None',synergies:e.game.Po(c.team).on};
 globalThis.__tgPlannerGenes=Object.create(null);return result;
}
