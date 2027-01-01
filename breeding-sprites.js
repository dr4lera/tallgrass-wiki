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

// Still-image look filters: coefficients and palettes follow Tallgrass 0.83.8
// Sprite-CKXfj1eC.js / index-DgQ8Yzl8.css. A PNG captures one fixed phase;
// it does not reproduce the game's animated ripples, moving facets or particles.
function breedingFilterPixel(rgb,operations){
 let c=rgb.map(v=>v/255);const clamp=v=>Math.max(0,Math.min(1,v));
 for(const [name,value]of operations){
  const [r,g,b]=c;let m;
  if(name==='brightness')c=c.map(v=>v*value);
  else if(name==='contrast')c=c.map(v=>(v-.5)*value+.5);
  else if(name==='saturate')m=[.213+.787*value,.715-.715*value,.072-.072*value,.213-.213*value,.715+.285*value,.072-.072*value,.213-.213*value,.715-.715*value,.072+.928*value];
  else if(name==='grayscale'){const t=1-value;m=[.2126+.7874*t,.7152-.7152*t,.0722-.0722*t,.2126-.2126*t,.7152+.2848*t,.0722-.0722*t,.2126-.2126*t,.7152-.7152*t,.0722+.9278*t];}
  else if(name==='sepia'){const t=1-value;m=[t+.393*value,.769*value,.189*value,.349*value,t+.686*value,.168*value,.272*value,.534*value,t+.131*value];}
  else if(name==='hue'){const rad=value*Math.PI/180,co=Math.cos(rad),si=Math.sin(rad);m=[.213+.787*co-.213*si,.715-.715*co-.715*si,.072-.072*co+.928*si,.213-.213*co+.143*si,.715+.285*co+.140*si,.072-.072*co-.283*si,.213-.213*co-.787*si,.715-.715*co+.715*si,.072+.928*co+.072*si];}
  if(m)c=[m[0]*r+m[1]*g+m[2]*b,m[3]*r+m[4]*g+m[5]*b,m[6]*r+m[7]*g+m[8]*b];
  c=c.map(clamp);
 }
 return c.map(v=>Math.round(v*255));
}
function breedingStillFilter(looks,{season='',gold=false}={}){
 const has=k=>looks.includes(k),voided=has('umbral'),prism=has('prismana'),shiny=has('shiny');
 // Midnight's own raster and crystal overlay already handle its palette.
 if(season==='midnight')return [];
 if(gold){
  if(shiny)return [['grayscale',1],['brightness',1.08],['contrast',1.3],['sepia',.14],['hue',175],['saturate',1.5]];
  return voided&&!prism?[['brightness',.95]]:[];
 }
 if(voided&&prism)return [['grayscale',1],['contrast',season==='spectral'?1.3:1.35],['brightness',season==='spectral'?.9:.8]];
 if(prism&&shiny)return [['grayscale',1],['brightness',1.6],['contrast',1.05]];
 if(prism)return [['grayscale',1],['brightness',season==='spectral'?.92:1.25],['contrast',season==='spectral'?1.3:1.25],['sepia',.55],['saturate',4]];
 if(voided)return [['saturate',.15],['brightness',.62],['contrast',1.5],['sepia',.7],['hue',218],['saturate',3.2]];
 return [];
}
function breedingApplyStillPixels(data,looks,options={}){
 const operations=breedingStillFilter(looks,options),out=new Uint8ClampedArray(data);
 if(!operations.length)return out;
 for(let i=0;i<out.length;i+=4){if(!out[i+3])continue;const c=breedingFilterPixel([out[i],out[i+1],out[i+2]],operations);out.set(c,i);}
 return out;
}
function breedingGlitchPixels(data,w,h,plain=false){
 const source=new Uint8ClampedArray(data),out=new Uint8ClampedArray(data.length),offset=Math.max(1,Math.round(w/80));
 if(plain)for(let i=0;i<source.length;i+=4){if(source[i+3])source.set(breedingFilterPixel([source[i],source[i+1],source[i+2]],[['hue',105],['saturate',1.45]]),i);}
 const sample=(x,y)=>x>=0&&x<w&&y>=0&&y<h?(y*w+x)*4:-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=(y*w+x)*4,r=sample(x+offset,y),gb=sample(x-offset,y),ra=r<0?0:source[r+3]/255,ga=gb<0?0:source[gb+3]/255,alpha=ra+ga-ra*ga;
  // SVG screen blend of the separated red and green/blue layers, in sRGB.
  if(alpha){out[p]=r<0?0:Math.round(source[r]*ra/alpha);out[p+1]=gb<0?0:Math.round(source[gb+1]*ga/alpha);out[p+2]=gb<0?0:Math.round(source[gb+2]*ga/alpha);out[p+3]=Math.round(alpha*255);}
  // Native 4×3 tile: a dark row, clear row, then a green scan line.
  if(w>=64&&source[p+3]&&y%3!==1){const c=y%3===0?[4,10,24,.3]:[70,255,190,.22],a=c[3]*source[p+3]/255,combined=a+alpha*(1-a);for(let k=0;k<3;k++)out[p+k]=Math.round((c[k]*a+out[p+k]*alpha*(1-a))/combined);out[p+3]=Math.round(combined*255);}
 }
 return out;
}
function breedingSnapshotEffects(base,looks,{season='',gold=false}={}){
 const voided=looks.includes('umbral'),prism=looks.includes('prismana'),glitch=looks.includes('glitched'),shiny=looks.includes('shiny');
 if(!voided&&!prism&&!glitch&&!(gold&&shiny))return base;
 const canvas=document.createElement('canvas');canvas.width=base.width;canvas.height=base.height;let ctx=canvas.getContext('2d');ctx.drawImage(base,0,0);
 const frame=ctx.getImageData(0,0,canvas.width,canvas.height);frame.data.set(breedingApplyStillPixels(frame.data,looks,{season,gold}));ctx.putImageData(frame,0,0);
 if(prism&&season!=='midnight'){
  const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;const f=layer.getContext('2d');f.drawImage(canvas,0,0);f.globalCompositeOperation='source-in';
  const colors=shiny&&!voided?['#ff8fc0','#ffd9a0','#8fffc8','#8fd8ff','#c9a0ff','#ff8fc0']:['#ff466e','#ffc832','#46f082','#46aaff','#be64ff','#ff466e'];
  const g=f.createLinearGradient(0,0,layer.width,layer.height);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));f.fillStyle=g;f.fillRect(0,0,layer.width,layer.height);
  if(voided&&!gold){
   // Eclipse / triple uses a neutral body and a colored silhouette rim instead
   // of repainting the body rainbow. The live aurora moves; this is one phase.
   ctx.save();ctx.globalCompositeOperation='destination-over';ctx.globalAlpha=.95;
   for(const [dx,dy]of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]])ctx.drawImage(layer,dx,dy);
   ctx.restore();
  }else{ctx.save();ctx.globalCompositeOperation='color';ctx.globalAlpha=gold?.4:shiny?.9:1;ctx.drawImage(layer,0,0);ctx.restore();}
 }
 if(glitch){
  const plain=!shiny&&!voided&&!prism&&!season&&!gold,original=ctx.getImageData(0,0,canvas.width,canvas.height),split=breedingGlitchPixels(original.data,canvas.width,canvas.height,plain);
  ctx.clearRect(0,0,canvas.width,canvas.height);const body=document.createElement('canvas');body.width=canvas.width;body.height=canvas.height;const b=body.getContext('2d'),im=b.createImageData(body.width,body.height);im.data.set(split);b.putImageData(im,0,0);
  ctx.save();ctx.shadowColor='rgba(39,245,200,.62)';ctx.shadowBlur=Math.max(1.2,canvas.width/52);ctx.drawImage(body,0,0);ctx.restore();
 }
 return canvas;
}

