  function ripples(){
    const n=round(v.ripples),sc=v.wave/100,sh=v.shine/100,reach=v.reach/100,src=[];
    for(let i=0;i<n;i++){
      const off=i===0;
      const q={x:off?pick(-250,-60):pick(250,1700),y:off?pick(150,900):pick(150,930),L:pick(60,95)*sc,a:pick(.8,1.3),ph:pick(0,T),D:pick(340,520)*reach,k:0};
      q.k=T/q.L;src.push(q);
    }
    const lx=-.5,ly=-.6,lz=.62,ll=hypot(lx,ly,lz),Lx=lx/ll,Ly=ly/ll,Lz=lz/ll;
    const hx=Lx,hy=Ly,hz=Lz+1,hl=hypot(hx,hy,hz),Hx=hx/hl,Hy=hy/hl,Hz=hz/hl;
    const S=14,cB=rgbRamp[256],cA=rgbRamp[317],cL=rgbRamp[512],cD=rgbRamp[61];
    // total amplitude normalised so many sources do not turn the pond to froth
    const norm=1/sqrt(max(1,n/4));
    field((x,y)=>{
      let h=0,gx=0,gy=0;
      for(let i=0;i<n;i++){
        const q=src[i],dx=x-q.x,dy=y-q.y,r=hypot(dx,dy)+.001,e=q.a*norm*exp(-r/q.D),ph=q.k*r-q.ph,c=cos(ph),sn=sin(ph);
        h+=e*c;const d=e*(-sn*q.k-c/q.D)/r;gx+=d*dx;gy+=d*dy;
      }
      const nx=-gx*S*.5,ny=-gy*S*.5,nl=hypot(nx,ny,1),Nx=nx/nl,Ny=ny/nl,Nz=1/nl;
      const df=max(0,Nx*Lx+Ny*Ly+Nz*Lz),sp=pow(max(0,Nx*Hx+Ny*Hy+Nz*Hz),70);
      const t=sat(.5+.14*h),sky=Nz;
      const vx=(x-W/2)/(W/2),vy=(y-H/2)/(H/2),vig=sat(1-.5*(vx*vx*.7+vy*vy));
      const m=.4+.8*df;
      const o=[0,0,0];
      for(let c=0;c<3;c++)o[c]=min(255,(cD[c]+(cB[c]-cD[c])*t+(cA[c]-cB[c])*sky*.3)*m*vig+cL[c]*sp*.32*sh*2);
      return o;
    });
  }
