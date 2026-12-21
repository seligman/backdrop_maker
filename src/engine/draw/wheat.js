  function wheat(){
    const hy=H*.44,wind=v.wind/100,sunT=v.sun/100,dens=v.density/100;
    const sx=W*pick(.3,.7),sy=hy-30-sunT*300;
    // sky
    rect(vertical(0,hy+10,p[1],blend(p[1],p[3],.35+.4*sunT),blend(p[3],p[4],.2+.3*(1-sunT)),blend(p[3],p[4],.7)));
    halo(sx,sy,900,p[4],.34+.3*(1-sunT));
    halo(sx,sy,260,p[4],.3);
    // clouds
    const rc=random(31);
    for(let i=0;i<5;i++){
      const x=rc()*W,y=60+rc()*(hy-180),w=300+rc()*400,h=w*(.05+.04*rc());
      for(let k=0;k<5;k++){C.save();C.translate(x+(rc()-.5)*w*.3,y+(rc()-.5)*h*2);C.scale(1,h/w);halo(0,0,w*(.4+.3*rc()),p[4],.14);C.restore()}
    }
    // distant hills and tree line
    const mist=blend(p[3],p[1],.45);
    terrain(x=>hy-34+30*fbm(x/500+3,1.7,3)-6*sin(x/160),blend(mist,p[1],.35),4,0,W,hy+10);
    C.beginPath();C.moveTo(0,hy+10);
    for(let x=0;x<=W;x+=2){const bump=26*(.5+fbm(x/260,7.3,2))+12*abs(noise(x/31,2))+6*abs(noise(x/70,5));C.lineTo(x,hy-6-bump)}
    C.lineTo(W,hy+10);C.closePath();C.fillStyle=blend(p[1],p[0],.5);C.fill();
    // field: a soft ground first, so the stalks only add texture
    const g0=blend(p[2],p[3],.4),g1=p[2],g2=blend(p[2],p[0],.55);
    rect(vertical(hy,H,g0,g1,g2),0,hy,W,H-hy);
    const N=floor(mix(70,125,dens)),r=random(77),ph=pick(0,T),rf=random(91);
    const wv=(x,y)=>sin(x*.0042-y*.011+ph)+.5*sin(x*.0113+y*.019+ph*2);
    const flowers=[];
    for(let i=0;i<N;i++){
      const u=i/(N-1),y=hy+4+(H-hy)*pow(u,1.9),sc=.12+.88*u;
      const step=(2.6+8*sc)*mix(1.5,.85,dens),len=(11+34*sc),lw=(.9+2.2*sc)*mix(1.25,.9,dens);
      const haze=sat(1-sc*1.6)*.7;
      // lower rows settle toward the ground tone so the foot of the picture stays quiet
      const calm=sat((u-.55)*1.4)*.45;
      for(let x=-20+r()*step;x<W+20;x+=step){
        const w=wv(x,y)*wind,wl=.5+.5*wv(x,y)*min(1.3,.2+wind),L=len*(.65+.5*r()),lean=(w*.55+(r()-.5)*.2*(.4+wind))*L;
        const yy=y+(r()-.5)*step*.8;
        const base=shade(.4+.06*r()+.24*sat(wl));
        let col=blend(base,p[4],sat(wl-.35)*.4*(1-calm));
        col=blend(col,g2,calm*.5);
        col=blend(col,mist,haze);
        C.beginPath();C.moveTo(x,yy);C.quadraticCurveTo(x+lean*.2,yy-L*.6,x+lean,yy-L);
        line(col,lw,.92);
        if(sc>.35){C.beginPath();C.ellipse(x+lean,yy-L-lw*1.3,lw*.8,lw*2.2,Math.atan2(lean,L)*-1,0,T);C.fillStyle=blend(shade(.6+.1*sat(wl)),p[4],.1+.2*sat(wl));C.fill()}
        if(v.flowers&&sc>.2&&rf()<.0035*(1+sc*2)){flowers.push([x+lean,yy-L,sc])}
      }
    }
    // wildflowers: small blooms standing above the grain
    for(const [x,y,sc] of flowers){
      const rr=3+7*sc;
      circle(x,y,rr*1.8,alpha(p[1],.18));
      circle(x,y,rr,blend(p[1],p[3],.15));
      circle(x,y,rr*.35,p[0]);
    }
    // sunlight band
    C.globalCompositeOperation='soft-light';
    C.fillStyle=linear(0,hy,W,H,alpha(p[4],0),[.4,alpha(p[4],.32)],alpha(p[4],0));C.fillRect(0,hy,W,H-hy);
    C.globalCompositeOperation='source-over';
  }
