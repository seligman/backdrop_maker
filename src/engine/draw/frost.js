  function frost(){
    rect(radial(W/2,H/2,hypot(W,H)*.6,blend(p[0],p[1],.5),p[0]));
    // A page background grows the crystals on a grid 1.5 times as coarse (cell about 4.5). They are fractal, so 1.5^1.4 times
    // fewer particles cover the same area, and lines 1.5^.5 times as wide give them about the same weight.
    const pg=!!state.page,K=pg?1.5:1,GW=round(640/K)|0,GH=round(360/K)|0,cell=W/GW,mode=v.seeds,N=round(v.growth*[.4,.75,1,.8][mode]/K**1.4)|0,stick=(120-v.thick)/100,rg=random(5);
    const occ=new Uint8Array(GW*GH),par=new Int32Array(N+700).fill(-1),px=new Int16Array(N+700),py=new Int16Array(N+700);
    const idx=new Int32Array(GW*GH).fill(-1);
    const seeds=[];
    if(mode==0)seeds.push({x:GW*(.4+.2*rg())|0,y:GH*(.4+.2*rg())|0});
    else if(mode==1)for(let k=0;k<3;k++)seeds.push({x:floor(GW*((k+.5)/3+(rg()-.5)*.12))|0,y:floor(GH*(.5+(k%2?.2:-.2)+(rg()-.5)*.12))|0});
    else if(mode==2)for(let k=0;k<6;k++)seeds.push({x:floor(GW*((k%3+.5+(rg()-.5)*.35)/3))|0,y:floor(GH*((floor(k/3)+.5+(rg()-.5)*.35)/2))|0});
    else seeds.push({x:GW>>1,y:GH-4,line:true,top:GH-4});
    for(const s of seeds){s.n=0;s.q=0;s.c=1}
    // The walk, the glow image and the link paths are small functions that get every array and number they use as
    // arguments (they call only each other, and the seeded random they are handed), so WebKit compiles them early;
    // inline in this function they ran in a slow tier for the first repaints. Integers reach them as int32 (|0), other
    // numbers in a Float64Array: WebKit's fast code checks each argument's type on entry, and a number that comes as an
    // int on one paint and as a double on the next sends every call back to a slow tier.
    // Z: the particle count. busy: particles in each 8 x 8 block and its 8 neighbours; near: occupied 8-neighbours of each cell
    const Z=new Int32Array(1),CW=GW>>3,CH=GH>>3,CS=CW+2,busy=new Uint16Array(CS*(CH+2)),near=new Uint8Array(GW*GH);
    const nbr=new Int32Array([1,-1,GW,-GW,GW+1,-GW+1,GW-1,-GW-1]),cbr=new Int32Array([0,1,-1,CS,-CS,CS+1,CS-1,-CS+1,-CS-1]);
    // page: each cell's distance to the nearest particle (in cells, the larger of x and y, up to 6), so a walker
    // with room around it jumps that far less 1.5 in one step instead of wandering there one cell at a time
    const dist=pg?new Uint8Array(GW*GH).fill(6):null,UX=new Float32Array(64),UY=new Float32Array(64);
    for(let k=0;k<64;k++){UX[k]=cos(k*T/64);UY[k]=sin(k*T/64)}
    function put(x,y,pa,Z,occ,idx,px,py,par,busy,near,dist,nbr,cbr,GW,GH,CS){
      const i=y*GW+x,c=((y>>3)+1)*CS+(x>>3)+1,n=Z[0];occ[i]=1;idx[i]=n;px[n]=x;py[n]=y;par[n]=pa;Z[0]=n+1;
      for(let q=0;q<9;q++)busy[c+cbr[q]]++;
      for(let q=0;q<8;q++){const k=i+nbr[q];if(k>=0&&k<GW*GH)near[k]=1}
      if(dist!==null){
        const b1=y+5<GH-1?y+5:GH-1,a0=x-5>0?x-5:0,a1=x+5<GW-1?x+5:GW-1;
        for(let b=y-5>0?y-5:0;b<=b1;b++){
          const e=b<y?y-b:b-y,o=b*GW;
          for(let a=a0;a<=a1;a++){const f=a<x?x-a:a-x,d=e>f?e:f;if(d<dist[o+a])dist[o+a]=d}
        }
      }
    }
    for(const s of seeds){
      if(s.line)for(let x=3;x<GW-3;x++)put(x,GH-4,x>3?Z[0]-1:-1,Z,occ,idx,px,py,par,busy,near,dist,nbr,cbr,GW,GH,CS);
      else put(s.x,s.y,-1,Z,occ,idx,px,py,par,busy,near,dist,nbr,cbr,GW,GH,CS);
    }
    const DX=new Int32Array([1,-1,0,0,1,1,-1,-1]),DY=new Int32Array([0,0,1,-1,1,-1,1,-1]),FP=new Float64Array([stick]);
    // one particle's walk from launch until it sticks or strays
    function walk(s,rg,FP,Z,occ,idx,px,py,par,busy,near,dist,nbr,cbr,UX,UY,DX,DY,GW,GH,CS){
      let x,y,L,kill;const line=!!s.line,sx=s.x,sy=s.y,top=s.top,stick=FP[0],T=2*Math.PI;
      if(line){
        L=GH-4-top+10;y=Math.max(3,top-12);x=3+rg()*(GW-6);kill=L*3+20;
      }else{
        const rms=Math.sqrt(s.q/s.c);L=rms*1.5+8;kill=L*2.4+10;const a0=rg()*T;x=sx+Math.cos(a0)*L;y=sy+Math.sin(a0)*L;
      }
      const kk=kill*kill;
      for(let it=0;it<6000;it++){
        const ix=Math.round(x)|0,iy=Math.round(y)|0;
        if(ix<2||iy<2||ix>=GW-2||iy>=GH-2)return;
        const ddx=x-sx,ddy=y-sy;
        if(line){if(y>GH-3||y<top-40)return}
        else if(ddx*ddx+ddy*ddy>kk)return;
        const ii=iy*GW+ix;let nb=-1;
        if(near[ii])for(let q=0;q<8;q++){const j=idx[ii+nbr[q]];if(j>=0){nb=j;break}}
        if(nb>=0&&!occ[ii]&&rg()<stick){
          put(ix,iy,nb,Z,occ,idx,px,py,par,busy,near,dist,nbr,cbr,GW,GH,CS);
          if(line)s.top=s.top<iy?s.top:iy;else{s.q+=ddx*ddx+ddy*ddy;s.c++}
          return;
        }
        if(!busy[((iy>>3)+1)*CS+(ix>>3)+1]){const a=rg()*T;x+=Math.cos(a)*7;y+=Math.sin(a)*7}
        else if(dist!==null&&dist[ii]>2){const k=(rg()*64)|0,r=dist[ii]-1.5;x+=UX[k]*r;y+=UY[k]*r}
        else{const q=Math.floor(rg()*8);x+=DX[q];y+=DY[q]}
      }
    }
    // the growth: each particle is launched around the crystal that has had fewest
    function grow(seeds,line,N,rg,FP,Z,occ,idx,px,py,par,busy,near,dist,nbr,cbr,UX,UY,DX,DY,GW,GH,CS){
      const end=N+Z[0],top=GH*.3;let guard=0;
      while(Z[0]<end&&guard++<N*60&&!(line&&seeds[0].top<top)){
        let s=seeds[0];for(const q of seeds)if(q.n<s.n)s=q;s.n++;
        walk(s,rg,FP,Z,occ,idx,px,py,par,busy,near,dist,nbr,cbr,UX,UY,DX,DY,GW,GH,CS);
      }
    }
    grow(seeds,mode==3,N,rg,FP,Z,occ,idx,px,py,par,busy,near,dist,nbr,cbr,UX,UY,DX,DY,GW,GH,CS);
    const count=Z[0],nb=28,per=Math.ceil(count/nb)|0,gl=v.glow/100,c0=cell/2,add=rgb(p[0]).reduce((a,b)=>a+b,0)<=384;
    // The page draws the glow (the studio's two wide faint strokes for each batch, the costliest part) as one image:
    // each link's light into the cells at its ends, spread by box blurs about as wide as the strokes.
    function deposit(D0,D1,D2,D3,count,per,nb,par,px,py,GW,GP,rgbs){
      const k5=GP[0],sc=GP[1];
      for(let i=0;i<count;i++){
        const q=par[i];if(q<0)continue;
        const t=Math.floor(i/per)/(nb-1),u=.1+.9*t,c=rgbs[Math.round(512*(u<0?0:u>1?1:u))],e=(2.6-1.5*t)*k5*(px[q]!==px[i]&&py[q]!==py[i]?1.414:1)*sc/2;
        for(let m=0;m<2;m++){const k=m?py[q]*GW+px[q]:py[i]*GW+px[i];D0[k]+=c[0]*e;D1[k]+=c[1]*e;D2[k]+=c[2]*e;D3[k]+=e}
      }
    }
    // a box blur r cells each way, the edges held: across each row, then down every column at once (acc holds the
    // columns' running sums, so the cells are read in order)
    function hrow(A,tmp,o,GW,r,f){
      const mx=GW-1;let a=0;for(let x=-r;x<=r;x++)a+=A[o+(x<0?0:x>mx?mx:x)];
      for(let x=0;x<GW;x++){tmp[o+x]=a*f;const j=x+r+1,k=x-r;a+=A[o+(j<mx?j:mx)]-A[o+(k>0?k:0)]}
    }
    function vadd(acc,tmp,o,GW){for(let x=0;x<GW;x++)acc[x]+=tmp[o+x]}
    function vrow(A,acc,tmp,o,j,k,GW,f){for(let x=0;x<GW;x++){A[o+x]=acc[x]*f;acc[x]+=tmp[j+x]-tmp[k+x]}}
    function blur(A,tmp,acc,GW,GH,r){
      const f=1/(2*r+1),my=GH-1;
      for(let y=0;y<GH;y++)hrow(A,tmp,y*GW,GW,r,f);
      acc.fill(0);for(let y=-r;y<=r;y++)vadd(acc,tmp,(y<0?0:y>my?my:y)*GW,GW);
      for(let y=0;y<GH;y++){const j=y+r+1,k=y-r;vrow(A,acc,tmp,y*GW,(j<my?j:my)*GW,(k>0?k:0)*GW,GW,f)}
    }
    function sum(A,B,n){for(let k=0;k<n;k++)A[k]=.24*B[k]+.245*A[k]}
    function pixels(dd,D0,D1,D2,D3,n,add){
      for(let k=0,o=0;k<n;k++,o+=4){
        const a=D3[k];
        if(add){dd[o]=D0[k];dd[o+1]=D1[k];dd[o+2]=D2[k];dd[o+3]=255}
        else if(a>0){dd[o]=D0[k]/a;dd[o+1]=D1[k]/a;dd[o+2]=D2[k]/a;dd[o+3]=255*(1-Math.exp(-a))}
      }
    }
    const glowImage=()=>{
      const n=GW*GH,D=[0,1,2,3].map(()=>new Float32Array(n)),tmp=new Float32Array(n),acc=new Float64Array(GW);
      deposit(D[0],D[1],D[2],D[3],count,per,nb,par,px,py,GW,new Float64Array([K**.5,1.6*gl/cell]),rgbRamp);
      for(const A of D){const B=A.slice();blur(B,tmp,acc,GW,GH,1);blur(A,tmp,acc,GW,GH,2);blur(A,tmp,acc,GW,GH,2);sum(A,B,n)}
      const gc=offscreen(GW,GH),g=gc.getContext('2d'),img=g.createImageData(GW,GH);
      pixels(img.data,D[0],D[1],D[2],D[3],n,add);
      g.putImageData(img,0,0);C.drawImage(gc,0,0,W,H);
    };
    // Old branches dim, new ones pale. The page draws each link as a curve from the middle of its parent's link to its
    // own middle, and on to its end where nothing grows from it, so the coarser grid's steps read as bent twigs.
    function leaves(par,count){const kid=new Uint8Array(count);for(let i=0;i<count;i++)if(par[i]>=0)kid[par[i]]=1;return kid}
    function curves(ctx,i0,i1,par,px,py,kid,LP){
      const cell=LP[0],c0=LP[1];
      for(let i=i0;i<i1;i++){
        const q=par[i];if(q<0)continue;
        const g=par[q],ax=px[q]*cell+c0,ay=py[q]*cell+c0,bx=px[i]*cell+c0,by=py[i]*cell+c0,mx=(ax+bx)/2,my=(ay+by)/2;
        if(g<0){ctx.moveTo(ax,ay);ctx.lineTo(mx,my)}else{ctx.moveTo((px[g]*cell+c0+ax)/2,(py[g]*cell+c0+ay)/2);ctx.quadraticCurveTo(ax,ay,mx,my)}
        if(!kid[i])ctx.lineTo(bx,by);
      }
    }
    // Light palettes (drawn over, not added): the curve through a particle's parent takes the parent's batch and colour,
    // and only the stub to a leaf takes its own, so a late particle that sticks deep inside a crystal is a short tip in
    // the newest colour there (as in the studio), not a dash half a link longer.
    function joints(ctx,ord,a,b,par,px,py,LP){
      const cell=LP[0],c0=LP[1];
      for(let k=a;k<b;k++){
        const i=ord[k],q=par[i],g=par[q],ax=px[q]*cell+c0,ay=py[q]*cell+c0,mx=(ax+px[i]*cell+c0)/2,my=(ay+py[i]*cell+c0)/2;
        if(g<0){ctx.moveTo(ax,ay);ctx.lineTo(mx,my)}else{ctx.moveTo((px[g]*cell+c0+ax)/2,(py[g]*cell+c0+ay)/2);ctx.quadraticCurveTo(ax,ay,mx,my)}
      }
    }
    function stubs(ctx,i0,i1,par,px,py,kid,LP){
      const cell=LP[0],c0=LP[1];
      for(let i=i0;i<i1;i++){
        const q=par[i];if(q<0||kid[i])continue;
        const bx=px[i]*cell+c0,by=py[i]*cell+c0;ctx.moveTo((px[q]*cell+c0+bx)/2,(py[q]*cell+c0+by)/2);ctx.lineTo(bx,by);
      }
    }
    // the particles with a parent, ordered by their parent's batch (st: where each batch starts)
    function byParent(par,count,per,nb,ord,st){
      for(let i=0;i<count;i++){const q=par[i];if(q>=0)st[(q/per|0)+1]++}
      for(let b=0;b<nb;b++)st[b+1]+=st[b];
      const at=st.slice(0,nb);for(let i=0;i<count;i++){const q=par[i];if(q>=0)ord[at[q/per|0]++]=i}
    }
    function lines(ctx,i0,i1,par,px,py,LP){
      const cell=LP[0],c0=LP[1];
      for(let i=i0;i<i1;i++){const q=par[i];if(q<0)continue;ctx.moveTo(px[q]*cell+c0,py[q]*cell+c0);ctx.lineTo(px[i]*cell+c0,py[i]*cell+c0)}
    }
    const LP=new Float64Array([cell,c0]),kid=pg?leaves(par,count):null,lit=pg&&!add,ord=lit?new Int32Array(count):null,st=lit?new Int32Array(nb+1):null;
    if(lit)byParent(par,count,per,nb,ord,st);
    const links=(b0,b1)=>{
      for(let b=b0;b<b1;b++){
        const t=b/(nb-1),col=shade(.1+.9*t),i0=b*per,i1=min(count,i0+per)|0,w=(2.6-1.5*t)*K**.5;
        C.beginPath();
        if(lit){joints(C,ord,st[b],st[b+1],par,px,py,LP);stubs(C,i0,i1,par,px,py,kid,LP)}
        else if(pg)curves(C,i0,i1,par,px,py,kid,LP);
        else{lines(C,i0,i1,par,px,py,LP);line(col,w*7,.035*gl);line(col,w*3,.08*gl)}
        line(col,w,.55+.3*t);
      }
    };
    C.globalCompositeOperation=add?'lighter':'source-over';
    C.lineCap='round';
    // On light palettes each batch's glow strokes in the studio veil the older lines, so the crystals' centres are a pale
    // haze; the page draws its glow image over the oldest 80% of the batches and under the newest.
    const B0=lit&&gl>0?round(nb*.8):0;
    links(0,B0);
    if(pg&&gl>0)glowImage();
    links(B0,nb);
    // pale dots on the newest tips (on the page in one path: its dots never overlap)
    const d0=max(0,count-round(1500/K**1.4)),dr=1.6*K**.5,dot=alpha(p[4],.6);
    if(pg){C.beginPath();for(let i=d0;i<count;i+=2){const x=px[i]*cell+c0,y=py[i]*cell+c0;C.moveTo(x+dr,y);C.arc(x,y,dr,0,T)}C.fillStyle=dot;C.fill()}
    else for(let i=d0;i<count;i+=2)circle(px[i]*cell+c0,py[i]*cell+c0,dr,dot);
    C.globalCompositeOperation='source-over';
    rect(radial(W/2,H/2,hypot(W,H)*.55,alpha(p[0],0),[.6,alpha(p[0],.1)],alpha(p[0],.6)));
  }
