  function turing(){
    const kind=+(v.pattern??0);
    // feed, kill, iterations (in time steps of 1). Worms' kill rate was .061 on a grid as fine as Fineness; on the
    // coarser grid below that grows fatter worms, and round blobs start to split (a dark dot in the middle), so it is
    // raised a little to keep the worms' width and coverage
    const presets=[[.0545,.062,1800],[.03,.0625,1500],[.078,.06125,1700]];
    let [f,k,ITER]=presets[kind];
    if(kind===0)f+=pick(-.001,.001);
    // The pattern's scale is Fineness cells across, but the chemistry runs on a grid 2/3 as fine, with diffusion scaled
    // by the square of that so the pattern keeps its size, in time steps of 2: under a quarter of the work for the same
    // look (coarser grids or longer steps turn the worms into blocks or break the labyrinth up). A page background (the
    // kit) runs the labyrinth and spots on a grid 0.6 as fine; worms stay on 2/3 there, as on 0.6 their round blobs come
    // out square. The grown grid is kept on paint, so palette, relief and output-size changes skip it.
    const GF=floor(v.fineness),GW=round(GF*(state.page&&kind<2?.6:2/3)),GH=round(GW*9/16),S=GW+2,N=S*(GH+2),r=GW/GF;
    // Spots spread a little faster on the coarser grid. Where the starting seeds crowd (many for the Fineness) the
    // merged design's spots die back and leave open water that is still empty when the run ends; with its kill rate
    // the coarser grid fills it. So the kill rate rises with the crowding, which keeps the coverage of every Fineness
    // and Starting seeds within a few percent of the merged design's (.0626 at 40 seeds and Fineness 340, .0629 at 160
    // seeds and Fineness 220).
    if(kind===1)k+=.0006*v.seeds/GF;
    const key=[kind,GF,v.seeds,seed,GW].join();
    let G=paint.turing&&paint.turing.key===key?paint.turing.G:null;
    if(!G){
      paint.turing=null;
      let A=new Float32Array(N).fill(1),B=new Float32Array(N),A2=new Float32Array(N),B2=new Float32Array(N);
      const rs=random(11),n=floor(v.seeds*GF/300),sq=round(6*r);
      for(let q=0;q<n;q++){
        const cx=1+floor(rs()*(GW-sq)),cy=1+floor(rs()*(GH-sq));
        for(let y=0;y<sq;y++)for(let x=0;x<sq;x++){const i=(cy+y)*S+cx+x;A[i]=0;B[i]=1}
      }
      for(let y=1;y<=GH;y++)for(let x=1;x<=GW;x++){const i=y*S+x;B[i]=max(B[i],rs()*.02)}
      const wrap=M=>{
        for(let y=1;y<=GH;y++){M[y*S]=M[y*S+GW];M[y*S+GW+1]=M[y*S+1]}
        for(let x=0;x<S;x++){M[x]=M[GH*S+x];M[(GH+1)*S+x]=M[S+x]}
      };
      // a 9-point Laplacian (edges .2, corners .05, centre -1) with Da=1, Db=.5, folded with dt=2 into per-term weights.
      // It is .05 times [1 4 1] down then across, minus 1.8 times the centre: each column's [1 4 1] sum rolls along
      // the row. Rows go in pairs, which share their loads (four per field for two cells, not six).
      const Da=2*r*r,Db=r*r,ka=1-1.8*Da-2*f,kb=1-1.8*Db-2*(f+k),ca=.05*Da,cb=.05*Db,fd=2*f,S2=2*S;
      const row=(A,B,A2,B2,i)=>{
        let am1=A[i+1],bm1=B[i+1];
        let va0=A[i-S]+4*A[i]+A[i+S],va1=A[i-S+1]+4*am1+A[i+S+1],vb0=B[i-S]+4*B[i]+B[i+S],vb1=B[i-S+1]+4*bm1+B[i+S+1];
        for(const e=i+GW;i<e;){
          i++;
          const am2=A[i+1],bm2=B[i+1],va2=A[i-S+1]+4*am2+A[i+S+1],vb2=B[i-S+1]+4*bm2+B[i+S+1],ab=2*am1*bm1*bm1;
          A2[i]=ka*am1+ca*(va0+4*va1+va2)-ab+fd;
          B2[i]=kb*bm1+cb*(vb0+4*vb1+vb2)+ab;
          va0=va1;va1=va2;vb0=vb1;vb1=vb2;am1=am2;bm1=bm2;
        }
      };
      // rows p and q=p+1 at once: the same sums as row() for each
      const rows=(A,B,A2,B2,i)=>{
        let pa1=A[i+1],qa1=A[i+S+1],pb1=B[i+1],qb1=B[i+S+1];
        let pva0=A[i-S]+4*A[i]+A[i+S],pva1=A[i-S+1]+4*pa1+qa1,qva0=A[i]+4*A[i+S]+A[i+S2],qva1=pa1+4*qa1+A[i+S2+1];
        let pvb0=B[i-S]+4*B[i]+B[i+S],pvb1=B[i-S+1]+4*pb1+qb1,qvb0=B[i]+4*B[i+S]+B[i+S2],qvb1=pb1+4*qb1+B[i+S2+1];
        for(const e=i+GW;i<e;){
          i++;
          const pa2=A[i+1],qa2=A[i+S+1],pb2=B[i+1],qb2=B[i+S+1];
          const pva2=A[i-S+1]+4*pa2+qa2,qva2=pa2+4*qa2+A[i+S2+1],pvb2=B[i-S+1]+4*pb2+qb2,qvb2=pb2+4*qb2+B[i+S2+1];
          const pab=2*pa1*pb1*pb1,qab=2*qa1*qb1*qb1;
          A2[i]=ka*pa1+ca*(pva0+4*pva1+pva2)-pab+fd;B2[i]=kb*pb1+cb*(pvb0+4*pvb1+pvb2)+pab;
          A2[i+S]=ka*qa1+ca*(qva0+4*qva1+qva2)-qab+fd;B2[i+S]=kb*qb1+cb*(qvb0+4*qvb1+qvb2)+qab;
          pva0=pva1;pva1=pva2;qva0=qva1;qva1=qva2;pvb0=pvb1;pvb1=pvb2;qvb0=qvb1;qvb1=qvb2;
          pa1=pa2;qa1=qa2;pb1=pb2;qb1=qb2;
        }
      };
      // one time step, in small functions of their own (WebKit keeps a long hot loop in a big function in a slow tier)
      const step=(A,B,A2,B2)=>{
        wrap(A);wrap(B);
        let y=1;
        for(;y<GH;y+=2)rows(A,B,A2,B2,y*S);
        if(y===GH)row(A,B,A2,B2,y*S);
      };
      for(let it=0;it<ITER/2;it++){step(A,B,A2,B2);let t=A;A=A2;A2=t;t=B;B=B2;B2=t}
      // the shading grid: B and its slope across 4 design units (the old 960 px buffer's +-1 px), by 4th-order
      // central differences; one more row and column than the grid so a bilinear lookup never wraps
      G=new Float32Array((GW+1)*(GH+1)*3);
      const at=(x,y)=>B[((y+GH)%GH+1)*S+(x+GW)%GW+1],sx=2*GW/W/6,sy=2*GH/H/6;
      for(let y=0,o=0;y<=GH;y++)for(let x=0;x<=GW;x++,o+=3){
        G[o]=at(x,y);
        G[o+1]=(8*(at(x+1,y)-at(x-1,y))-at(x+2,y)+at(x-2,y))*sx;G[o+2]=(8*(at(x,y+1)-at(x,y-1))-at(x,y+2)+at(x,y-2))*sy;
      }
      paint.turing={key,G};
    }
    const relief=v.relief*.01*9*GF/300,kx=GW/W,ky=GH/H,R3=3*(GW+1),ux=W/4/GW,uy=H/4/GH;
    field((x,y)=>{
      const fx=x*kx+GW-.5,fy=y*ky+GH-.5,i=floor(fx),j=floor(fy),a=fx-i,b=fy-j,o=((j%GH)*(GW+1)+i%GW)*3,o2=o+R3;
      // the value by bicubic Hermite from the corners' values and slopes, so outlines stay round in big exports
      const a2=a*a,a3=a2*a,b2=b*b,b3=b2*b,h1a=3*a2-2*a3,h0a=1-h1a,k0a=(a3-2*a2+a)*ux,k1a=(a3-a2)*ux;
      const h1b=3*b2-2*b3,h0b=1-h1b,k0b=(b3-2*b2+b)*uy,k1b=(b3-b2)*uy;
      const c=h0b*(h0a*G[o]+h1a*G[o+3]+k0a*G[o+1]+k1a*G[o+4])+h1b*(h0a*G[o2]+h1a*G[o2+3]+k0a*G[o2+1]+k1a*G[o2+4])
        +k0b*(h0a*G[o+2]+h1a*G[o+5])+k1b*(h0a*G[o2+2]+h1a*G[o2+5]);
      const w00=(1-a)*(1-b),w10=a*(1-b),w01=(1-a)*b,w11=a*b;
      const gx=G[o+1]*w00+G[o+4]*w10+G[o2+1]*w01+G[o2+4]*w11,gy=G[o+2]*w00+G[o+5]*w10+G[o2+2]*w01+G[o2+5]*w11;
      const q=smooth(sat(c*3.2-.05)),lit=(-gx-gy)*relief;
      const u=(x/W-.5)*1.1,w=y/H-.5,vig=1-.7*(u*u+w*w);
      return sat((.06+.7*q+lit*.5)*vig+.03);
    });
  }
