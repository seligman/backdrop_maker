  function physarum(){
    // A slime-mould agent simulation on a fixed 640 x 360 wrapped grid, so every output size shows the same network.
    // A page background (the kit) runs a quarter of the agents on a 320 x 180 grid, with distances halved to match and
    // a lighter blur each step (bw), so that trails and glow keep their width. Its sensors stay at least 2 cells out:
    // nearer ones only reach the 8 neighbouring cells, so agents turn in 45° steps and draw a diagonal lattice.
    const q=state.page?2:1,mw=640/q|0,mh=360/q|0,N=mw*mh;
    const A=new Float32Array(N);
    const na=floor(v.agents*1000/q/q)|0,ax=new Float32Array(na),ay=new Float32Array(na),ac=new Float64Array(na),as=new Float64Array(na),r1=random(11),r2=random(12);
    for(let i=0;i<na;i++){ax[i]=r1()*mw;ay[i]=r1()*mh;const h=r1()*T;ac[i]=cos(h);as[i]=sin(h)}
    const SD=max(v.reach/q,q>1?2:0),SA=.7,TA=.5,SP=1.4/q,DEP=5,DEC=v.fade/100,steps=95;
    // The hot loops are small functions that capture nothing (a helper one calls is declared inside it), so WebKit
    // compiles them early and keeps that code from one paint to the next. Integers reach them as int32 (|0), other
    // numbers in a Float64Array: WebKit's fast code checks each argument's type on entry, and a number that came as an
    // int on one paint and as a double on the next sent every call back to a slow tier. Inline in this function, or
    // calling helpers declared out here, the loops ran two to five times slower for several repaints.
    // Headings are kept as unit vectors, turned by fixed rotations, so the agent loop needs no trigonometry.
    const MP=new Float64Array([SD,cos(SA)*SD,sin(SA)*SD,cos(TA),sin(TA),SP,DEP]);
    // one step of every agent: sense ahead, left and right (on the wrapped grid), turn, move, deposit
    function move(A,ax,ay,ac,as,na,mw,mh,MP,r2){
      const SD=MP[0],lc=MP[1],ls=MP[2],tc=MP[3],ts=MP[4],SP=MP[5],DEP=MP[6];
      function at(A,mw,mh,x,y){let ix=(x+mw)|0,iy=(y+mh)|0;if(ix>=mw){ix-=mw;if(ix>=mw)ix-=mw}if(iy>=mh){iy-=mh;if(iy>=mh)iy-=mh}return A[iy*mw+ix]}
      for(let i=0;i<na;i++){
        let x=ax[i],y=ay[i],dx=ac[i],dy=as[i],t=0;
        const c=at(A,mw,mh,x+dx*SD,y+dy*SD),l=at(A,mw,mh,x+dx*lc+dy*ls,y+dy*lc-dx*ls),r=at(A,mw,mh,x+dx*lc-dy*ls,y+dy*lc+dx*ls);
        if(c>l&&c>r){}else if(c<l&&c<r)t=r2()<.5?-1:1;else if(l>r)t=-1;else if(r>l)t=1;
        if(t){const nx=dx*tc-t*dy*ts;dy=dy*tc+t*dx*ts;dx=nx;ac[i]=dx;as[i]=dy}
        x+=dx*SP;y+=dy*SP;
        if(x<0)x+=mw;else if(x>=mw)x-=mw;if(y<0)y+=mh;else if(y>=mh)y-=mh;
        ax[i]=x;ay[i]=y;A[(y|0)*mw+(x|0)]+=DEP;
      }
    }
    // a wrapped 3 x 3 box blur in place, BP=[decay, weight of the blur]: each row's horizontal sums are made once,
    // three rows at a time
    function box(src,BP,mw,mh,H0,HL,Q0,Q1,Q2){
      function hrow(src,o,out,mw){const e=o+mw-1;out[0]=src[e]+src[o]+src[o+1];for(let x=1;x<mw-1;x++)out[x]=src[o+x-1]+src[o+x]+src[o+x+1];out[mw-1]=src[e-1]+src[e]+src[o]}
      const dec=BP[0],bw=BP[1],a0=(1-bw)*dec,g=bw*dec/9;hrow(src,(mh-1)*mw,HL,mw);hrow(src,0,H0,mw);
      let u=HL,c=H0;
      for(let y=0;y<mh;y++){
        let d=H0;if(y<mh-1){const k=y%3;d=k==0?Q0:k==1?Q1:Q2;hrow(src,(y+1)*mw,d,mw)}
        for(let x=0,o=y*mw;x<mw;x++)src[o+x]=src[o+x]*a0+(u[x]+c[x]+d[x])*g;
        u=c;c=d;
      }
    }
    const H0=new Float32Array(mw),HL=new Float32Array(mw),Q0=new Float32Array(mw),Q1=new Float32Array(mw),Q2=new Float32Array(mw);
    const bw=q>1?.35:1,BPA=new Float64Array([DEC,bw]),BPG=new Float64Array([1,bw]);
    for(let step=0;step<steps;step++){move(A,ax,ay,ac,as,na,mw,mh,MP,r2);box(A,BPA,mw,mh,H0,HL,Q0,Q1,Q2)}
    // Normalise by a high percentile so the look does not depend on agent count.
    const S=new Float32Array(1200);for(let i=0;i<1200;i++)S[i]=A[(i*191)%N];S.sort();const ref=S[1170]+1e-3;
    const G=A.slice();for(let k=0;k<5;k++)box(G,BPG,mw,mh,H0,HL,Q0,Q1,Q2);
    let gmax=0;for(let i=0;i<N;i++)if(G[i]>gmax)gmax=G[i];
    // Paint each pixel from the two grids, bilinearly, as field() would; each column's and row's cells and weights once.
    const w=canvas.width|0,h=canvas.height|0,dx=W/w,dy=H/h,img=C.createImageData(w,h),dat=img.data,glow=v.glow/100;
    const ci=new Int32Array(2*w),cw=new Float64Array(w),cv=new Float64Array(w),ri=new Int32Array(2*h),rw=new Float64Array(h),rv=new Float64Array(h);
    for(let i=0;i<w;i++){const fx=(i+.5)*dx,x=fx/3/q-.5,a=floor(x),ii=(a+mw)%mw,u=(fx-W/2)/(W/2);ci[2*i]=ii;ci[2*i+1]=(ii+1)%mw;cw[i]=x-a;cv[i]=u*u}
    for(let j=0;j<h;j++){const y=(j+.5)*dy/3/q-.5,b=floor(y),jj=(b+mh)%mh,u=((j+.5)*dy-H/2)/(H/2);ri[2*j]=jj*mw;ri[2*j+1]=(jj+1)%mh*mw;rw[j]=y-b;rv[j]=u*u}
    // one row of pixels, RP=[percentile, half the glow's peak, glow]
    function row(dat,j,w,A,G,ci,cw,cv,ri,rw,rv,RP,rgbs){
      const r0=ri[2*j],r1=ri[2*j+1],b=rw[j],vj=rv[j],ref=RP[0],gm=RP[1],glow=RP[2],pow=Math.pow;
      for(let i=0,k=4*w*j;i<w;i++,k+=4){
        const i0=ci[2*i],i1=ci[2*i+1],a=cw[i];
        let t=A[r0+i0]+(A[r0+i1]-A[r0+i0])*a,t1=A[r1+i0]+(A[r1+i1]-A[r1+i0])*a;t=(t+(t1-t)*b)/ref;t=t<0?0:t>1?1:t;
        let l=G[r0+i0]+(G[r0+i1]-G[r0+i0])*a,l1=G[r1+i0]+(G[r1+i1]-G[r1+i0])*a;l=(l+(l1-l)*b)/gm;l=l<0?0:l>1?1:l;
        let e=(cv[i]+vj-.25)/1.1;e=e<0?0:e>1?1:e;
        let f=(.8*pow(t,.85)+.7*glow*pow(l,1.4))*(1-.22*(e*e*(3-2*e)));f=f<0?0:f>1?1:f;
        const c=rgbs[Math.round(512*f)];
        dat[k]=c[0];dat[k+1]=c[1];dat[k+2]=c[2];dat[k+3]=255;
      }
    }
    const RP=new Float64Array([ref,gmax*.5,glow]);
    for(let j=0;j<h;j++)row(dat,j,w,A,G,ci,cw,cv,ri,rw,rv,RP,rgbRamp);
    C.putImageData(img,0,0);
  }
