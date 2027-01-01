const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),ctx=vm.createContext({console,Uint8ClampedArray,Math,Map});
for(const file of ['breeding-sprites.js','raid.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const run=s=>vm.runInContext(s,ctx);
// Imported trial counts must remain selected and visible instead of falling
// through the HTML select to 36 while the worker silently runs 256 samples.
for(const n of [36,48,120,256,300,512]){ctx.n=n;const options=run('raidTrialOptions(n)');assert.equal(options.filter(([x])=>x===n).length,1);assert.equal(new Set(options.map(([x])=>x)).size,options.length);}
for(const n of [0,35,513,256.5,NaN]){ctx.n=n;assert.equal(run('raidTrialOptions(n).some(([x])=>Object.is(x,n))'),false);}
// Native Void still coefficients turn neutral gray into a purple body;
// opaque/transparent alpha and the caller's source raster must stay intact.
const source=new Uint8ClampedArray([128,128,128,255,72,120,35,0]);ctx.source=source;
const changed=run("breedingApplyStillPixels(source,['umbral'])");assert(changed[2]>changed[0]&&changed[0]>changed[1]);assert.equal(changed[3],255);assert.equal(changed[7],0);assert.deepEqual(Array.from(source),[128,128,128,255,72,120,35,0]);
assert.deepEqual(Array.from(run("breedingApplyStillPixels(source,[])")),Array.from(source));
assert.deepEqual(Array.from(run("breedingApplyStillPixels(source,['prismana','umbral'],{season:'midnight'})")),Array.from(source),'Midnight must retain its dedicated palette/overlay');
assert.notDeepEqual(Array.from(run("breedingApplyStillPixels(source,['prismana'])")),Array.from(source));
assert.notDeepEqual(Array.from(run("breedingApplyStillPixels(source,['shiny','prismana'])")),Array.from(run("breedingApplyStillPixels(source,['prismana'])")));
assert.deepEqual(Array.from(run("breedingApplyStillPixels(source,['gilded'],{gold:true})")),Array.from(source),'A plain Gilded atlas must not be recolored');
// The native glitch split offsets red left and cyan right. It must not create
// an opaque rectangular background or mutate the base pixels between exports.
const sprite=new Uint8ClampedArray(5*3*4),center=(1*5+2)*4;sprite.set([255,255,255,255],center);ctx.sprite=sprite;
const split=run('breedingGlitchPixels(sprite,5,3,false)');assert.deepEqual(Array.from(split.slice((1*5+1)*4,(1*5+1)*4+4)),[255,0,0,255]);assert.deepEqual(Array.from(split.slice((1*5+3)*4,(1*5+3)*4+4)),[0,255,255,255]);assert.equal(split[3],0);assert.equal(sprite[center],255);assert.equal(sprite[center+3],255);
const green=run("breedingFilterPixel([255,30,20],[['hue',105],['saturate',1.45]])");assert(green[1]>green[0]&&green[1]>green[2]);
const raid=fs.readFileSync(path.join(root,'raid.js'),'utf8');assert(raid.includes('Keldeo setup verified in-game · 0.83.1'));assert(raid.includes('Static look preview · animation phase may differ'));
console.log('PASS imported trial counts; native still palettes; Midnight/Gilded preservation; transparent chromatic glitch split; source immutability; honest historical and static labels.');
