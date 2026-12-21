  function ringworld(){
    const rv=random(41),size=v.size/100,tilt=v.tilt*rad+(rv()-.5)*.12,open=v.open/100,turb=v.turb/100;
    const cx=W*.5,cy=H*.97,Rp=H*.62*size,ct=cos(tilt),st=sin(tilt),rg=random(9);
    const sg=rv()<.5?-1:1,Lr=[-.62*sg,-.45,.64],ln=sqrt(Lr[0]*Lr[0]+Lr[1]*Lr[1]+Lr[2]*Lr[2]),L=Lr.map(x=>x/ln);
    const o0=rgb(p[0]),light=(o0[0]*.3+o0[1]*.59+o0[2]*.11)>140,dk=rgb(p[4]),top=rgbRamp[512],neb=rgbRamp[190];
    const boff=rv()*60,bsc=2.6+1.2*rv(),bandVal=t=>{let q=0,a=.5,f=5;for(let k=0;k<5;k++){q+=noise(t*f+k*13.1+boff,3.7)*a;a*=.55;f*=1.9}return q};
    const storm=v.storm,stx=-.6+.9*rv(),sty=-.5+.35*rv(),gapU=.5+.2*rv(),ru=rv()*40;
    // the sky and the planet, per pixel as field() samples them (same sums, no arrays per pixel); the sky's fbm is skipped
    // where the planet covers the pixel fully
    const cw=canvas.width,ch=canvas.height,dx=W/cw,dy=H/ch,dc=light?dk:o0;
    {
      const img=C.createImageData(cw,ch),data=img.data;
      const row=j=>{
        const y=(j+.5)*dy;
        for(let i=0,k=j*cw*4;i<cw;i++,k+=4){
          const x=(i+.5)*dx,nx0=(x-cx)/Rp,ny0=(y-cy)/Rp,d=sqrt(nx0*nx0+ny0*ny0),e=d>1.004?0:sat((1.004-d)*Rp*.5*s);
          data[k+3]=255;
          let g0=0,g1=0,g2=0;
          if(e<1){
            const nb=.15*max(0,fbm(x*.0016,y*.0016+4)+.1);
            g0=o0[0]+(neb[0]-o0[0])*nb;g1=o0[1]+(neb[1]-o0[1])*nb;g2=o0[2]+(neb[2]-o0[2])*nb;
            if(d>1.004){data[k]=g0;data[k+1]=g1;data[k+2]=g2;continue}
          }
          const nz=sqrt(max(0,1-d*d)),rx=nx0*ct+ny0*st,ry=-nx0*st+ny0*ct;
          const lat=Math.asin(max(-1,min(1,ry)));
          let warp=fbm(rx*3+lat*2,ry*3,3)*.9*turb;
          let sw=0;
          if(storm){
            const ex=(rx-stx)/.22,ey=(ry-sty)/.11,es=sqrt(ex*ex+ey*ey);
            if(es<1.6){const kk=smooth(sat(1.6-es)),a=Math.atan2(ey,ex)+es*3.2;warp+=kk*.55*sin(a*2+es*4);sw=kk}
          }
          const b0=bandVal(lat*bsc+warp*.35)*.95+.1*sin(lat*38+warp*6);
          const b=sat(.5+b0+sw*.22);
          const diff=max(0,nx0*L[0]+ny0*L[1]+nz*L[2]),lit=pow(diff,.8),limb=pow(nz,.35);
          const base=rgbRamp[round(sat(.1+.8*b)*512)],rimk=pow(1-nz,3)*.35*lit;
          const kk=sat(lit*limb*1.05)*.93+.07,lm=light?pow(1-nz,2.2)*.55:0;
          let c=dc[0]+(base[0]-dc[0])*kk+(top[0]-base[0])*rimk*.5;const c0=c+(dk[0]-c)*lm;
          c=dc[1]+(base[1]-dc[1])*kk+(top[1]-base[1])*rimk*.5;const c1=c+(dk[1]-c)*lm;
          c=dc[2]+(base[2]-dc[2])*kk+(top[2]-base[2])*rimk*.5;const c2=c+(dk[2]-c)*lm;
          if(e<1){data[k]=g0+(c0-g0)*e;data[k+1]=g1+(c1-g1)*e;data[k+2]=g2+(c2-g2)*e}
          else{data[k]=c0;data[k+1]=c1;data[k+2]=c2}
        }
      };
      for(let j=0;j<ch;j++)row(j);
      C.putImageData(img,0,0);
    }
    // no stars on the planet's soft edge either: the ring behind it is added over the sky there, so it could not hide them
    C.save();C.beginPath();C.rect(0,0,W,H);C.arc(cx,cy,Rp*1.004+1/s,0,T,true);C.clip('evenodd');
    starField(420,H*.78,1);C.restore();
    const r0=1.28,r1=2.25,ratio=open,phi=.36,sd=[sg*cos(phi),sin(phi)];
    const prof=u=>{
      let q=.55+noise(u*38+ru,9.3)*.6+noise(u*11+ru,2)*.5;
      if(abs(u-gapU)<.045)q*=.05;if(u<.1)q*=.5;if(u>.92)q*=.4;return sat(q);
    };
    // The rings were once n translucent strokes, lw wide, at elliptical radii Rp*(r0+(r1-r0)*i/n). They are painted per pixel
    // as those strokes' average instead, so no overlap, seam or shadow step shows. A pixel lies under cnt=lw*|grad rho|/sp
    // strokes (more where the ring is foreshortened), so its opacity is 1-exp(-cnt*(mean of -ln(1-alpha))), the mean taken
    // over max(cnt-1 ringlets, 1 canvas px) of the profile: as crisp at the edges and gaps as the strokes were. The profile is
    // sampled SUB times per ringlet into cumulative tables: one per level of the planet's shadow (which dims alpha by up to
    // .85), and colour weighted by opacity. The ring's far half is hidden behind the planet.
    const n=150,sp=Rp*(r1-r0)/n,lw=sp*1.25+.6,K=light?.95:.72,G=17,SUB=8,NS=n*SUB,N1=NS+1;
    const D=new Float64Array(G*N1),CR=new Float64Array(N1),CG=new Float64Array(N1),CB=new Float64Array(N1);
    for(let i=0;i<NS;i++){
      const u=(i+.5-SUB/2)/NS,pr=prof(u),a=pr<.05?0:pr*K,c=rgbRamp[round(sat(light?.62+.22*noise(u*20,5)+.16*u:.45+.25*noise(u*20,5)+.25*u)*512)];
      for(let g=0;g<G;g++)D[g*N1+i+1]=D[g*N1+i]-Math.log(1-a*(1-.85*g/(G-1)))/SUB;
      const d0=D[i+1]-D[i];CR[i+1]=CR[i]+d0*c[0];CG[i+1]=CG[i]+d0*c[1];CB[i+1]=CB[i]+d0*c[2];
    }
    // the box of canvas pixels the rings can reach
    const m=lw/ratio+sp,A=Rp*r1+m,B=Rp*r1*ratio+m;
    const hx=sqrt(A*A*ct*ct+B*B*st*st),hy=sqrt(A*A*st*st+B*B*ct*ct);
    const x0=max(0,floor((cx-hx)/dx)),x1=min(cw,Math.ceil((cx+hx)/dx)),y0=max(0,floor((cy-hy)/dy)),y1=min(ch,Math.ceil((cy+hy)/dy));
    if(x1>x0&&y1>y0){
      const img=C.getImageData(x0,y0,x1-x0,y1-y0),data=img.data,bw=x1-x0;
      const rin=max(1,Rp*r0-m),rout=Rp*r1+m,rin2=rin*rin,rout2=rout*rout,ir2=1/(ratio*ratio),su=SUB/sp,cl=lw/sp,pxr=1/(s*sp);
      const F=(o,x)=>{const xi=x>=NS?NS-1:x|0;return D[o+xi]+(x-xi)*(D[o+xi+1]-D[o+xi])};
      const Fc=(t,x)=>{const xi=x>=NS?NS-1:x|0;return t[xi]+(x-xi)*(t[xi+1]-t[xi])};
      const row=j=>{
        const Y=(y0+j+.5)*dy-cy;
        for(let i=0,k=j*bw*4;i<bw;i++,k+=4){
          const X=(x0+i+.5)*dx-cx,lx=X*ct+Y*st,ly=-X*st+Y*ct,q=ly/ratio,rr=lx*lx+q*q;
          if(rr<rin2||rr>rout2)continue;
          let vis=1;
          if(ly<0){const dd=sqrt(X*X+Y*Y)/Rp;if(dd<1.004){vis=1-sat((1.004-dd)*Rp*.5*s);if(vis<=0)continue}}
          const rho=sqrt(rr),xc=(rho-Rp*r0)*su+SUB/2,gr=sqrt(lx*lx+q*q*ir2)/rho,cnt=cl*gr,wd=max(cnt-1,gr*pxr),hw=wd*SUB/2,ks=cnt/wd;
          let xl=xc-hw,xr=xc+hw;if(xr<=0||xl>=NS)continue;if(xl<0)xl=0;if(xr>NS)xr=NS;
          let sh=0;
          const al=lx*sd[0]+q*sd[1];
          if(al>0){const pp=Rp*1.04-abs(-lx*sd[1]+q*sd[0]);if(pp>0)sh=smooth(sat(al/(Rp*.45)))*smooth(sat(pp/(Rp*.2)))}
          const f=sh*(G-1),g=min(G-2,f|0),fr=f-g,o=g*N1;
          let tau=F(o,xr)-F(o,xl);
          if(fr>0)tau+=fr*(F(o+N1,xr)-F(o+N1,xl)-tau);
          tau*=ks;
          if(tau<=0)continue;
          const w0=F(0,xr)-F(0,xl),al2=vis*(1-exp(-tau)),r=(Fc(CR,xr)-Fc(CR,xl))/w0,gg=(Fc(CG,xr)-Fc(CG,xl))/w0,bb=(Fc(CB,xr)-Fc(CB,xl))/w0;
          if(vis<1){
            // at the planet's soft limb the ring goes behind the planet's share of the pixel: add it over the sky's share
            const nb=.15*max(0,fbm((x0+i+.5)*dx*.0016,(y0+j+.5)*dy*.0016+4)+.1);
            data[k]+=al2*(r-o0[0]-(neb[0]-o0[0])*nb);data[k+1]+=al2*(gg-o0[1]-(neb[1]-o0[1])*nb);data[k+2]+=al2*(bb-o0[2]-(neb[2]-o0[2])*nb);
          }else{data[k]+=al2*(r-data[k]);data[k+1]+=al2*(gg-data[k+1]);data[k+2]+=al2*(bb-data[k+2])}
        }
      };
      for(let j=0;j<y1-y0;j++)row(j);
      C.putImageData(img,x0,y0);
    }
    if(v.moon){
      const mx=W*(.1+.8*rv()),my=H*(.1+.12*rv()),mr=36;
      halo(mx,my,mr*4,p[3],.16);
      circle(mx,my,mr,vertical(my-mr,my+mr,p[4],p[3]));
      C.save();C.beginPath();C.arc(mx,my,mr,0,T);C.clip();
      for(let i=0;i<9;i++){const a=rg()*T,r=rg()*mr*.75;circle(mx-4+cos(a)*r,my-4+sin(a)*r,1.5+rg()*4,alpha(p[2],.3))}
      circle(mx+mr*.55,my+mr*.45,mr*1.05,alpha(p[0],.82));
      C.restore();
    }
  }
