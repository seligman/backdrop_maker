// Both PNG sizes and every preview use the same 1920 × 1080 coordinate space.
function paint(canvas,state){
  'use strict';
  const {id,seed,colors:p,values:v}=state;
  const C=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const W=1920,H=1080,P=Math.PI,T=2*P,rad=P/180,s=canvas.height/H;
  const {sin,cos,pow,sqrt,abs,exp,floor,min,max,round,hypot}=Math;
  const sat=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
  function random(stream=0){
    let a=(seed^Math.imul(stream+1,0x9e3779b1))>>>0;
    return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296};
  }
  const R=random(),pick=(a,b)=>mix(a,b,R()),sign=()=>R()<.5?-1:1;
  const noiseData=new Float32Array(65536),rng=random(844);
  for(let i=0;i<65536;i++) noiseData[i]=rng()*2-1;
  function noise(x,y=0){
    const i=floor(x),j=floor(y),a=smooth(x-i),b=smooth(y-j),k=(i+(j<<8))&65535;
    return mix(mix(noiseData[k],noiseData[(k+1)&65535],a),mix(noiseData[(k+256)&65535],noiseData[(k+257)&65535],a),b);
  }
  function fbm(x,y,n=5,pers=.53){
    let amplitude=.56,z=0;
    for(let i=0;i<n;i++){
      z+=noise(x,y)*amplitude;
      const temp=x*1.72+y*1.04+8.3;
      y=y*1.72-x*1.04+16.7;x=temp;amplitude*=pers;
    }
    return z;
  }
  const rgb = col=>[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];
  const alpha=(col,a)=>'rgba('+rgb(col).join(',')+','+sat(a)+')';
  const blend=(a,b,t)=>{let q=rgb(a),r=rgb(b);return '#'+q.map((n,i)=>round(mix(n,r[i],sat(t))).toString(16).padStart(2,'0')).join('')};
  const ramp=Array.from({length:513},(_,i)=>{const k=min(3,i>>7);return blend(p[k],p[k+1],i/128-k)});
  const shade=t=>ramp[round(sat(t)*512)],rgbRamp=ramp.map(rgb);
  const rect=(col,x=0,y=0,w=W,h=H)=>{C.fillStyle=col;C.fillRect(x,y,w,h)};
  // A scratch canvas. A browser with no OffscreenCanvas draws on the main thread only, where a canvas element does.
  const offscreen=(w,h)=>{
    if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  };
  function stops(g,list){for(let i=0;i<list.length;i++){const e=list[i];if(Array.isArray(e))g.addColorStop(e[0],e[1]);else g.addColorStop(i/(list.length-1),e)}return g}
  const linear=(x,y,a,b,...cols)=>stops(C.createLinearGradient(x,y,a,b),cols);
  const vertical=(start,end,...cols)=>linear(0,start,0,end,...cols);
  const radial=(x,y,r,...cols)=>stops(C.createRadialGradient(x,y,0,x,y,r),cols);
  function circle(x,y,r,col){if(r<=0)return;C.beginPath();C.arc(x,y,r,0,T);C.fillStyle=col;C.fill()}
  function halo(x,y,r,c,a=1){
    C.fillStyle=radial(x,y,r,alpha(c,a),[.35,alpha(c,a*.52)],[.7,alpha(c,a*.12)],alpha(c,0));
    C.fillRect(x-r,y-r,2*r,2*r);
  }
  function line(color,width=1,a=1){C.lineWidth=width;C.strokeStyle=color;C.globalAlpha=sat(a);C.stroke();C.globalAlpha=1}
  function rotate(a){C.translate(W/2,H/2);C.rotate(a*rad);C.translate(-W/2,-H/2)}
  function path(points,closed=false){
    C.beginPath();C.moveTo(...points[0]);for(let i=1;i<points.length;i++)C.lineTo(...points[i]);if(closed)C.closePath();
  }
  function terrain(fn,col,step=2,from=0,to=W,bottom=H+10){
    C.beginPath();C.moveTo(from,bottom);for(let x=from;x<=to+step;x+=step)C.lineTo(x,fn(x));
    C.lineTo(to+step,bottom);C.closePath();C.fillStyle=col;C.fill();
  }
  function star(x,y,r,c=p[4],spark=false,opacity=1){
    C.globalAlpha=sat(opacity);
    if(r>2.1||spark) halo(x,y,r*6,c,.38);
    circle(x,y,r,c);
    if(spark){
      const l=r*4.5;C.beginPath();C.moveTo(x-l,y);
      C.quadraticCurveTo(x,y,x,y-l*1.35);C.quadraticCurveTo(x,y,x+l,y);
      C.quadraticCurveTo(x,y,x,y+l*1.35);C.quadraticCurveTo(x,y,x-l,y);C.fillStyle=c;C.fill();
    }C.globalAlpha=1;
  }
  function starField(count,h=H,scale=1,flares=false,fade=false){
    const r=random(482);
    for(let i=0;i<count;i++){
      const x=r()*W,y=r()*h,k=r(),z=r();
      const radius=(.45+1.8*k**7+(k>.99?1.2:0))*scale;
      star(x,y,radius,z<.24?p[3]:p[4],flares&&k>.99,(.35+.64*z)*(fade?sat((1-y/h)*1.9):1));
    }
  }
  function sun(x,y,r){
    if(!r)return;halo(x,y,r*3.5,p[3],.65);halo(x,y,r*1.58,p[4],.36);
    circle(x,y,r,vertical(y-r,y+r,blend(p[4],'#ffffff',.26),p[4],blend(p[4],p[3],.45)));
  }
  // All fields, including sky gradients, are sampled at the output resolution.
  function field(fn){
    const h=canvas.height,w=canvas.width,dx=W/w,dy=H/h;
    const img=C.createImageData(w,h),data=img.data;
    for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
      const t=fn((i+.5)*dx,(j+.5)*dy);
      const c=typeof t==='number'?rgbRamp[round(512*sat(t))]:t;
      data[k]=c[0];data[k+1]=c[1];data[k+2]=c[2];data[k+3]=255;
    }
    C.putImageData(img,0,0);
  }
  C.save();C.setTransform(s,0,0,s,0,0);C.lineJoin='round';C.lineCap='round';rect(p[0]);

  // @include draw/ridges.js
  // @include draw/silk.js
  // @include draw/facets.js
  // @include draw/aurora.js
  // @include draw/contours.js
  // @include draw/chart.js
  // @include draw/dunes.js
  // @include draw/dots.js
  // @include draw/orbits.js
  // @include draw/bloom.js
  // @include draw/mosaic.js
  // @include draw/lunar.js
  // @include draw/paper.js
  // @include draw/glass.js
  // @include draw/bauhaus.js
  // @include draw/solid.js
  // @include draw/_primitives.js
  // @include draw/harbor.js
  // @include draw/forest.js
  // @include draw/synth.js
  // @include draw/coast.js
  // @include draw/balloons.js
  // @include draw/storm.js
  // @include draw/eclipse.js
  // @include draw/galaxy.js
  // @include draw/trails.js
  // @include draw/phases.js
  // @include draw/_leaf.js
  // @include draw/garden.js
  // @include draw/fern.js
  // @include draw/jelly.js
  // @include draw/koi.js
  // @include draw/snow.js
  // @include draw/rings.js
  // @include draw/truchet.js
  // @include draw/deco.js
  // @include draw/plaid.js
  // @include draw/chips.js
  // @include draw/circuits.js
  // @include draw/weave.js
  // @include draw/cubes.js
  // @include draw/honey.js
  // @include draw/warp.js
  // @include draw/rosette.js
  // @include draw/kaleido.js
  // @include draw/marble.js
  // @include draw/bokeh.js
  // @include draw/wind.js
  // @include draw/wave.js
  // @include draw/lava.js
  // @include draw/buddha.js
  // @include draw/mandel.js
  // @include draw/julia.js
  // @include draw/flame.js
  // @include draw/apollo.js
  // @include draw/dragon.js
  // @include draw/canopy.js
  // @include draw/blackhole.js
  // @include draw/comet.js
  // @include draw/moonscape.js
  // @include draw/canyon.js
  // @include draw/terraces.js
  // @include draw/icebergs.js
  // @include draw/lighthouse.js
  // @include draw/lavender.js
  // @include draw/coral.js
  // @include draw/peacock.js
  // @include draw/nautilus.js
  // @include draw/dandelion.js
  // @include draw/bamboo.js
  // @include draw/azulejo.js
  // @include draw/girih.js
  // @include draw/parquet.js
  // @include draw/quilt.js
  // @include draw/shibori.js
  // @include draw/penrose.js
  // @include draw/moire.js
  // @include draw/strings.js
  // @include draw/prism.js
  // @include draw/smoke.js
  // @include draw/watercolor.js
  // @include draw/lights.js
  // @include draw/brush.js
  // @include draw/maze.js
  // @include draw/sconces.js
  // @include draw/twinkle.js
  // @include draw/library.js
  // @include draw/allcolors.js
  // @include draw/magnet.js
  // @include draw/caustics.js
  // @include draw/flowribbons.js
  // @include draw/lanterns.js
  // @include draw/midcentury.js
  // @include draw/woodgrain.js
  // @include draw/agate.js
  // @include draw/asanoha.js
  // @include draw/birch.js
  // @include draw/bridgefog.js
  // @include draw/burningship.js
  // @include draw/chladni.js
  // @include draw/clifford.js
  // @include draw/cracks.js
  // @include draw/deepfield.js
  // @include draw/domaincolor.js
  // @include draw/ford.js
  // @include draw/frost.js
  // @include draw/harmonics.js
  // @include draw/hyperbolic.js
  // @include draw/kelp.js
  // @include draw/knotwork.js
  // @include draw/kumiko.js
  // @include draw/lewitt.js
  // @include draw/lorenz.js
  // @include draw/maurer.js
  // @include draw/meteors.js
  // @include draw/miura.js
  // @include draw/molnar.js
  // @include draw/mudcloth.js
  // @include draw/newton.js
  // @include draw/octagonal.js
  // @include draw/pebbles.js
  // @include draw/pendulum.js
  // @include draw/quasicrystal.js
  // @include draw/rainwindow.js
  // @include draw/regatta.js
  // @include draw/ringworld.js
  // @include draw/ripples.js
  // @include draw/riso.js
  // @include draw/rivers.js
  // @include draw/saguaro.js
  // @include draw/sashiko.js
  // @include draw/schotter.js
  // @include draw/seigaiha.js
  // @include draw/shippo.js
  // @include draw/stainedglass.js
  // @include draw/stalks.js
  // @include draw/standardmap.js
  // @include draw/supershape.js
  // @include draw/tidepool.js
  // @include draw/turing.js
  // @include draw/volcano.js
  // @include draw/wallgroup.js
  // @include draw/wheat.js
  // @include draw/snowvillage.js
  // @include draw/hilbert.js
  // @include draw/bifurcation.js
  // @include draw/collatz.js
  // @include draw/curlsmoke.js
  // @include draw/gosper.js
  // @include draw/growth.js
  // @include draw/harmonograph.js
  // @include draw/kente.js
  // @include draw/lyapunov.js
  // @include draw/nouveau.js
  // @include draw/riley.js
  // @include draw/sandpile.js
  // @include draw/sierpinski.js
  // @include draw/torusknot.js
  // @include draw/mondrian.js
  // @include draw/physarum.js
  // @include draw/sunflower.js
  // @include draw/tenprint.js
  // @include draw/fullbloom.js

  ({harbor,forest,synth,coast,balloons,storm,eclipse,galaxy,trails,phases,garden,fern,jelly,koi,snow,rings,truchet,deco,plaid,chips,circuits,weave,cubes,honey,warp,rosette,kaleido,marble,bokeh,wind,wave,lava,ridges,silk,facets,aurora,contours,chart,dunes,dots,orbits,bloom,mosaic,lunar,paper,glass,bauhaus,solid,buddha,mandel,julia,flame,apollo,dragon,canopy,blackhole,comet,moonscape,canyon,terraces,icebergs,lighthouse,lavender,coral,peacock,nautilus,dandelion,bamboo,azulejo,girih,parquet,quilt,shibori,penrose,moire,strings,prism,smoke,watercolor,lights,brush,maze,sconces,twinkle,library,allcolors,magnet,caustics,flowribbons,lanterns,midcentury,woodgrain,agate,asanoha,birch,bridgefog,burningship,chladni,clifford,cracks,deepfield,domaincolor,ford,frost,harmonics,hyperbolic,kelp,knotwork,kumiko,lewitt,lorenz,maurer,meteors,miura,molnar,mudcloth,newton,octagonal,pebbles,pendulum,quasicrystal,rainwindow,regatta,ringworld,ripples,riso,rivers,saguaro,sashiko,schotter,seigaiha,shippo,stainedglass,stalks,standardmap,supershape,tidepool,turing,volcano,wallgroup,wheat,snowvillage,hilbert,bifurcation,collatz,curlsmoke,gosper,growth,harmonograph,kente,lyapunov,nouveau,riley,sandpile,sierpinski,torusknot,mondrian,physarum,sunflower,tenprint,fullbloom})[id]();
  C.restore();
  const strength=state.grain*.48*min(1,s**.43),bright=state.brightness/100;
  const amount=(state.intensity??100)*.01,base=rgb(p[0]).map(c=>c*(1-amount));
  if(strength>0||bright!==1||amount!==1){
    const out=C.getImageData(0,0,canvas.width,canvas.height),data=out.data;
    // The grain PRNG is random(3568) inlined; n is 0 without grain, and amount 1 / bright 1 multiply by exactly 1.
    let a=(seed^Math.imul(3569,0x9e3779b1))>>>0;
    const q=amount!==1||bright!==1,b0=base[0],b1=base[1],b2=base[2];
    for(let k=0;k<data.length;k+=4){
      let n=0;
      if(strength>0){
        a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);const u=((t^(t>>>14))>>>0)/4294967296;
        a=(a+0x6D2B79F5)|0;t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);
        n=(u+((t^(t>>>14))>>>0)/4294967296-1)*strength*1.72;
      }
      if(q){
        data[k]=((data[k]+n)*amount+b0)*bright;
        data[k+1]=((data[k+1]+n)*amount+b1)*bright;
        data[k+2]=((data[k+2]+n)*amount+b2)*bright;
      }else{data[k]=data[k]+n;data[k+1]=data[k+1]+n;data[k+2]=data[k+2]+n}
    }
    if(state.subdued){subdue(canvas,state.darkText,out);return}
    C.putImageData(out,0,0);
  }
  if(state.subdued)subdue(canvas,state.darkText);
}

