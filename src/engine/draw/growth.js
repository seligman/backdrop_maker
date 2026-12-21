  function growth(){
    // Folds grow by reaction-diffusion on a fixed grid (a grid cell is a fixed patch of the 1920 x 1080 space),
    // so the pattern is identical at every output size. The fold size sets a scale of g0 cells across; the chemistry
    // runs on a grid 2/3 as fine, with diffusion scaled by the square of that so the folds keep their size, in time
    // steps of 2: under a quarter of the work for the same look. A page background (the kit) uses the same grid, as a
    // coarser one pulls the folds into straight runs along its axes. The grown grid is kept on paint, so relief, tint,
    // palette and output-size changes skip the simulation.
    const g0=round(mix(320,220,sat((v.size-40)/160))),gw=round(g0*2/3),gh=round(gw*H/W),r=gw/g0;
    const S=gw+2,N=S*(gh+2),cellW=W/gw;
    // feed, kill and the diffusion of U (V's is half) for the brain maze and the worms. On the g0 grid diffusion was .2
    // for both, in steps of 1; here it is per step of 2 (so .4) and a little stronger, as the coarser grid's Laplacian
    // falls short at the folds' spacing: 4% for the maze, 9% for the thinner worms (with 4% they come out 2.5% tighter
    // and broken into more, shorter pieces)
    const modes=[[.037,.06,.416],[.046,.063,.436]],F=modes[v.kind][0],K=modes[v.kind][1],D=modes[v.kind][2];
    const relief=v.relief/100,tints=v.tints/100,key=[seed,g0,v.kind].join();
    let G=paint.growth&&paint.growth.key===key?paint.growth.G:null;
    if(!G){
      paint.growth=null;
      const rs=random(21);
      // U and V with a one-cell border that copies the edge, as clamped neighbours would
      let U=new Float32Array(N).fill(1),V=new Float32Array(N),U2=new Float32Array(N),V2=new Float32Array(N);
      const seedCount=round(g0*round(g0*H/W)/500);
      for(let s=0;s<seedCount;s++){
        const cx=floor(rs()*gw),cy=floor(rs()*gh);
        for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){
          const x=cx+a,y=cy+b;if(x<0||y<0||x>=gw||y>=gh)continue;
          const k=(y+1)*S+x+1;U[k]=.5;V[k]=.25;
        }
      }
      for(let y=1;y<=gh;y++)for(let x=1;x<=gw;x++)V[y*S+x]+=.01*rs();
      const edge=M=>{
        for(let y=1;y<=gh;y++){M[y*S]=M[y*S+1];M[y*S+gw+1]=M[y*S+gw]}
        M.copyWithin(0,S,2*S);M.copyWithin((gh+1)*S,gh*S,(gh+1)*S);
      };
      // A 9-point Laplacian, which has no favoured direction (edges 2/3, corners 1/6, centre -10/3: the same diffusion as
      // the 5-point one, which pulls the folds along the grid's axes), with the diffusion above, folded with dt=2 into
      // per-term weights. It is 1/6 of [1 4 1] down then across, minus 6 times the centre: each column's [1 4 1] sum rolls
      // along the row, and rows go in pairs, which share their loads (four per field for two cells, not six).
      const du=D*r*r,dv=D/2*r*r,ku=1-6*du-2*F,kv=1-6*dv-2*(F+K),cu=du/6,cv=dv/6,fd=2*F,S2=2*S;
      const row=(U,V,U2,V2,i)=>{
        let um1=U[i+1],vm1=V[i+1];
        let su0=U[i-S]+4*U[i]+U[i+S],su1=U[i-S+1]+4*um1+U[i+S+1],sv0=V[i-S]+4*V[i]+V[i+S],sv1=V[i-S+1]+4*vm1+V[i+S+1];
        for(const e=i+gw;i<e;){
          i++;
          const um2=U[i+1],vm2=V[i+1],su2=U[i-S+1]+4*um2+U[i+S+1],sv2=V[i-S+1]+4*vm2+V[i+S+1],uvv=2*um1*vm1*vm1;
          U2[i]=ku*um1+cu*(su0+4*su1+su2)-uvv+fd;
          V2[i]=kv*vm1+cv*(sv0+4*sv1+sv2)+uvv;
          su0=su1;su1=su2;sv0=sv1;sv1=sv2;um1=um2;vm1=vm2;
        }
      };
      // rows p and q=p+1 at once: the same sums as row() for each
      const rows=(U,V,U2,V2,i)=>{
        let pu1=U[i+1],qu1=U[i+S+1],pv1=V[i+1],qv1=V[i+S+1];
        let psu0=U[i-S]+4*U[i]+U[i+S],psu1=U[i-S+1]+4*pu1+qu1,qsu0=U[i]+4*U[i+S]+U[i+S2],qsu1=pu1+4*qu1+U[i+S2+1];
        let psv0=V[i-S]+4*V[i]+V[i+S],psv1=V[i-S+1]+4*pv1+qv1,qsv0=V[i]+4*V[i+S]+V[i+S2],qsv1=pv1+4*qv1+V[i+S2+1];
        for(const e=i+gw;i<e;){
          i++;
          const pu2=U[i+1],qu2=U[i+S+1],pv2=V[i+1],qv2=V[i+S+1];
          const psu2=U[i-S+1]+4*pu2+qu2,qsu2=pu2+4*qu2+U[i+S2+1],psv2=V[i-S+1]+4*pv2+qv2,qsv2=pv2+4*qv2+V[i+S2+1];
          const puvv=2*pu1*pv1*pv1,quvv=2*qu1*qv1*qv1;
          U2[i]=ku*pu1+cu*(psu0+4*psu1+psu2)-puvv+fd;V2[i]=kv*pv1+cv*(psv0+4*psv1+psv2)+puvv;
          U2[i+S]=ku*qu1+cu*(qsu0+4*qsu1+qsu2)-quvv+fd;V2[i+S]=kv*qv1+cv*(qsv0+4*qsv1+qsv2)+quvv;
          psu0=psu1;psu1=psu2;qsu0=qsu1;qsu1=qsu2;psv0=psv1;psv1=psv2;qsv0=qsv1;qsv1=qsv2;
          pu1=pu2;qu1=qu2;pv1=pv2;qv1=qv2;
        }
      };
      // one time step, in small functions of their own (WebKit keeps a long hot loop in a big function in a slow tier)
      const step=(U,V,U2,V2)=>{
        edge(U);edge(V);
        let y=1;
        for(;y<gh;y+=2)rows(U,V,U2,V2,y*S);
        if(y===gh)row(U,V,U2,V2,y*S);
      };
      for(let it=0;it<1000;it++){step(U,V,U2,V2);let t=U;U=U2;U2=t;t=V;V=V2;V2=t}
      // height from the V chemical; normalise to its own range so every kind fills the palette the same way.
      // G holds each node's height and its slopes across one cell of the g0 grid (4th-order differences).
      let lo=1e9,hi=-1e9;
      for(let y=1;y<=gh;y++)for(let x=1;x<=gw;x++){const h=V[y*S+x];if(h<lo)lo=h;if(h>hi)hi=h}
      const sc=1/max(.05,hi-lo),at=(x,y)=>(V[(min(gh-1,max(0,y))+1)*S+min(gw-1,max(0,x))+1]-lo)*sc;
      G=new Float32Array(gw*gh*3);
      for(let y=0,o=0;y<gh;y++)for(let x=0;x<gw;x++,o+=3){
        G[o]=at(x,y);
        G[o+1]=(8*(at(x+1,y)-at(x-1,y))-at(x+2,y)+at(x-2,y))*r/12;G[o+2]=(8*(at(x,y+1)-at(x,y-1))-at(x,y+2)+at(x,y-2))*r/12;
      }
      paint.growth={key,G};
    }
    const ox=pick(0,100),oy=pick(0,100),lx=-.6,ly=-.8;
    const cA=rgbRamp[0],R3=3*gw,u=1/r;
    // Shaded here, pixel by pixel as field() would, but what depends on the column alone or the row alone is worked
    // out once: per column the grid cell, its Hermite and bilinear weights, the vignette's x term and the tint's x.
    const w=canvas.width,h=canvas.height,dx=W/w,dy=H/h,img=C.createImageData(w,h),data=img.data;
    // The tint is fbm(x/520+ox, y/520+oy, 2), written out: its first octave's cell and weight in x, and its second
    // octave's x terms, are per column too (the same sums in the same order, so the same values).
    const ci=new Int32Array(w*2),cw=new Float64Array(w*10),amp=.56*.53;
    for(let q=0;q<w;q++){
      const x=(q+.5)*dx,fx=min(max(x/cellW-.5,0),gw-1),i=min(floor(fx),gw-2),a=fx-i;
      const a2=a*a,a3=a2*a,h1a=3*a2-2*a3,vx=(x-W/2)/(W/2),o=q*10,nx=x/520+ox,ni=floor(nx);
      ci[2*q]=i;cw[o]=a;cw[o+1]=1-h1a;cw[o+2]=h1a;cw[o+3]=(a3-2*a2+a)*u;cw[o+4]=(a3-a2)*u;cw[o+5]=1-a;cw[o+6]=vx*vx*.6;
      ci[2*q+1]=ni;cw[o+7]=smooth(nx-ni);cw[o+8]=nx*1.72;cw[o+9]=nx*1.04;
    }
    // one row, in a small function of its own (WebKit keeps a long hot loop in a big function in a slow tier)
    const shadeRow=p=>{
      const y=(p+.5)*dy,fy=min(max(y/cellW-.5,0),gh-1),j=min(floor(fy),gh-2),b=fy-j,b2=b*b,b3=b2*b;
      const h1b=3*b2-2*b3,h0b=1-h1b,k0b=(b3-2*b2+b)*u,k1b=(b3-b2)*u,nb=1-b,vy=(y-H/2)/(H/2),py=vy*vy*.8;
      const ny=y/520+oy,nj=floor(ny),nby=smooth(ny-nj),nj8=nj<<8,ny172=ny*1.72,ny104=ny*1.04;
      for(let q=0,k=p*w*4,c=0;q<w;q++,k+=4,c+=10){
        const a=cw[c],h0a=cw[c+1],h1a=cw[c+2],k0a=cw[c+3],k1a=cw[c+4],na=cw[c+5],o=(j*gw+ci[2*q])*3,o2=o+R3;
        // height by bicubic Hermite from the corners' heights and slopes; slopes bilinear
        const hh=h0b*(h0a*G[o]+h1a*G[o+3]+k0a*G[o+1]+k1a*G[o+4])+h1b*(h0a*G[o2]+h1a*G[o2+3]+k0a*G[o2+1]+k1a*G[o2+4])
          +k0b*(h0a*G[o+2]+h1a*G[o+5])+k1b*(h0a*G[o2+2]+h1a*G[o2+5]);
        const w00=na*nb,w10=a*nb,w01=na*b,w11=a*b;
        const hx=G[o+1]*w00+G[o+4]*w10+G[o2+1]*w01+G[o2+4]*w11,hy=G[o+2]*w00+G[o+5]*w10+G[o2+2]*w01+G[o2+5]*w11;
        const rid=sat(hh*1.25);
        // coral tint drifts slowly across the surface
        let m=(ci[2*q+1]+nj8)&65535,ax=cw[c+7];
        const n0=mix(mix(noiseData[m],noiseData[(m+1)&65535],ax),mix(noiseData[(m+256)&65535],noiseData[(m+257)&65535],ax),nby);
        const x1=cw[c+8]+ny104+8.3,y1=ny172-cw[c+9]+16.7,i1=floor(x1),j1=floor(y1);
        ax=smooth(x1-i1);m=(i1+(j1<<8))&65535;
        const n1=mix(mix(noiseData[m],noiseData[(m+1)&65535],ax),mix(noiseData[(m+256)&65535],noiseData[(m+257)&65535],ax),smooth(y1-j1));
        const tint=.34+.3*tints*(0+n0*.56+n1*amp+.3);
        const lit=sat(.5-(hx*lx+hy*ly)*relief*3.2);
        const vig=1-.28*(cw[c+6]+py);
        const tt=sat((tint*.55+.1)*(.55+.45*rid)+rid*.28*lit*(.4+relief)+.14*(lit-.5)*relief);
        const col=rgbRamp[round(512*sat(tt*vig+ .0))];
        // valleys sink toward the shadow colour
        const sh=sat(1-rid*1.5)*.4;
        data[k]=mix(col[0],cA[0],sh);data[k+1]=mix(col[1],cA[1],sh);data[k+2]=mix(col[2],cA[2],sh);data[k+3]=255;
      }
    };
    for(let p=0;p<h;p++)shadeRow(p);
    C.putImageData(img,0,0);
  }
