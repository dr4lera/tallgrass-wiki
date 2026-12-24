'use strict';
// Seasonal palettes checked against the installed 0.82.1 Sprite renderer; static edge/star effects are illustrative.
const breedingSpriteCache=new Map();
function breedingPalette(season,shiny){
 return season==='midnight'?(shiny?{stops:[[0,[2,18,26]],[.45,[8,50,62]],[.8,[22,96,104]],[1,[64,150,146]]],ink:[2,14,18],moon:[140,212,196]}:{stops:[[0,[4,8,28]],[.45,[12,28,72]],[.8,[30,62,126]],[1,[68,106,172]]],ink:[6,10,32],moon:[146,174,230]}):season==='mirage'?(shiny?{stops:[[0,[28,150,186]],[.5,[78,214,190]],[1,[255,228,160]]],hi:[244,255,236],ink:[10,44,70]}:{stops:[[0,[255,84,136]],[.45,[255,132,92]],[1,[255,206,112]]],hi:[255,246,214],ink:[58,18,58]}):{stops:shiny?[[0,[70,62,92]],[.5,[236,204,132]],[1,[255,248,224]]]:[[0,[40,90,110]],[.5,[120,220,210]],[1,[235,255,250]]]};
}
function breedingPaletteColor(stops,t){let i=1;while(i<stops.length-1&&t>stops[i][0])i++;const [a,x]=stops[i-1],[b,y]=stops[i],f=Math.max(0,Math.min(1,(t-a)/(b-a)));return x.map((v,c)=>v+(y[c]-v)*f);}
function recolorBreedingPixels(data,w,h,season,shiny){
 const p=breedingPalette(season,shiny),src=new Uint8ClampedArray(data),luma=i=>(.3*src[i*4]+.59*src[i*4+1]+.11*src[i*4+2])/255,solid=i=>i>=0&&i<w*h&&src[i*4+3]>127;
 let top=h,bottom=0;for(let i=0;i<w*h;i++)if(solid(i)){top=Math.min(top,Math.floor(i/w));bottom=Math.max(bottom,Math.floor(i/w));}
 // Preserve isolated white highlights, just as the game does (components of at most four pixels).
 const highlights=new Set(),visited=new Set();for(let i=0;i<w*h;i++){if(visited.has(i)||!solid(i)||luma(i)<=.9)continue;const queue=[i],component=[];visited.add(i);while(queue.length){const j=queue.pop();component.push(j);for(const k of [j%w?j-1:-1,j%w<w-1?j+1:-1,j-w,j+w])if(solid(k)&&!visited.has(k)&&luma(k)>.9){visited.add(k);queue.push(k);}}if(component.length<=4)component.forEach(j=>highlights.add(j));}
 for(let i=0;i<w*h;i++){const a=i*4;if(!solid(i)){data[a+3]=0;continue;}const y=Math.floor(i/w),x=i%w,c=luma(i),edge=x===0||x===w-1||y===0||y===h-1||![i-1,i+1,i-w,i+w].every(solid);let rgb;
 if(season==='midnight'){rgb=highlights.has(i)?[255,255,255]:edge?(x+y)%3?p.ink:p.moon:c<.16?p.ink:breedingPaletteColor(p.stops,Math.max(0,Math.min(1,c*.92)));if(!edge&&c>.25&&(x*29+y*17)%113===0)rgb=[236,244,255];}
 else if(highlights.has(i))rgb=[255,255,255];else if(c<.16||edge)rgb=p.ink||[0,0,0];else if(p.hi){const base=breedingPaletteColor(p.stops,(y-top)/Math.max(1,bottom-top)),light=.42+Math.min(1,c*1.15)*.78,f=Math.max(0,Math.min(1,(c-.72)*2.2));rgb=base.map((v,j)=>v*light+(p.hi[j]-v*light)*f);}else rgb=breedingPaletteColor(p.stops,Math.max(0,Math.min(1,c*1.2+.15)));
 rgb.forEach((v,j)=>data[a+j]=Math.round(v));data[a+3]=255;
 }return data;
}
function breedingRaster(src,season='',shiny=false){
 const key=JSON.stringify([src,season,shiny]);if(breedingSpriteCache.has(key))return breedingSpriteCache.get(key);
 const promise=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{try{const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=Math.min(img.naturalHeight,img.naturalWidth);const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);if(season){const frame=ctx.getImageData(0,0,canvas.width,canvas.height);recolorBreedingPixels(frame.data,canvas.width,canvas.height,season,shiny);ctx.putImageData(frame,0,0);}resolve(canvas);}catch(e){reject(e);}};img.onerror=()=>reject(Error('Sprite could not load: '+src));img.src=src;});breedingSpriteCache.set(key,promise);return promise;
}
function hydrateBreedingSprites(root=document){root.querySelectorAll('img[data-breed-season]').forEach(img=>{const src=img.dataset.breedSource,season=img.dataset.breedSeason;breedingRaster(src,season,img.dataset.breedShiny==='true').then(canvas=>{if(!img.isConnected)return;img.src=canvas.toDataURL('image/png');img.parentElement.classList.add('season-ready');img.parentElement.style.setProperty('--baby-mask',`url('${img.src}')`);}).catch(()=>{img.title='Seasonal preview unavailable; base artwork shown.';});});}

async function breedingLookRaster(p,looks){
 const shiny=looks.includes('shiny'),season=looks.includes('midnight')?'midnight':looks.includes('mirage')?'mirage':looks.includes('spectral')?'spectral':'';
 const gold=looks.includes('gilded')&&typeof GILDED_SPRITES!=='undefined'?GILDED_SPRITES.positions[p.slug]:null;
 if(gold&&!season){const atlas=await breedingLoadImage('gilded-atlas.png?v=20261105'),canvas=document.createElement('canvas');canvas.width=canvas.height=112;canvas.getContext('2d').drawImage(atlas,gold[0]*atlas.naturalWidth/GILDED_SPRITES.cols,gold[1]*atlas.naturalHeight/GILDED_SPRITES.rows,atlas.naturalWidth/GILDED_SPRITES.cols,atlas.naturalHeight/GILDED_SPRITES.rows,0,0,112,112);return canvas;}
 const base=await breedingRaster(shiny?(p.shinyImage||p.image):p.image,season,shiny);
 if(season!=='midnight'||!looks.some(t=>['umbral','prismana'].includes(t)))return base;
 const canvas=document.createElement('canvas');canvas.width=base.width;canvas.height=base.height;const ctx=canvas.getContext('2d');ctx.drawImage(base,0,0);
 const fx=document.createElement('canvas');fx.width=base.width;fx.height=base.height;const f=fx.getContext('2d');f.drawImage(base,0,0);f.globalCompositeOperation='source-atop';
 const sheen=f.createLinearGradient(0,0,fx.width,fx.height);sheen.addColorStop(0,'transparent');sheen.addColorStop(.4,looks.includes('prismana')?'#65e6ff33':'#a37bff33');sheen.addColorStop(.48,'#ffffff66');sheen.addColorStop(.56,'transparent');sheen.addColorStop(.8,looks.includes('prismana')?'#fa8bff44':'#8066dd22');sheen.addColorStop(1,'transparent');f.fillStyle=sheen;f.fillRect(0,0,fx.width,fx.height);ctx.drawImage(fx,0,0);return canvas;
}
function breedingLoadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Artwork could not load.'));im.src=src;});}
