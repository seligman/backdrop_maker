  function woodgrain(){
    const NP=v.planks,ph=H/NP,tight=v.tight/100,vary=v.tones/100,planks=[],r=random(3),rk=random(4);
    for(let i=0;i<NP;i++){
      planks.push({off:r()*50,tint:(r()-.5)*.3*vary,jx:mix(500,1500,r()),tintB:(r()-.5)*.3*vary,offB:r()*50,tight:mix(.8,1.25,r()),knots:[]});
    }
    for(let k=0;k<v.knots;k++){
      const pl=planks[floor(rk()*NP)];
      pl.knots.push({x:mix(100,1820,rk()),y:mix(.3,.7,rk())*ph,r:mix(30,62,rk())*min(1.3,sqrt(5/NP)+.2)});
    }
    const lx=mix(.3,.7,r())*W,sd=r()*50;
    field((x,y)=>{
      const pi=min(NP-1,floor(y/ph)),pl=planks[pi],yl=y-pi*ph,seg=x>pl.jx?1:0;
      const off=seg?pl.offB:pl.off,tint=seg?pl.tintB:pl.tint;
      const yy=yl+off*(seg?3:1)+pi*37+seg*311;
      let t=yy*.052*pl.tight*tight+4.2*fbm(x*.0009+pi*1.7+seg*9+sd,yy*.006*tight,3)+1.1*noise(x*.003+pi*3,yy*.02);
      let kd=0;
      for(const k of pl.knots){
        const dx=x-k.x,dy=(yl-k.y)*1.15,u=sqrt(dx*dx*.55+dy*dy)/k.r;
        if(u<4.5){t+=16*exp(-u*u*.35);kd=max(kd,sat(1.4-u))}
      }
      const q=t-floor(t);
      let c=.62-.26*pow(q,2.4);
      c+=.05*noise(x*.012+pi*5,yy*.45)+.03*noise(x*.03,yy*.9)+.035*noise(x*.002,yy*.07)+tint;
      if(kd>0)c=mix(c,.2+.06*sin(t*7),smooth(kd)*.9);
      const sm=min(yl,ph-yl);
      if(sm<2.2)c=mix(c,.05,.9);else if(yl>=2.2&&yl<3.4)c+=.08;
      if(abs(x-pl.jx)<1.6)c=mix(c,.05,.85);
      c*=.82+.24*(1-y/H)+.12*exp(-(((x-lx)/600)**2));
      return .08+c*.85;
    });
    rect(radial(W/2,H/2,1250,alpha(p[0],0),alpha(p[0],.5)));
  }
