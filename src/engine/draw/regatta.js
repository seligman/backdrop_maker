  function regatta(){
    const hy=H*.52,sx=W*pick(.3,.7),sy=hy-v.sun,rough=v.roughness/100,nb=v.boats,dark=rgb(p[0]).reduce((a,b)=>a+b)<430;
    C.fillStyle=vertical(0,hy,p[0],p[1],p[2],p[3],blend(p[3],p[4],.7));C.fillRect(0,0,W,hy+2);
    for(let i=0;i<22;i++){const x=R()*W,y=R()*hy*.7,w=pick(160,420);oval(x,y,w,pick(3,9),0,alpha(p[4],pick(.04,.12)))}
    halo(sx,sy,720,p[4],.5);
    sun(sx,sy,46);
    const hs=R()*100;
    if(v.headland)terrain(x=>hy-14-26*exp(-pow((x-W*(sx<W/2?.82:.15))/320,2))-6*noise(x*.01+hs),blend(p[1],p[2],.2),4,0,W,hy+2);
    C.fillStyle=vertical(hy,H,blend(p[3],p[2],.55),p[2],blend(p[2],p[0],.55),p[0]);C.fillRect(0,hy,W,H-hy);
    halo(sx,hy+10,520,p[4],.18);
    const wr=random(9),nw=round(250+1100*rough);
    for(let i=0;i<nw;i++){
      const t=wr()**1.5,y=hy+4+t*(H-hy),k=.2+t*1.6,w=(40+wr()*120)*k*(.5+rough),x=wr()*W;
      const near=exp(-pow((x-sx)/(120+500*t),2));
      C.beginPath();C.moveTo(x,y);C.lineTo(x+w,y);line(wr()<.5?p[3]:p[1],(.6+t*2.2)*(.6+.5*rough),(.08+.22*wr()+near*.2)*(.6+.6*rough));
    }
    // glitter, boats and far sails each have their own stream, so Sea roughness and Boats leave the rest in place
    const gl=random(10),ng=round(500+1400*rough);
    for(let i=0;i<ng;i++){
      const t=gl()**1.3,y=hy+3+t*(H-hy-20),g=(30+t*360)*(gl()+gl()-1)*(.7+.6*rough),x=sx+g,k=.25+t*1.6;
      const w=(10+gl()*34)*k;
      C.beginPath();C.moveTo(x-w/2,y);C.lineTo(x+w/2,y);line(blend(p[4],'#ffffff',.3),.6+t*2.4,.25+.6*gl()*exp(-pow(g/(120+300*t),2)));
    }
    // boats: one per depth band, shuffled across the width so none crowd the middle
    const br=random(11),boats=[],slots=Array.from({length:nb},(_,i)=>i);
    for(let i=nb-1;i>0;i--){const j=floor(br()*(i+1));[slots[i],slots[j]]=[slots[j],slots[i]]}
    for(let i=0;i<nb;i++)boats.push({t:pow((i+.15+.7*br())/nb,1.25)*.92,x:W*(.05+.9*((slots[i]+.2+.6*br())/nb)),heel:mix(-.1,.1,br()),dir:br()<.8?1:-1});
    boats.sort((a,b)=>a.t-b.t);
    const hull=dark?p[0]:p[4];
    const boat=u=>{
      const sc=blend(p[4],p[3],.12),sd=blend(p[3],p[2],.2);
      C.beginPath();C.moveTo(-.55*u,-.15*u);C.quadraticCurveTo(0,-.05*u,.62*u,-.19*u);C.quadraticCurveTo(.4*u,.07*u,.2*u,.08*u);C.lineTo(-.4*u,.08*u);C.quadraticCurveTo(-.5*u,.0,-.55*u,-.15*u);
      fill(hull);
      segment(-.53*u,-.12*u,.6*u,-.16*u,p[3],Math.max(.5,u*.02),.8);
      segment(-.05*u,-.15*u,-.05*u,-1.55*u,p[1],Math.max(.6,u*.022),1);
      const mx=-.05*u;
      poly([[mx-.02*u,-1.5*u],[mx-.02*u,-.22*u],[-.55*u,-.2*u]],sc);
      poly([[mx-.02*u,-1.5*u],[mx-.02*u,-.22*u],[-.25*u,-.21*u]],sd);
      poly([[mx+.05*u,-1.35*u],[mx+.05*u,-.2*u],[.6*u,-.2*u]],blend(sc,p[3],.2));
      poly([[mx+.05*u,-1.35*u],[mx+.05*u,-.2*u],[.2*u,-.2*u]],blend(sd,p[3],.1));
      segment(-.5*u,-.34*u,mx-.02*u,-.62*u,alpha(p[2],.7),Math.max(.5,u*.03),1);
    };
    boats.forEach((b,bi)=>{
      const y=hy+14+b.t*(H-hy-90),s2=.2+1.4*pow((y-hy)/(H-hy),1.4),u=62*s2*1.45;
      C.save();C.translate(b.x,y);C.scale(b.dir,1);C.rotate(b.heel);C.globalAlpha=.33;
      C.save();C.scale(1,-.9);boat(u);C.restore();C.globalAlpha=1;C.restore();
      const gr=random(500+bi);
      for(let k=0;k<9;k++){const gy=y+gr()*u*1.4+u*.05;C.fillStyle=alpha(blend(p[2],p[1],.4+.3*gr()),.7);C.fillRect(b.x-u*.8+(gr()-.5)*u*.3,gy,u*1.6,Math.max(1,u*.03+gr()*u*.03))}
      C.save();C.translate(b.x,y);C.scale(b.dir,1);C.rotate(b.heel);boat(u);C.restore();
      for(const sg of[-1,1]){C.beginPath();C.moveTo(b.x-b.dir*u*.5,y+u*.05);C.quadraticCurveTo(b.x-b.dir*u*.95,y+u*.07+sg*u*.03,b.x-b.dir*u*1.5,y+u*.06+sg*u*.08);line(p[4],Math.max(.6,u*.025),.5)}
    });
    const fs=random(12);
    for(let i=0;i<7;i++){const x=fs()*W,y=hy+3+fs()*8,u=7+fs()*5;C.save();C.translate(x,y);poly([[0,-u*1.5],[0,0],[-u*.5,0]],alpha(p[4],.9));poly([[u*.1,-u*1.2],[u*.1,0],[u*.5,0]],alpha(p[3],.9));C.restore()}
  }
