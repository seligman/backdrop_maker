  function deepfield(){
    const light=rgb(p[0]).reduce((a,b)=>a+b)>rgb(p[4]).reduce((a,b)=>a+b);
    const comp=light?'multiply':'lighter';
    field((x,y)=>.14*sat(.5+fbm(x*.0018,y*.0018)*1.4));
    const hues=[p[2],p[3],p[4]],warmish=blend(p[3],p[4],.5),share=v.spiral*.01;
    const lc=alpha;
    function galaxy(x,y,size,type,th,inc,ci,rr){
      const tint=ci<.1?warmish:hues[floor(ci*3)%3];
      C.save();C.translate(x,y);C.rotate(th);C.scale(1,inc);C.globalCompositeOperation=comp;
      if(type==='e'){
        C.fillStyle=radial(0,0,size,lc(p[4],.9),[.18,lc(tint,.5)],[.5,lc(tint,.14)],lc(tint,0));C.fillRect(-size,-size,2*size,2*size);
      }else if(type==='s'){
        C.fillStyle=radial(0,0,size*.34,lc(p[4],.95),[.4,lc(tint,.35)],lc(tint,0));C.fillRect(-size,-size,2*size,2*size);
        const cols=[p[3],p[2],p[4]],b=.22+.14*rr(),a=size*.07,pmax=Math.log(size/a)/b,n=min(1500,floor(50+size*size*.3));
        for(let i=0;i<n;i++){
          const arm=i&1,ph=pmax*(.12+.88*sqrt(rr())),r=a*exp(b*ph);
          const sc=(rr()+rr()+rr()-1.5)*.16*r+(rr()-.5)*.03*size;
          const ang=ph+arm*P,px=(r+sc)*cos(ang),py=(r+sc)*sin(ang);
          const t=r/size;C.fillStyle=t<.35?cols[2]:(rr()<.7?cols[0]:cols[1]);
          C.globalAlpha=(.25+.5*rr())*(1-t*.5);const q=size>40?1.3:.9;C.fillRect(px,py,q,q);
        }
        C.globalAlpha=1;
      }else if(type==='d'){
        const L=size*1.2;C.fillStyle=radial(0,0,L,lc(p[4],.8),[.2,lc(tint,.4)],[.6,lc(tint,.1)],lc(tint,0));C.fillRect(-L,-L,2*L,2*L);
        C.globalCompositeOperation='source-over';C.fillStyle=lc(p[0],.55);C.fillRect(-L*.8,0,1.6*L,max(.8,L*.02));
      }else{
        for(let i=0;i<6;i++){const bx=(rr()-.5)*size*1.1,by=(rr()-.5)*size*.9,br=size*(.2+.2*rr());
          C.fillStyle=radial(bx,by,br,lc(tint,.5),[.5,lc(tint,.15)],lc(tint,0));C.fillRect(bx-br,by-br,2*br,2*br)}
      }
      C.restore();C.globalCompositeOperation='source-over';
    }
    const rl=random(21),list=[],rest=1-share;
    for(let i=0;i<v.count;i++){
      const u=rl(),size=6+80*pow(u,5),t=rl(),x=rl()*W,y=rl()*H,th=rl()*T,i0=.15+.85*rl(),i1=.1+.08*rl(),ci=rl();
      const type=t<share?'s':(t-share)/rest<.57?'e':(t-share)/rest<.86?'d':'i';
      list.push({x,y,size,type,th,inc:type==='d'?.14:type==='i'?i1+.3:i0,ci,sd:floor(rl()*1e6)});
    }
    list.sort((a,b)=>a.size-b.size).forEach(g=>galaxy(g.x,g.y,g.size,g.type,g.th,g.inc,g.ci,random(g.sd)));
    const rs=random(22);
    if(v.arc){
      const ax=(.3+.4*rs())*W,ay=(.3+.4*rs())*H;halo(ax,ay,60,p[3],.35);
      C.beginPath();C.ellipse(ax,ay,72,64,.6,.4,2.1);line(p[3],3,.8);
    }
    for(let i=0;i<5;i++){
      const x=120+rs()*(W-240),y=100+rs()*(H-200),r=2.5+2*rs(),L=90+140*rs(),th=.4*rs();
      halo(x,y,r*9,p[3],.35);
      if(v.spikes){
        C.beginPath();for(let k=0;k<2;k++){const a=th+k*P/2;C.moveTo(x-cos(a)*L,y-sin(a)*L);C.lineTo(x+cos(a)*L,y+sin(a)*L)}
        line(p[4],1.4,.55);
        const a=th+P/4,l2=L*.45;C.beginPath();C.moveTo(x-cos(a)*l2,y-sin(a)*l2);C.lineTo(x+cos(a)*l2,y+sin(a)*l2);line(p[4],1,.3);
      }
      circle(x,y,r,p[4]);circle(x,y,r*.5,blend(p[4],'#ffffff',.8));
    }
  }
