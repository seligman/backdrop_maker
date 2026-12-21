  function riley(){
    const rr=random(3),pr=random(4);
    const Pd=v.period,ph=[rr()*T,rr()*T,rr()*T,rr()*T],a0=v.wave*(.85+.3*rr()),L1=520+rr()*300,L2=1000+rr()*500,Bm=Pd*.7;
    const bx=(.3+.4*pr())*W,by=(.3+.4*pr())*H,bs=300+pr()*100,bamp=v.bulge*1.6;
    const c=[rgb(p[0]),rgb(p[1]),rgb(p[2]),rgb(p[3]),rgb(p[4])];
    const mc=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t];
    const vig=(x,y)=>{const u=(x-W/2)/(W*.62),w=(y-H/2)/(H*.7);return sat(1-.55*(u*u+w*w))};
    const soft=max(.06,(1/s)/Pd*1.1);
    const grad=v.gradient,ct=v.contrast/100;
    const vf=(x,y)=>{
      const dx=x-bx,dy=y-by,bu=exp(-(dx*dx+dy*dy)/(bs*bs));
      const A=a0*(.45+.55*sin(T*x/W*.6+ph[2]))*(.65+.35*sin(y/330+ph[3]));
      return y+bamp*bu+A*sin(T*x/(L1*(.8+.4*sin(y/400+ph[3])))+ph[0])+Bm*sin(T*x/L2+ph[1]);
    };
    field((x,y)=>{
      const vv=vf(x,y),ux=(vf(x+1,y)-vv)/Pd,uy=(vf(x,y+1)-vv)/Pd;
      const u=vv/Pd,k=Math.floor(u),f=u-k;
      // stripes closer than a few canvas pixels melt into a mean tone instead of aliasing
      const per=s/Math.max(.0001,hypot(ux,uy)),ok=sat((per-1.6)/3);
      const wd=.5+.14*sin(x*.004+k*.3+ph[2]);
      const sh=.07+soft;
      const sv=.5+(smooth(sat((f-(.5-wd/2))/sh))*smooth(sat(((.5+wd/2)-f)/sh))-.5)*ok;
      const rowT=grad?sat(.5+.5*sin(k*.06+ph[1])):.35;
      const dark=mc(c[0],c[1],.3+rowT*.5),light=grad?mc(mc(c[2],c[3],rowT),c[4],rowT*.35):mc(c[2],c[3],.65);
      const l2=((k%9)+9)%9==0?mc(light,c[4],.5):light;
      const col=mc(dark,l2,sv*ct);
      return mc(c[0],col,.35+.65*vig(x,y));
    });
  }
