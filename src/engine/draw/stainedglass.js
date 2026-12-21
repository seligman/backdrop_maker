  function stainedglass(){
    // A backlit window: jittered panes, relaxed twice, with lead lines whose width is measured in design units.
    const S=v.size;
    const key=floor(R()*1e9),NC=Math.ceil(W/S)+7,NR=Math.ceil(H/S)+7;
    const hs=(i,j,k)=>{let h=Math.imul(i+1013*k,0x27d4eb2d)^Math.imul(j+7919,0x165667b1)^key;h=Math.imul(h^(h>>>15),0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);return((h^(h>>>16))>>>0)/4294967296};
    const PX=new Float32Array(NC*NR),PY=new Float32Array(NC*NR);
    for(let b=0;b<NR;b++)for(let a=0;a<NC;a++){const k=b*NC+a;PX[k]=(a-3+(b&1?.5:0)+.02+.96*hs(a,b,1))*S;PY[k]=(b-3+.02+.96*hs(a,b,2))*S}
    for(let it=0;it<2;it++){const X=PX.slice(),Y=PY.slice();
      for(let b=1;b<NR-1;b++)for(let a=1;a<NC-1;a++){let sx=0,sy=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const q=(b+j)*NC+a+i;sx+=X[q];sy+=Y[q]}
        const k=b*NC+a;PX[k]=mix(X[k],sx/9,.3);PY[k]=mix(Y[k],sy/9,.3)}}
    const w=v.lead/2+.6,lx=-.6,ly=-.8;
    const rg=random(3),gx=W*mix(.35,.65,rg()),gy=H*mix(.3,.5,rg());
    const glow=v.glow/100,spread=v.range/100*.9;
    const hi=rgb(p[4]),lead=rgb(p[0]).map(c=>c*.18);
    const lim=2*(w+3),pw=(.55*H)**2;
    field((x,y)=>{
      const a=floor(x/S),b=floor(y/S);let d1=1e9,d2=1e9,k1=0,mx=0,my=0;
      for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=(b+j+3)*NC+a+i+3,dx=PX[k]-x,dy=PY[k]-y,d=dx*dx+dy*dy;
        if(d<d1){d2=d1;d1=d;k1=k;mx=dx;my=dy}else if(d<d2)d2=d}
      const r1=sqrt(d1);let bd=999,nx=0,ny=0;
      if(sqrt(d2)-r1<lim*2+8){
        for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=(b+j+3)*NC+a+i+3;if(k===k1)continue;
          const rx=PX[k]-x,ry=PY[k]-y,ex=rx-mx,ey=ry-my,l=hypot(ex,ey)||1,d=(.5*(mx+rx)*ex+.5*(my+ry)*ey)/l;
          if(d<bd){bd=d;nx=ex/l;ny=ey/l}}
      }
      const u=hs(k1,0,5),lt=hs(k1,0,6);
      const col=rgb(shade(.5+spread*(u-.5)*1.15+(lt-.5)*.06));
      const pool=exp(-((x-gx)**2+(y-gy)**2)/pw)*glow;
      const th=1-sat(r1/S*1.15);
      const nz=noise(x*.012+key%97,y*.03)*.5+noise(x*.05,y*.11+9)*.25;
      const br=.7+.26*th+.16*nz+.32*pool+(lt-.5)*.16;
      const mixHi=.06+.5*pool*pool+(u>.92?.18:0);
      for(let c=0;c<3;c++)col[c]=mix(col[c],hi[c],mixHi)*br;
      if(v.bubbles){
        for(let q=0;q<3;q++){const bx=PX[k1]+(hs(k1,q,7)-.5)*S*.5,by=PY[k1]+(hs(k1,q,8)-.5)*S*.5,rr=3+hs(k1,q,9)*6,dd=hypot(x-bx,y-by);
          if(dd<rr){const t=dd/rr,g=.14+.3*smooth(sat((t-.55)/.45))+.16*(1-t);for(let c=0;c<3;c++)col[c]=mix(col[c],255,g)}}
      }
      const lm=smooth(sat((w+1-bd)/2.2));
      const lit=max(0,-(nx*lx+ny*ly)),rim=smooth(sat((bd-w+.5)/1.5))*(1-smooth(sat((bd-w-2.5)/2)))*lit*.4;
      for(let c=0;c<3;c++){col[c]=mix(col[c],255,rim);col[c]=mix(col[c],lead[c]*(.7+.6*pool),lm)}
      return col;
    });
  }
