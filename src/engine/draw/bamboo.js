  function bamboo(){
    const dark=rgb(p[0]).reduce((a,b)=>a+b)<430,tone=t=>shade(dark?t:1-t),q=dark?p:[...p].reverse();
    const lv=.84*(v.leaves/70)**1.6,n=v.layers,fog=v.fog/100,lean=v.lean*rad,gx=pick(.28,.72)*W,lx=gx+pick(-160,160),ly=pick(-60,120),eye=H*.55;
    const mist=blend(tone(.64),q[4],.12),dir=lx<W/2?-1:1,gf=pick(.55,1.3),fg=pick(.85,1.25);
    rect(radial(lx,ly+120,1900,tone(.86),[.25,tone(.62)],[.6,tone(.4)],tone(.26)));
    halo(lx,ly,1100,q[4],.6);halo(lx,ly,420,q[4],.7);fogBank(gx,620,1050,620,q[4],.3);
    const g0=random(31);
    for(let i=0;i<v.stalks*3;i++){
      const x=g0()*(W+300)-150,w=4+3*g0(),a=lean*(.4+.6*g0());
      C.save();C.translate(x,H*.55);C.rotate(a);rect(alpha(tone(.5+.1*g0()),.22+.1*fog),-w/2,-900,w,960);C.restore();
    }
    rect(alpha(mist,.1+.25*fog));
    const blade=(x,y,ln,a,col,rib)=>{
      const wd=ln*.072,c=ln*.11*(cos(a)>0?1:-1);
      C.save();C.translate(x,y);C.rotate(a);C.beginPath();C.moveTo(0,0);
      C.bezierCurveTo(ln*.18,-wd*1.7,ln*.62,-wd*1.1+c*.45,ln,c);C.bezierCurveTo(ln*.62,wd*.8+c*.45,ln*.2,wd*1.5,0,0);fill(col);
      if(rib){C.beginPath();C.moveTo(ln*.04,0);C.quadraticCurveTo(ln*.6,c*.3,ln*.9,c*.85);line(rib,max(1.5,ln*.012),.3)}
      C.restore();
    };
    const shafts=o=>{
      const sp=offscreen(40,128),sc=sp.getContext('2d'),im=sc.createImageData(40,128),[cr,cg,cb]=rgb(q[4]),a=random(77);
      for(let y=0,k=0;y<128;y++)for(let x=0;x<40;x++,k+=4){
        const u=(x+.5)/20-1,f=(y+.5)/128;
        im.data[k]=cr;im.data[k+1]=cg;im.data[k+2]=cb;im.data[k+3]=255*(1-u**4)**2*smooth(sat(f*5))*(1-f)**1.4;
      }
      sc.putImageData(im,0,0);
      for(let k=0;k<11;k++){
        const x=lx+(a()-.5)*1400,th=dir*(.26+.05*a())-lean*.3,bw=24+a()**2*150;
        C.save();C.translate(x,-260);C.rotate(th);C.globalAlpha=o*(.3+.4*a());C.drawImage(sp,-bw/2,0,bw,1600);C.restore();
      }
    };
    for(let j=0;j<n;j++){
      const t=j/(n-1),r=random(60+j),w0=mix(10,64*fg,t**1.5),cnt=round(v.stalks*mix(1.7,.4,t**.8)),gw=mix(0,320*gf,t**1.2);
      const gy=j<n-1?min(H+60,eye+9*w0):H+60,b0=mix(.42,.12,t**.9),con=.4+.6*t,m=W*.05+w0*2,span=W+2*m-2*gw,sz=mix(30,120,t**1.2),sprays=[];
      C.lineCap='butt';
      for(let i=0;i<cnt;i++){
        let x=-m+(i+.15+.7*r())/cnt*span;if(x>gx-gw)x+=2*gw;
        const w=w0*(.75+.5*r()),L=max(34,w*(4+1.6*r())),a0=lean*(.5+.7*r())+(r()-.5)*.05,bend=lean*(.2+.4*r());
        const pts=[];let X=0,Y=gy+r()*w0*.6,a=a0;
        while(Y>-L){pts.push([X,Y]);const l=L*(.86+.28*r());a+=bend*l/H;X+=sin(a)*l;Y-=cos(a)*l}
        pts.push([X,Y]);
        const k=pts.findIndex(e=>e[1]<eye),u=(pts[k-1][1]-eye)/(pts[k-1][1]-pts[k][1]),off=x-mix(pts[k-1][0],pts[k][0],u);
        for(const e of pts)e[0]+=off;
        const b=b0+(r()-.5)*.1,ls=lx>x?1:-1,g=C.createLinearGradient(-ls*w/2,0,ls*w/2,0);
        stops(g,[tone(b-.1*con),[.3,tone(b)],[.68,tone(b+.2*con)],[.8,blend(tone(b+.26*con),q[4],.25*t)],[.93,tone(b+.03)],tone(b-.06*con)]);
        const seg=[];
        for(let i=1;i<pts.length;i++){
          const [x1,y1]=pts[i-1],[x2,y2]=pts[i],an=Math.atan2(x2-x1,y1-y2),len=hypot(x2-x1,y2-y1),ww=w*(1-.06*(H-y1)/H);
          C.save();C.translate(x1,y1);C.rotate(an);C.fillStyle=g;C.fillRect(-ww/2,-len-1,ww,len+2);C.restore();seg.push([x1,y1,an,ww]);
        }
        let side=r()<.5?1:-1;
        for(let i=1;i<seg.length;i++){
          const [x1,y1,an,ww]=seg[i],nh=max(1.6,ww*.045),c=(y1-eye)/H*ww*.3,arc=d=>{C.beginPath();C.moveTo(-ww*.53,d);C.quadraticCurveTo(0,2*c+d,ww*.53,d)};
          C.save();C.translate(x1,y1);C.rotate(an);
          arc(nh*1.6);line(blend(tone(b+.3),q[4],.4),nh*2.4,.16*con);
          arc(nh*.4);line(tone(b-.14*con),nh,.6);
          arc(-nh*.5);line(tone(b+.24*con),nh*.9,.75);
          C.restore();
          side=-side;
          const top=mix(430,640,t);
          if(y1<top&&r()<lv*mix(.45,.85,t)*(.4+1.2*(top-y1)/top))sprays.push([x1+side*ww*.45*cos(an),y1,side]);
        }
      }
      C.lineCap='round';
      for(let i=0;i<lv*.83*cnt*mix(1.4,.9,t);i++)sprays.push([pick(-60,W+60),pick(-90,mix(140,-20,t)),sign()]);
      const lc=b0-.05;
      for(const [x,y,sd] of sprays){
        const lr=random(900+j*7000+round(x*3+y*17)),tl=sz*(.8+.9*lr()),ta=-P/2+sd*(.6+.5*lr())+lean*.5;
        const ex=x+cos(ta)*tl,ey=y+sin(ta)*tl+tl*.3,col=tone(lc+(lr()-.5)*.06);
        C.beginPath();C.moveTo(x,y);C.quadraticCurveTo(x+cos(ta)*tl*.6,y+sin(ta)*tl*.6,ex,ey);line(col,max(1.5,sz*.028),.9);
        for(const f of [.5,1]){
          if(f<1&&lr()<.4)continue;
          const cx=mix(x,ex,f),cy=mix(y,ey,f)+(f<1?tl*.12:0),mm=3+floor(lr()*3),base=P/2-sd*(.75+.3*lr())+lean*.8;
          for(let i=0;i<mm;i++){
            const ln=sz*(.75+.5*lr())*(f<1?.8:1),lt=lr()<.18*con;
            blade(cx,cy,ln,base+sd*(i-(mm-1)/2)*.3+(lr()-.5)*.2,lt?alpha(blend(q[3],q[4],.25),.6):tone(lc+(lr()-.5)*.12*con),t>.6&&tone(lc+.2));
          }
        }
      }
      if(j<n-1){
        rect(vertical(0,H,alpha(mist,fog*.08),[.5,alpha(mist,fog*.16)],[.85,alpha(mist,fog*.34)],alpha(mist,fog*.3)));
        halo(lx,ly+260,1150,q[4],fog*.2);fogBank(gx,H-60,900,200,q[4],fog*.16);
        const ga=.7+.3*fog;rect(vertical(gy-320,gy+400,alpha(mist,0),[.25,alpha(mist,ga*.3)],[.46,alpha(mist,ga)],alpha(mist,ga*.75)),0,gy-320,W,H);
        for(let i=0;i<3;i++)fogBank(pick(0,W),gy+pick(-30,60),pick(400,800),pick(30,70),blend(mist,q[4],.3),.2+.25*fog);
      }
      if(j===n-2)rect(vertical(eye+120,H,alpha(q[0],0),alpha(q[0],.22-.08*fog)));
      if(v.rays&&j===max(0,n-2))shafts(1);
    }
    if(v.rays)shafts(.3);
    rect(radial(W/2,H*.42,1250,alpha(q[0],0),[.55,alpha(q[0],0)],alpha(q[0],.32)));
  }
