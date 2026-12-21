  function maze(){
    const d=v.path+v.wall,a=v.wall/2,h=d/2,q=v.round/100,mode=v.layout,cut=mode!==3&&mode!==5;
    const nx=Math.ceil(W/d)+3,ny=Math.ceil(H/d)+3,N=nx*ny,ox=W/2-(nx-1)*d/2,oy=H/2-(ny-1)*d/2;
    const DX=[1,0,-1,0],DY=[0,1,0,-1],nb=(k,r)=>{const i=k%nx+DX[r],j=(k/nx|0)+DY[r];return i<0||j<0||i>=nx||j>=ny?-1:i+j*nx};
    const lum=c=>{const [r,g,b]=rgb(c);return .3*r+.59*g+.11*b},L0=lum(p[0]);
    const fix=c=>{let t=0;while(t<1&&abs(lum(blend(c,p[4],t))-L0)<60)t+=.125;return blend(c,p[4],t)};
    const pal=[p[1],p[4],p[3],p[2],blend(p[1],p[4],.5),blend(p[2],p[4],.45)].map(fix);
    // the colour ramp for Gradient and By path: whichever order of the palette keeps its blends the most colourful
    const chr=c=>{const q=rgb(c);return max(...q)-min(...q)},mud=r=>min(...r.slice(1).map((c,i)=>2*chr(blend(r[i],c,.5))/(chr(r[i])+chr(c)+30)));
    const route=[[p[1],blend(p[1],p[4],.5),p[4],p[3],p[2]],[p[1],p[2],p[3],p[4]]].map(r=>r.map(fix)).sort((x,y)=>mud(y)-mud(x))[0],RL=route.length-1;
    // a weighted ink, avoiding the hue families (pale teal goes with teal, pink with coral) of its neighbours
    function ink(r,ban,wt=[.3,.22,.22,.13,.08,.05]){
      const fam=[0,1,2,3,0,3],bf=new Set([...ban].map(i=>fam[i]));
      let ok=wt.map((x,i)=>bf.has(fam[i])?0:x);if(!ok.some(x=>x))ok=wt.map((x,i)=>ban.has(i)?0:x);if(!ok.some(x=>x))ok=wt;
      let s=0;for(const x of ok)s+=x;let u=r()*s;for(let i=0;i<6;i++)if((u-=ok[i])<0)return i;return 0;
    }
    // the maze: a growing tree over the wall posts
    const mk=new Uint8Array(N),seen=new Uint8Array(N),from=new Int8Array(N).fill(-1);
    const rm=random(11),t=v.runs/100,newest=mix(.3,.97,t),straight=mix(.05,.6,t);
    const root=floor(nx*mix(.3,.7,rm()))+floor(ny*mix(.3,.7,rm()))*nx,act=[root];seen[root]=1;
    while(act.length){
      const k=rm()<newest?act.length-1:floor(rm()*act.length),c=act[k],o=[];
      for(let r=0;r<4;r++){const n=nb(c,r);if(n>=0&&!seen[n])o.push(r)}
      if(!o.length){act.splice(k,1);continue}
      const r=o.includes(from[c])&&rm()<straight?from[c]:o[floor(rm()*o.length)],n=nb(c,r);
      mk[c]|=1<<r;mk[n]|=1<<(r+2&3);seen[n]=1;from[n]=r;act.push(n);
    }
    // colour layout: grp = connected colour region (walls never join across regions), col = index into pal
    const grp=new Int32Array(N),col=new Int32Array(N),rl=random(20+mode);
    let ng=1;
    if(mode===0){
      // regions flood along the maze itself from scattered sources, nearest first, so their borders interlock
      const D=330*sqrt(d/36)/d,ns=max(4,round(N/(D*D))),S=[],Q=[];grp.fill(-1);
      const push=(n,s,b)=>{const [sx,sy,sw]=S[s],e=hypot(n%nx-sx,(n/nx|0)-sy)-sw;(Q[max(b,floor(e*3))]||=[]).push(n*4096+s)};
      for(let s=0;s<ns;s++){const k=floor(rl()*N);S.push([k%nx,k/nx|0,rl()*rl()*D*.6]);push(k,s,0)}
      for(let b=0;b<Q.length;b++)if(Q[b])for(const x of Q[b]){
        const k=x>>12,s=x&4095;if(grp[k]>=0)continue;grp[k]=s;
        for(let r=0;r<4;r++)if(mk[k]>>r&1){const n=nb(k,r);if(grp[n]<0)push(n,s,b)}
      }ng=ns;
    }else if(mode===1){
      grp.fill(-1);ng=0;
      for(let k0=0;k0<N;k0++){
        if(grp[k0]>=0)continue;const q2=[k0],size=floor(mix(4,24,rl()**1.4));grp[k0]=ng;
        for(let u=0;u<q2.length&&q2.length<size;u++)for(let r=0;r<4;r++){const n=nb(q2[u],r);if(mk[q2[u]]>>r&1&&grp[n]<0&&q2.length<size){grp[n]=ng;q2.push(n)}}
        ng++;
      }
    }else if(mode===2){
      const B=max(1,round(75/d)),fx=rl()<.5,fy=rl()<.5,tr=rl()<.5,oi=floor(rl()*B),oj=floor(rl()*B);
      let n=1;while(n*B<max(nx,ny)+B)n*=2;
      const band=new Int32Array(n*n);for(let i=0,c=0;i<n*n;i++){if(c--<=0){ng++;c=floor(mix(8,22,rl()))}band[i]=ng}
      for(let k=0;k<N;k++){
        let x=floor((k%nx+oi)/B),y=floor(((k/nx|0)+oj)/B),z=0;if(fx)x=n-1-x;if(fy)y=n-1-y;if(tr)[x,y]=[y,x];
        for(let s=n>>1;s>0;s>>=1){const rx=x&s?1:0,ry=y&s?1:0;z+=s*s*((3*rx)^ry);if(!ry){if(rx){x=n-1-x;y=n-1-y}[x,y]=[y,x]}}
        grp[k]=band[z];
      }ng++;
    }else if(mode===4){
      const ci=mix(.38,.62,rl())*nx,cj=mix(.38,.62,rl())*ny,bw=max(2,110/d);
      for(let k=0;k<N;k++){const e=max(abs(k%nx-ci),abs((k/nx|0)-cj));grp[k]=floor(e/bw);ng=max(ng,grp[k]+1)}
    }else col.fill(-1);
    const isl=new Uint8Array(N);
    function lone(){
      for(let k=0;k<N;k++){
        if(isl[k])continue;const o=[];let same=0;
        for(let r=0;r<4;r++){const n=nb(k,r);if(n>=0&&!isl[n]){o.push(n);if(grp[n]===grp[k])same=1}}
        if(!same&&o.length){const n=o[floor(rl()*o.length)];grp[k]=grp[n];col[k]=col[n]}
      }
    }
    if(cut){
      lone();
      const adj=Array.from({length:ng},()=>new Set()),gi=new Int32Array(ng).fill(-1);
      for(let k=0;k<N;k++)for(let r=0;r<2;r++){const n=nb(k,r);if(n>=0&&grp[n]!==grp[k]){adj[grp[k]].add(grp[n]);adj[grp[n]].add(grp[k])}}
      const sz=new Int32Array(ng);for(let k=0;k<N;k++)sz[grp[k]]++;
      const order=[...sz.keys()].sort((x,y)=>sz[y]-sz[x]),avg=N/order.filter(G=>sz[G]).length;
      for(const G of order)gi[G]=ink(rl,new Set([...adj[G]].map(x=>gi[x])),sz[G]>1.4*avg?[.38,.26,.26,.07,.02,.01]:undefined);
      for(let k=0;k<N;k++)col[k]=gi[grp[k]];
    }
    // square islands: closed rings of wall around one or two cells, some with a second ring inside
    const ri=random(33);let gid=ng+1;
    function ring(i0,j0,w,h,c){
      for(let i=i0;i<i0+w;i++)for(let j=j0;j<j0+h;j++){
        const k=i+j*nx;if(i>i0&&i<i0+w-1&&j>j0&&j<j0+h-1)continue;
        isl[k]=1;grp[k]=gid;col[k]=c;
        for(let r=0;r<4;r++)if(mk[k]>>r&1){mk[nb(k,r)]&=~(1<<(r+2&3));mk[k]&=~(1<<r)}
      }
      for(let i=i0;i<i0+w;i++)for(let j=j0;j<j0+h;j++){
        const k=i+j*nx;if(!isl[k]||grp[k]!==gid)continue;
        if(i<i0+w-1&&(j===j0||j===j0+h-1)){mk[k]|=1;mk[k+1]|=4}
        if(j<j0+h-1&&(i===i0||i===i0+w-1)){mk[k]|=2;mk[k+nx]|=8}
      }gid++;
    }
    if(v.islands)for(let c=0,n=round(N/55);c<n;c++){
      const kind=ri(),big=kind<.1,flip=!big&&kind<.22&&ri()<.5,ww=big?4:kind<.22&&!flip?3:2,hh=big?4:flip?3:2;
      const i0=floor(ri()*(nx-ww)),j0=floor(ri()*(ny-hh));let free=true;
      for(let i=i0-1;i<=i0+ww;i++)for(let j=j0-1;j<=j0+hh;j++)if(i>=0&&j>=0&&i<nx&&j<ny&&isl[i+j*nx])free=false;
      if(!free)continue;
      const base=col[i0+1+(j0+1)*nx],c1=ink(ri,new Set([base]),[.2,.2,.2,.2,.11,.09]);
      ring(i0,j0,ww,hh,c1);if(ww===4)ring(i0+1,j0+1,2,2,ink(ri,new Set([c1,base]),[.2,.2,.2,.2,.11,.09]));
    }
    lone();
    // walls only join within a colour region; then every region is reconnected into one tree
    const par=new Int32Array(N).map((_,i)=>i),find=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
    const cand=[],rr=random(44);
    for(let k=0;k<N;k++)for(let r=0;r<2;r++){
      const n=nb(k,r);if(n<0)continue;
      if(mk[k]>>r&1){if(grp[n]!==grp[k]){mk[k]&=~(1<<r);mk[n]&=~(1<<(r+2))}else par[find(k)]=find(n)}
      else if(!isl[k]&&!isl[n]&&grp[n]===grp[k])cand.push(k*2+r);
    }
    for(let i=cand.length-1;i>0;i--){const j=floor(rr()*(i+1)),x=cand[i];cand[i]=cand[j];cand[j]=x}
    for(const e of cand){const k=e>>1,r=e&1,n=nb(k,r),A=find(k),B=find(n);if(A!==B){par[A]=B;mk[k]|=1<<r;mk[n]|=1<<(r+2)}}
    // draw: each post is a tile, its outline traced clockwise with rounded corners, batched by colour
    rect(radial(W/2,H/2,1150,blend(p[0],p[4],.035),p[0]));
    function tile(x,y,m){
      if(!m){const r=q*a;C.moveTo(x,y-a);C.arcTo(x+a,y-a,x+a,y+a,r);C.arcTo(x+a,y+a,x-a,y+a,r);C.arcTo(x-a,y+a,x-a,y-a,r);C.arcTo(x-a,y-a,x,y-a,r);C.closePath();return}
      const V=[],turn=m===3||m===6||m===12||m===9,e=h+.6;
      const add=(k,u,w,r)=>V.push(k===0?[x+u,y+w,r]:k===1?[x-w,y+u,r]:k===2?[x-u,y-w,r]:[x+w,y-u,r]);
      for(let k=0;k<4;k++){
        const A=m>>k&1,B=m>>(k+1&3)&1;
        if(A)add(k,e,-a,0),add(k,e,a,0);
        if(A&&B)add(k,a,a,q*(h-a));else if(!A&&!B)add(k,a,a,q*(turn?h+a:a));
      }
      const n=V.length,s=V.findIndex(z=>!z[2]);C.moveTo(V[s][0],V[s][1]);
      for(let i=1;i<=n;i++){const P1=V[(s+i)%n],P2=V[(s+i+1)%n];C.arcTo(P1[0],P1[1],P2[0],P2[1],P1[2])}
      C.closePath();
    }
    // Gradient and By path: a colour field interpolated along each wall, filled into the walls as a pixel pattern
    // (sampled at most twice per design unit, then scaled up: the field varies over whole path widths)
    const bucket=pal.map(()=>[]),flow=[];for(let k=0;k<N;k++)(cut||isl[k]?bucket[col[k]]:flow).push(k);
    if(flow.length){
      const U=new Float32Array(N),off=[1,nx,-1,-nx],lut=Array.from({length:256},(_,i)=>{const u=i/255*RL,k=min(RL-1,floor(u));return rgb(blend(route[k],route[k+1],u-k))});
      if(mode===3){const th=rl()*T,c=cos(th),s2=sin(th),span=abs(W*c)+abs(H*s2);for(let k=0;k<N;k++){const x=ox+k%nx*d,y=oy+(k/nx|0)*d;U[k]=sat(.5+((x-W/2)*c+(y-H/2)*s2)/span+.07*fbm(x/500,y/500,3))}}
      else{
        const per=max(40,round(2600/d)),D=new Int32Array(N).fill(-1),Q=[flow.includes(root)?root:flow[0]];D[Q[0]]=0;
        for(let i=0;i<Q.length;i++){const k=Q[i];for(let r=0;r<4;r++)if(mk[k]>>r&1&&D[k+off[r]]<0){D[k+off[r]]=D[k]+1;Q.push(k+off[r])}}
        for(const k of flow)U[k]=(1-cos(D[k]/per*T))/2;
      }
      const gs=min(s,2),w=Math.ceil(canvas.width*gs/s),h2=Math.ceil(canvas.height*gs/s),buf=offscreen(w,h2),img=buf.getContext('2d').createImageData(w,h2),px=img.data;
      for(let j=0,o=0;j<h2;j++){
        const gy=((j+.5)/gs-oy)/d,y0=round(gy),fy=gy-y0,ay=abs(fy);
        for(let i=0;i<w;i++,o+=4){
          const gx=((i+.5)/gs-ox)/d,x0=round(gx),fx=gx-x0,ax=abs(fx),k=x0+y0*nx,r=ax>ay?(fx>0?0:2):(fy>0?1:3);
          let u=U[k];if(mk[k]>>r&1)u+=(U[k+off[r]]-u)*max(ax,ay);
          const c=lut[u*255+.5|0];px[o]=c[0];px[o+1]=c[1];px[o+2]=c[2];px[o+3]=255;
        }
      }
      buf.getContext('2d').putImageData(img,0,0);C.beginPath();for(const k of flow)tile(ox+k%nx*d,oy+(k/nx|0)*d,mk[k]);
      C.save();C.setTransform(1,0,0,1,0,0);const pt=C.createPattern(buf,'no-repeat');pt.setTransform(new DOMMatrix([s/gs,0,0,s/gs,0,0]));C.fillStyle=pt;C.fill();C.restore();
    }
    bucket.forEach((ks,c)=>{if(!ks.length)return;C.beginPath();for(const k of ks)tile(ox+k%nx*d,oy+(k/nx|0)*d,mk[k]);fill(pal[c])});
  }