async function breedingLookRaster(p,looks){
 const shiny=looks.includes('shiny'),season=looks.includes('midnight')?'midnight':looks.includes('mirage')?'mirage':looks.includes('spectral')?'spectral':'';
 const gold=looks.includes('gilded')&&typeof GILDED_SPRITES!=='undefined'?GILDED_SPRITES.positions[p.slug]:null;
 if(gold&&!season){const atlas=await breedingLoadImage('gilded-atlas.png?v=20261105'),canvas=document.createElement('canvas');canvas.width=canvas.height=112;canvas.getContext('2d').drawImage(atlas,gold[0]*atlas.naturalWidth/GILDED_SPRITES.cols,gold[1]*atlas.naturalHeight/GILDED_SPRITES.rows,atlas.naturalWidth/GILDED_SPRITES.cols,atlas.naturalHeight/GILDED_SPRITES.rows,0,0,112,112);return breedingSnapshotEffects(canvas,looks,{season,gold:true});}
 const base=await breedingRaster(shiny?(p.shinyImage||p.image):p.image,season,shiny);
 if(season!=='midnight'||!looks.some(t=>['umbral','prismana'].includes(t)))return breedingSnapshotEffects(base,looks,{season});
 const canvas=document.createElement('canvas');canvas.width=base.width;canvas.height=base.height;const ctx=canvas.getContext('2d');ctx.drawImage(base,0,0);
 const fx=document.createElement('canvas');fx.width=base.width;fx.height=base.height;const f=fx.getContext('2d');f.drawImage(base,0,0);f.globalCompositeOperation='source-atop';
 const sheen=f.createLinearGradient(0,0,fx.width,fx.height);sheen.addColorStop(0,'transparent');sheen.addColorStop(.4,looks.includes('prismana')?'#65e6ff33':'#a37bff33');sheen.addColorStop(.48,'#ffffff66');sheen.addColorStop(.56,'transparent');sheen.addColorStop(.8,looks.includes('prismana')?'#fa8bff44':'#8066dd22');sheen.addColorStop(1,'transparent');f.fillStyle=sheen;f.fillRect(0,0,fx.width,fx.height);ctx.drawImage(fx,0,0);return breedingSnapshotEffects(canvas,looks,{season});
}
function breedingLoadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Artwork could not load.'));im.src=src;});}
