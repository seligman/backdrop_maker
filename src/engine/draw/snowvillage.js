  function snowvillage(){
    const lm=c=>{const z=rgb(c);return .2126*z[0]+.7152*z[1]+.0722*z[2]};
    const q=lm(p[0])>lm(p[4])?[p[4],p[3],p[2],p[1],p[0]]:p;
    const warm=blend(q[3],q[4],.5),warmL=blend(warm,q[4],.5),glowK=v.glow/100;
    const snowCol=blend(q[4],q[2],.12),ra=random(61);
    C.fillStyle=vertical(0,H*.75,q[0],blend(q[0],q[1],.75),q[1]);C.fillRect(0,0,W,H);
    starField(150,H*.5,.9,false,true);
    // aurora: curtains of vertical rays that glow along their lower edge
    if(v.aurora>0){
      const A=v.aurora/100;
      C.globalCompositeOperation='lighter';
      for(let k=0;k<3;k++){
        const y0=H*(.1+k*.08),ph=ra()*9,hk=190+120*ra(),col=k===1?blend(q[2],q[3],.55):blend(q[2],q[3],.15+.3*k);
        for(let x=-4;x<=W+4;x+=5){
          const base=y0+sin(x*.0028+ph)*58+sin(x*.0105+ph*2)*15;
          const rays=.35+.65*abs(noise(x*.045+k*30,ph)),fade=.55+.45*sin(x*.0021+ph*1.7+k);
          const h=hk*rays*(.7+.5*fade);
          C.fillStyle=vertical(base-h,base+16,alpha(col,0),[.7,alpha(col,.09*A*rays)],alpha(col,.55*A*rays*fade));
          C.fillRect(x,base-h,5.4,h+16);
        }
        const g=vertical(y0-50,y0+120,alpha(col,0),alpha(col,.12*A),alpha(col,0));C.fillStyle=g;C.fillRect(0,y0-50,W,170);
      }
      C.globalCompositeOperation='source-over';
    }
    // far ridges
    const ridge=(base,amp,f,col,snow,hz,seedo)=>{
      const o=seedo*50;const fn=x=>base-amp*(.55+.9*abs(fbm(x*f+o,seedo*3.7,4)))+amp*.4*sin(x*f*.5+o);
      terrain(fn,col,3);
      C.save();C.beginPath();C.moveTo(0,H);for(let x=0;x<=W+3;x+=3)C.lineTo(x,fn(x));C.lineTo(W,H);C.clip();
      C.fillStyle=vertical(base-amp*1.5,base+20,alpha(snow,.7),alpha(snow,.12),alpha(snow,0));C.fillRect(0,0,W,H);C.restore();
      C.fillStyle=vertical(base-amp,base+60,alpha(hz,0),alpha(hz,.5));C.fillRect(0,base-amp*1.5,W,amp*2+120);
    };
    ridge(560,170,.004,blend(q[1],q[0],.35),q[3],q[1],1);
    ridge(640,120,.006,blend(q[1],q[0],.1),q[4],q[2],2);
    // pines
    const snowPine=(x,y,h,col,sn,a)=>{
      const w=h*.19;C.globalAlpha=a;
      rect(col,x-h*.012,y-h*.12,h*.024,h*.12);
      for(let t=0;t<5;t++){
        const ty=y-h*(.1+t*.17),tw=w*(1-t*.17),th=h*.26;
        C.beginPath();C.moveTo(x,ty-th);C.lineTo(x+tw,ty);
        for(let j=1;j<=3;j++)C.quadraticCurveTo(x+tw*(1-(j-.5)/3)*1.0,ty+th*.08,x+tw*(1-j/3),ty);
        C.lineTo(x-tw,ty);C.closePath();C.fillStyle=col;C.fill();
        C.beginPath();C.moveTo(x,ty-th);C.lineTo(x+tw*.62,ty-th*.28);C.quadraticCurveTo(x+tw*.1,ty-th*.42,x-tw*.2,ty-th*.2);C.lineTo(x-tw*.55,ty-th*.3);C.closePath();
        C.fillStyle=sn;C.fill();
      }
      C.globalAlpha=1;
    };
    const rf=random(33);
    const bandY=[700,740,790];
    for(let b=0;b<3;b++){
      const col=blend(q[0],q[1],.75-b*.28),sn=blend(q[4],q[2],.55-b*.15);
      const n=34-b*8;
      for(let i=0;i<n;i++){
        const x=(i+rf())*W/n,h=pick(80,150)+(2-b)*18;
        if(b===2&&x>420&&x<1500&&rf()<.9)continue;
        snowPine(x,bandY[b]+rf()*14,h,col,sn,.82+b*.06);
      }
      if(b<2){C.fillStyle=vertical(bandY[b]-60,bandY[b]+30,alpha(q[1],0),alpha(q[1],.35));C.fillRect(0,bandY[b]-60,W,100)}
    }
    // mid hill
    const hill=x=>745+30*sin(x*.0035+1)+18*sin(x*.009)+.0*x;
    terrain(hill,vertical(700,960,q[4],blend(q[4],q[2],.35),q[3]),4);
    // cottages
    const cot=[];const nC=floor(v.cottages);
    for(let i=0;i<nC;i++){const x=120+(i+rf()*.7)*(W-240)/nC;cot.push({x,y:hill(x)+25+rf()*85,w:pick(66,118),h:pick(44,72),sc:1})}
    cot.sort((a,b)=>a.y-b.y);
    const smoke=(x,y,k)=>{for(let j=0;j<7;j++){const r=9+j*5;halo(x+j*13+sin(j+k)*4,y-j*25,r*1.9,blend(q[3],q[4],.6),.3*(1-j/7.5))}};
    for(const c of cot){
      const k=1.05+.8*(c.y-740)/200,w=c.w*k,h=c.h*k,x=c.x,y=c.y;
      // shadow on snow
      C.save();C.translate(x+w*.1,y+2);C.scale(1,.18);circle(0,0,w*.75,alpha(q[1],.45));C.restore();
      const wall=blend(q[1],q[0],.25),lit=blend(wall,warm,min(1,.2+glowK*.8));
      rect(wall,x-w/2,y-h,w,h);
      rect(alpha(q[0],.28),x+w*.15,y-h,w*.35,h);
      const rh=h*.8;
      poly([[x-w/2-6*k,y-h],[x,y-h-rh],[x+w/2+6*k,y-h]],blend(q[0],q[1],.4));
      // roof snow
      C.beginPath();C.moveTo(x-w/2-8*k,y-h+3*k);C.lineTo(x,y-h-rh-3*k);C.lineTo(x+w/2+8*k,y-h+3*k);
      const bl=5;for(let j=0;j<bl;j++){const xx=x+w/2+8*k-(j+.5)*(w+16*k)/bl;C.quadraticCurveTo(xx+ (w+16*k)/bl*.5,y-h+10*k,xx,y-h+4*k)}
      C.closePath();C.fillStyle=q[4];C.fill();
      // chimney
      const chx=x+w*.22;rect(blend(q[0],q[1],.5),chx,y-h-rh*.78,9*k,rh*.5);rect(q[4],chx-1,y-h-rh*.8,11*k,4*k);
      smoke(chx+4*k,y-h-rh*.85,x);
      // windows
      const nw=w>90?3:w>70?2:1;
      for(let j=0;j<nw;j++){
        const wx=x-w/2+(j+.5)*w/(nw+.0)-(j==nw-1&&nw==3?0:0),ww=12*k,wh=15*k,wy=y-h*.78;
        halo(wx,y+10*k,36*k*(.5+glowK),warm,.38*glowK/.6);halo(wx,wy+wh/2,22*k*(.5+glowK),warm,.3*glowK/.6);
        rect(lit,wx-ww/2,wy,ww,wh);rect(blend(lit,warmL,glowK),wx-ww/2+2,wy+2,ww-4,wh-4);
        C.save();C.translate(wx,y+8*k);C.scale(1.4,.22);halo(0,0,60*k*(.4+glowK*1.2),warm,.5*glowK);C.restore();
        C.fillStyle=wall;C.fillRect(wx-.6,wy,1.2,wh);
        rect(q[4],wx-ww/2-2,wy+wh,ww+4,3*k);
      }
      rect(blend(q[0],warm,.2),x-w*.42,y-h*.5,w*.0,0);
    }
    // fence & foreground drifts
    terrain(x=>905+22*sin(x*.004+2)+10*sin(x*.013),vertical(880,1080,q[4],blend(q[3],q[4],.4)),4);
    terrain(x=>985+30*sin(x*.003+.5)+12*sin(x*.01),vertical(950,1080,q[4],blend(q[3],q[2],.3)),4);
    // shadow band
    C.fillStyle=vertical(900,1000,alpha(q[2],0),alpha(q[2],.22),alpha(q[2],0));C.fillRect(0,900,W,100);
    if(v.lamp){
      // fence: a long run along the drift, its start and length chosen by seed
      const fy=x=>1030+30*sin(x*.003+.5)*.3,fcol=blend(q[0],q[1],.5);
      const fr=random(55),fl=fr()<.5;
      const flen=pick(520,1100),fx0=fl?pick(-40,300):W-flen-pick(-40,300),fx1=min(W+20,fx0+flen);
      for(const dy of [-46,-18]){
        C.beginPath();C.moveTo(fx0,fy(fx0)+dy);for(let x=fx0;x<=fx1;x+=20)C.lineTo(x,fy(x)+dy);
        line(fcol,6,1);
        C.beginPath();C.moveTo(fx0,fy(fx0)+dy-3.5);for(let x=fx0;x<=fx1;x+=20)C.lineTo(x,fy(x)+dy-3.5);
        line(snowCol,3.2,.9);
      }
      for(let x=fx0+10;x<fx1;x+=46){
        const y=fy(x),hh=62+fr()*10,lean=(fr()-.5)*2;
        C.save();C.translate(x,y);C.rotate(lean*rad);
        rect(fcol,-5,-hh,10,hh+6);
        poly([[-5,-hh],[0,-hh-9],[5,-hh]],fcol);
        oval(0,-hh-3,8,4.5,0,snowCol);
        C.restore();
      }
      // lamp post
      const rlp=random(77);let lx=300,best=-1e9;
      for(let t=0;t<60;t++){const cx=rlp()*(W-320)+160;let gap=1e9;for(const c of cot){const k=1.05+.8*(c.y-740)/200;gap=min(gap,abs(cx-c.x)-c.w*k/2)}if(gap>best){best=gap;lx=cx}}
      const ly=985;
      fogBank(lx,ly+6,110,26,snowCol,.9);
      rect(fcol,lx-4.5,ly-250,9,254);rect(fcol,lx-9,ly-30,18,32);
      poly([[lx-17,ly-262],[lx-12,ly-292],[lx+12,ly-292],[lx+17,ly-262]],fcol);
      poly([[lx-20,ly-292],[lx,ly-312],[lx+20,ly-292]],fcol);
      oval(lx,ly-315,13,5,0,snowCol);
      rect(warm,lx-9,ly-288,18,22);rect(warmL,lx-5,ly-284,10,14);
      C.save();C.beginPath();C.moveTo(lx-12,ly-262);C.lineTo(lx+12,ly-262);C.lineTo(lx+160,ly+10);C.lineTo(lx-160,ly+10);C.closePath();
      C.fillStyle=vertical(ly-262,ly+10,alpha(warm,.22*glowK/.6),alpha(warm,.02));C.fill();C.restore();
      halo(lx,ly-276,170,warm,.6*glowK/.6);halo(lx,ly-276,60,warmL,.55);
      C.save();C.translate(lx,ly+8);C.scale(1,.2);halo(0,0,210,warm,.55*glowK/.6);C.restore();
    }
    // snowfall
    const sf=random(91);
    for(let i=0,n=floor(560*v.snow/100);i<n;i++){const x=sf()*W,y=sf()*H,k=sf(),r=1+2.1*k*k;C.globalAlpha=.35+.55*k;circle(x,y,r,q[4])}
    for(let i=0,n=floor(18*v.snow/100);i<n;i++){const x=sf()*W,y=sf()*H;halo(x,y,9+sf()*9,q[4],.55)}
    C.globalAlpha=1;
  }
