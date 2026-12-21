  function collatz(){
    // every number up to N is a node of the Collatz tree; each tree edge turns by a fixed angle by parity.
    // All bundles draw the same tree with their own turn angles, so a strand is drawn once, not once per start value.
    const nb=v.bundles,N=v.strands,lean=v.lean/100,hgt=v.height/100,curl=v.curl*rad;
    const rb=random(31),Min=Math.min,sd0=floor(rb()*2);
    const ids=[1],par=[-1],cnt=[0],idx=new Map([[1,0]]);
    for(let n=2;n<=N;n++){
      const tr=[];let m=n;
      while(!idx.has(m)){tr.push(m);m=m%2?3*m+1:m/2}
      let pi=idx.get(m);
      for(let i=tr.length-1;i>=0;i--){ids.push(tr[i]);par.push(pi);cnt.push(0);pi=ids.length-1;idx.set(tr[i],pi)}
    }
    for(let n=2;n<=N;n++){let i=idx.get(n);while(i>0){cnt[i]++;i=par[i]}}
    const M=ids.length,depth=new Int32Array(M);let maxd=1;
    for(let i=1;i<M;i++){depth[i]=depth[par[i]]+1;if(depth[i]>maxd)maxd=depth[i]}
    C.fillStyle=vertical(0,H,p[0],blend(p[0],p[1],.9));C.fillRect(0,0,W,H);
    const lr=rgb(p[0]),light=(lr[0]*.3+lr[1]*.59+lr[2]*.11)>140;
    // a pool of light at the foot of the kelp gives the eye somewhere to land
    halo(W*.5,H*.92,W*.62,light?p[2]:p[3],light?.28:.34);halo(W*.5,H*.78,W*.34,light?p[1]:p[4],light?.18:.14);
    C.globalCompositeOperation=light?'source-over':'lighter';
    const X=new Float32Array(M),Y=new Float32Array(M),TH=new Float32Array(M);
    const LV=15,CV=6;
    for(let b=0;b<nb;b++){
      const bx=W*(.06+.88*(b+.15+rb()*.7)/nb),by=H+20,hue=rb()*.35;
      const dir=(b+sd0)%2?1:-1,B=curl*(.8+.4*rb()),A=B*(.63-.2*lean*(.6+.8*rb())*(rb()<.5?-1:1)),h0=-P/2+(bx/W-.5)*.25+(rb()-.5)*.1-dir*.12;
      TH[0]=h0;X[0]=0;Y[0]=0;
      const rises=[];
      for(let i=1;i<M;i++){
        const q=par[i];TH[i]=TH[q]+dir*(ids[i]%2?-B:A);
        X[i]=X[q]+cos(TH[i]);Y[i]=Y[q]+sin(TH[i]);
        if(cnt[i]>=3)rises.push(-Y[i]);
      }
      rises.sort((u,w)=>u-w);
      const rise=rises.length?max(4,rises[floor(rises.length*.85)]):10,k=H*hgt*(.8+.35*rb())/rise;
      const buckets=new Array(LV*CV);
      for(let i=1;i<M;i++){
        const q=par[i],x0=bx+X[q]*k,y0=by+Y[q]*k,x1=bx+X[i]*k,y1=by+Y[i]*k;
        if((y0<-60&&y1<-60)||(x0<-200&&x1<-200)||(x0>W+200&&x1>W+200))continue;
        const lv=Min(LV-1,floor(Math.log(1+cnt[i])*1.7)),cv=Min(CV-1,floor(depth[i]/maxd*CV*1.25));
        (buckets[lv*CV+cv]||(buckets[lv*CV+cv]=[])).push(x0,y0,x1,y1);
      }
      for(let key=0;key<buckets.length;key++){
        const seg=buckets[key];if(!seg)continue;
        const lv=floor(key/CV),cv=key%CV;
        C.beginPath();
        for(let j=0;j<seg.length;j+=4){C.moveTo(seg[j],seg[j+1]);C.lineTo(seg[j+2],seg[j+3])}
        line(shade(sat((light?.62:.42)+.4*cv/(CV-1)+hue)),1.1+.1*lv,1-pow(light?.8:.88,(exp(lv/1.7)-1)));
      }
    }
    C.globalCompositeOperation='source-over';
    rect(vertical(0,H*.4,alpha(p[0],.8),alpha(p[0],0)),0,0,W,H*.4);
    rect(vertical(H-240,H,alpha(p[2],0),alpha(p[2],.3)),0,H-240,W,240);
  }
