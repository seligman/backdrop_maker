  function lanterns(){
    const HZ=H*.7,sky=random(21),hills=random(22),lr=random(23),water=random(24),fx=random(25);
    C.fillStyle=vertical(0,HZ,p[0],[.55,blend(p[0],p[1],.7)],blend(p[1],p[2],.8));
    C.fillRect(0,0,W,HZ+2);
    // stars
    for(let i=0;i<90;i++){
      const x=sky()*W,y=sky()*HZ*.55,k=sky(),fade=sat((1-y/(HZ*.55))*1.9);
      circle(x,y,(.45+1.6*pow(k,7))*.9,alpha(p[4],(.3+.6*sky())*fade));
    }
    C.save();C.translate(W*.5,HZ);C.scale(1,.28);halo(0,0,W*.62,p[3],.34);C.restore();
    const hz=hills()*100;
    terrain(x=>HZ-26-fbm(x*.0016+hz,2,3)*130-30*sin(x*.004+hz),blend(p[1],p[2],.35),4,0,W,HZ+4);
    terrain(x=>HZ-6-fbm(x*.0028+hz+7,5,3)*60,blend(p[0],p[1],.55),4,0,W,HZ+4);
    // lake
    C.fillStyle=vertical(HZ,H,blend(p[1],p[2],.55),[.25,blend(p[1],p[2],.1)],blend(p[0],p[1],.2),p[0]);
    C.fillRect(0,HZ,W,H-HZ);
    for(let i=0;i<60;i++){
      const y=HZ+pow(water(),1.6)*(H-HZ),x=water()*W,l=(60+260*water())*(.4+(y-HZ)/(H-HZ));
      C.beginPath();C.moveTo(x-l/2,y);C.lineTo(x+l/2,y);line(p[2],1.2,.18);
    }
    // lanterns, far to near
    const N=floor(v.count),spread=v.spread*.01,glow=v.glow*.01,L=[];
    for(let i=0;i<N;i++){
      const z=pow(lr(),1.5),s=(8+70*z*z)*spread*(.8+.4*lr());
      const top=HZ*(.06+.9*(.28+.72*z)*pow(lr(),.8));
      L.push({z,s,x:lr()*(W+120)-60,y:HZ-24-top,fl:lr(),m:[lr(),lr(),lr(),lr(),lr(),lr()],rj:[lr(),lr(),lr(),lr(),lr(),lr()]});
    }
    L.sort((a,b)=>a.z-b.z);
    if(v.reflect){
      for(const l of L){
        const d=HZ-l.y,ry=HZ+d*.8,s=l.s;
        C.save();C.translate(l.x,ry);C.scale(.8,1.8);halo(0,0,s*1.4,p[3],.24*glow+.04);C.restore();
        for(let j=0;j<3;j++){
          const yy=ry+(l.rj[j]-.5)*s*2.4,ww=s*(.4+.8*l.rj[j+3]);
          if(yy>HZ+2&&yy<H){C.beginPath();C.moveTo(l.x-ww+(l.rj[j+3]-.5)*s,yy);C.lineTo(l.x+ww+(l.rj[j]-.5)*s,yy);line(p[4],max(1,s*.05),.2*(.4+l.z))}
        }
      }
    }
    C.globalCompositeOperation='lighter';
    for(const l of L)halo(l.x,l.y,l.s*3.2,p[3],.15*glow);
    C.globalCompositeOperation='source-over';
    for(const l of L){
      const s=l.s,x=l.x,y=l.y,tw=s*.38,bw=s*.28,h=s*1.1,fog=1-.35*(1-l.z);
      C.save();C.globalAlpha=.95;
      C.beginPath();C.moveTo(x-tw,y-h/2);C.quadraticCurveTo(x,y-h*.64,x+tw,y-h/2);
      C.bezierCurveTo(x+tw*1.28,y-h*.15,x+bw*1.2,y+h*.3,x+bw,y+h/2);
      C.lineTo(x-bw,y+h/2);C.bezierCurveTo(x-bw*1.2,y+h*.3,x-tw*1.28,y-h*.15,x-tw,y-h/2);C.closePath();
      C.fillStyle=vertical(y-h/2,y+h/2,blend(p[3],p[4],.5+.5*fog-.2),p[4],[.8,blend(p[4],p[3],.35)],p[3]);
      C.fill();
      if(s>16){
        C.globalAlpha=.22;C.strokeStyle=p[2];C.lineWidth=max(.8,s*.012);
        for(const k of [-.45,0,.45]){C.beginPath();C.moveTo(x+tw*k,y-h/2);C.quadraticCurveTo(x+tw*k*1.25,y,x+bw*k,y+h/2);C.stroke()}
        if(s>40&&l.fl>.6){
          C.globalAlpha=.3;C.fillStyle=p[2];
          for(let r=0;r<3;r++)for(let c=0;c<2;c++)C.fillRect(x-tw*.45+c*tw*.5,y-h*.25+r*h*.2,tw*.32*(.5+l.m[(r*2+c)%6]),h*.05);
        }
      }
      C.globalAlpha=1;
      halo(x,y+h*.45,s*.55,p[4],.7);circle(x,y+h*.5,max(.8,s*.06),p[4]);
      C.restore();
    }
    if(v.embers){
      // sparks rising from the nearest lanterns: a small warm glow (added, like the lanterns' own), then a head in the lanterns' colour and a short tail fading below it.
      // A spark keeps to its lantern's scale: below 30 units (small Lantern size, or far lanterns when there are few) it shrinks with it.
      const hot=blend(p[4],p[3],.3),head=blend(hot,'#ffffff',.15),E=[];
      for(const l of L.slice(-60))for(let j=0;j<3;j++){
        const x=l.x+(fx()-.5)*l.s*3,y=l.y+l.s*.4-fx()*l.s*2.8,r=(1.4+1.8*fx())*(.6+.4*l.z)*min(1,l.s/30),len=r*(4+5*fx());
        E.push([x,y,r,len,x+(fx()-.5)*len*.5,.5+.5*fx()]);
      }
      C.globalCompositeOperation='lighter';for(const [x,y,r,,,a] of E)halo(x,y,r*6,p[3],.4*a);C.globalCompositeOperation='source-over';
      for(const [x,y,r,len,lx,a] of E){
        C.beginPath();C.moveTo(x,y);C.lineTo(lx,y+len);C.lineWidth=r*.9;C.strokeStyle=linear(x,y,lx,y+len,alpha(hot,.75*a),alpha(p[3],0));C.stroke();
        circle(x,y,r*.6,alpha(head,a));
      }
    }
  }
