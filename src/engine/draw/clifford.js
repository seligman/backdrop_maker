  function clifford(){
    // the orbit of a two-dimensional map is counted into a fixed 1280 x 720 grid, then scaled to the canvas
    // (a page background: a 640 x 360 grid and a quarter of the steps, so each cell gathers as many)
    const pg=!!state.page,GW=pg?640:1280,GH=pg?360:720,fam=v.family,fold=v.fold,steps=round(v.detail*1e6*(pg?.25:1)),gam=100/v.glow,fillK=v.fill/100;
    const rr=random(31),ra=()=>rr()*4.4-2.2;
    const dj=fam===1;
    // Every orbit takes sin and cos from a table (linear between entries, off by under 1e-6) at well under half Math.sin's cost.
    // The entries are rounded to float32, so every browser's table is the same, and so are the maps chosen and their orbits.
    // Either map is x' = sin(A*y) + m*cos(B*x), y' = sin(Cq*x) + n*cos(Eq*y).
    const TN=4096,TM=TN-1,TK=TN/T,TQ=TN/4,TS=new Float64Array(TN+TQ+2);for(let i=0;i<TS.length;i++)TS[i]=Math.fround(sin(i/TK));
    const coef=(a,b,c,d)=>[a*TK,(dj?b:a)*TK,(dj?c:b)*TK,(dj?d:b)*TK,dj?-1:c,dj?-1:d];
    // a candidate map passes if its orbit spans enough of the plane and visits a fair share of a 64 x 64 grid over its box
    const TX=new Float64Array(14000),TY=new Float64Array(14000);
    const test=(a,b,c,d)=>{
      const [A,B,Cq,Eq,m,n]=coef(a,b,c,d);
      let x=.1,y=.1,mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
      for(let i=0;i<14000;i++){
        let u=A*y,f=floor(u),q=f&TM;const s1=TS[q]+(TS[q+1]-TS[q])*(u-f);
        u=B*x;f=floor(u);q=(f&TM)+TQ;const c1=TS[q]+(TS[q+1]-TS[q])*(u-f);
        u=Cq*x;f=floor(u);q=f&TM;const s2=TS[q]+(TS[q+1]-TS[q])*(u-f);
        u=Eq*y;f=floor(u);q=(f&TM)+TQ;const c2=TS[q]+(TS[q+1]-TS[q])*(u-f);
        x=s1+m*c1;y=s2+n*c2;TX[i]=x;TY[i]=y;
        if(i<100)continue;
        if(x<mnx)mnx=x;if(x>mxx)mxx=x;if(y<mny)mny=y;if(y>mxy)mxy=y;
      }
      const sx=mxx-mnx,sy=mxy-mny;if(!(sx>1.4&&sy>1.4))return null;
      const seen=new Uint8Array(4096);let cells=0;
      for(let i=100;i<14000;i++){
        const k=floor((TX[i]-mnx)/sx*63.99)+64*floor((TY[i]-mny)/sy*63.99);if(!seen[k]){seen[k]=1;cells++}
      }
      return cells>1000&&cells<2800?[mnx,mxx,mny,mxy]:null;
    };
    let a,b,c,d,bb=null,t=0,fb=false;
    const next=()=>{
      for(bb=null;t<600&&!bb;t++){a=ra();b=ra();c=ra();d=ra();bb=test(a,b,c,d)}
      // none passed: a map of the family that is known to draw well
      if(!bb){fb=true;if(dj){a=1.4;b=-2.3;c=2.4;d=-2.1;bb=[-2,2,-2,2]}else{a=-1.4;b=1.6;c=1;d=.7;bb=[-2.5,2.5,-2.5,2.5]}}
    };
    next();
    const D=new Float32Array(GW*GH),seen=new Uint8Array(4096),WN=262144,WC=8192;
    for(let tries=0;;tries++){
      const sx=bb[1]-bb[0],sy=bb[3]-bb[2],uni=min(GW*.92/sx,GH*.92/sy);
      const kx=mix(uni,GW*.92/sx,fillK),ky=mix(uni,GH*.92/sy,fillK);
      const ox=GW/2-(bb[0]+bb[1])/2*kx,oy=GH/2-(bb[2]+bb[3])/2*ky,gx=63.99/sx,gy=63.99/sy,x0=bb[0],y0=bb[2];
      const [A,B,Cq,Eq,m,n]=coef(a,b,c,d);
      let hs=(seed*2654435761)|0,x=.1,y=.1;
      // len steps of the orbit, adding dw to each cell it lands on; with cnt, it returns how many cells of test()'s
      // 64 x 64 grid (over the map's box) the orbit visited. (A small function: WebKit can leave a long loop written
      // inline in a big function in a slow tier.)
      const run=(len,dw,cnt)=>{
        let X=x,Y=y,h=hs,cells=0;
        if(cnt)seen.fill(0);
        for(let i=0;i<len;i++){
          let u=A*Y,f=floor(u),q=f&TM;const s1=TS[q]+(TS[q+1]-TS[q])*(u-f);
          u=B*X;f=floor(u);q=(f&TM)+TQ;const c1=TS[q]+(TS[q+1]-TS[q])*(u-f);
          u=Cq*X;f=floor(u);q=f&TM;const s2=TS[q]+(TS[q+1]-TS[q])*(u-f);
          u=Eq*Y;f=floor(u);q=(f&TM)+TQ;const c2=TS[q]+(TS[q+1]-TS[q])*(u-f);
          X=s1+m*c1;Y=s2+n*c2;
          h=(Math.imul(h,1664525)+1013904223)|0;
          const px=(X*kx+ox+(h>>>8)/16777216-.5)|0;
          h=(Math.imul(h,1664525)+1013904223)|0;
          const py=(Y*ky+oy+(h>>>8)/16777216-.5)|0;
          if(px>=0&&py>=0&&px<GW&&py<GH){
            D[py*GW+px]+=dw;
            if(fold>=1)D[py*GW+(GW-1-px)]+=dw;
            if(fold>=2){D[(GH-1-py)*GW+px]+=dw;D[(GH-1-py)*GW+(GW-1-px)]+=dw}
          }
          if(cnt){const k=min(63,max(0,floor((X-x0)*gx)))+64*min(63,max(0,floor((Y-y0)*gy)));if(!seen[k]){seen[k]=1;cells++}}
        }
        x=X;y=Y;hs=h;return cells;
      };
      // Some orbits pass the test, then fall onto a cycle or a small loop after a chaotic start. Over the last 8192 of
      // every 2^18 steps, count the cells the orbit visits: a healthy one visits several hundred, a cycle a few dozen.
      // A collapse in the first two windows, which every Detail and a page background reach, moves on to the next map.
      // A later one keeps this map, so the picture is the same whatever the run's length, and takes back the steps since
      // the last healthy count began (counts of whole numbers, so exactly), which removes the cycle's bright dot. The run
      // then goes on from there with x nudged by 1e-9, which sends the orbit along another path, so that it can still get
      // its full length. It goes on in windows of 2^15 steps, so that a further collapse costs less, and stops at the last
      // healthy count once the steps taken back after the first undo pass a sixteenth of the run. (A last stretch too
      // short to be counted joins the window before it.)
      let done=0,mark=null,early=false,wn=WN,back=0;
      while(done<steps){
        const len=steps-done<wn+WC?steps-done:wn;
        if(fb||len<WC){run(len,1,false);done+=len;continue}
        run(len-WC,1,false);
        const st=[x,y,hs,done+len-WC],cells=run(WC,1,true);done+=len;
        if(cells>=300){mark=st;continue}
        if(done<=2*WN||!mark){early=true;break}
        x=mark[0];y=mark[1];hs=mark[2];run(done-mark[3],-1,false);
        if(wn<WN&&(back+=done-mark[3])*16>steps)break;
        x=mark[0]+1e-9;y=mark[1];done=mark[3];mark=[x,y,hs,done];wn=WN/8;
      }
      if(!early)break;
      // after five collapsed maps, the fallback
      D.fill(0);if(tries>=4)t=600;next();
    }
    const E=new Float32Array(GW*GH);
    for(let j=1;j<GH-1;j++)for(let i=1;i<GW-1;i++){
      const k=j*GW+i;
      E[k]=(D[k]*4+(D[k-1]+D[k+1]+D[k-GW]+D[k+GW])*2+D[k-GW-1]+D[k-GW+1]+D[k+GW-1]+D[k+GW+1])/16;
    }
    const smp=new Float32Array(Math.ceil(GW*GH/5));let n=0;for(let k=0;k<GW*GH;k+=5)if(E[k]>0)smp[n++]=E[k];
    smp.subarray(0,n).sort();
    const ref=n?smp[floor(n*.997)]*2.2:1,lm=Math.log(1+ref);
    // E is always a whole number of sixteenths, so its tone comes from a table up to ref (past it the tone is the same)
    const tone=e=>round(sat(pow(sat(Math.log(1+e)/lm),gam)*.97)*512),NL=min(1<<18,Math.ceil(ref*16)+1),lut=new Uint16Array(NL);
    for(let q=0;q<NL;q++)lut[q]=tone(q/16);
    const cv=offscreen(GW,GH),cx=cv.getContext('2d'),img=cx.createImageData(GW,GH),px=img.data;
    for(let k=0,q=0;k<GW*GH;k++,q+=4){
      const e=E[k]*16,col=rgbRamp[e<NL?lut[e|0]:tone(E[k])];
      px[q]=col[0];px[q+1]=col[1];px[q+2]=col[2];px[q+3]=255;
    }
    cx.putImageData(img,0,0);
    C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';
    C.drawImage(cv,0,0,W,H);
  }
