  function volcano(){
    const k=v.fury/100,wind=v.wind/100,nr=v.rivers;
    const cx=W*pick(.4,.6),baseY=H*.84,Hc=H*.4,Wd=W*.45,topY=baseY-Hc,ns=R()*400;
    const surf=x=>{const dx=abs(x-cx),u=1-dx/Wd;if(dx>=Wd)return baseY+1;let y=baseY-Hc*pow(max(u,0),1.45)+noise(x*.012+ns,3)*16+noise(x*.05+ns,9)*5;if(dx<34)y=max(y,topY+8);return min(y,baseY)};
    const edge=y=>Wd*(1-pow(max(0,(baseY-y)/Hc),1/1.45));
    rect(vertical(0,baseY,blend(p[0],'#000000',.35),p[0],blend(p[0],p[1],.55)));
    if(v.stars)starField(280,baseY*.75,1.1);
    halo(cx,topY,760,p[2],.3+.12*k);halo(cx,topY,320,p[3],.28+.14*k);
    // far ridges
    const rg=(base,amp,col,q)=>terrain(x=>base+amp*(noise(x*.0035+q+ns,q)+.5*noise(x*.011+ns,q+4)),col,3,0,W,H);
    rg(baseY-90,70,blend(p[0],p[1],.3),2);
    rg(baseY-30,50,blend(p[0],p[1],.14),7);
    // cone
    const cone=()=>{C.beginPath();C.moveTo(cx-Wd-5,baseY+4);for(let x=cx-Wd;x<=cx+Wd;x+=3)C.lineTo(x,surf(x));C.lineTo(cx+Wd+5,baseY+4);C.closePath()};
    cone();C.fillStyle=linear(cx-Wd*.8,0,cx+Wd*.8,0,blend(p[0],p[1],.2),blend(p[1],p[2],.22),blend(p[0],p[1],.1));C.fill();
    C.save();cone();C.clip();halo(cx,topY+20,520,p[2],.2+.12*k);
    // gullies
    const rr=random(5);
    for(let i=0;i<46;i++){const f=(rr()-.5)*1.7;C.beginPath();const y0=topY+30+rr()*60,wd=1.6+rr()*2;
      for(let y=y0;y<baseY;y+=6){const x=cx+f*edge(y)*.92+noise(y*.03+ns,i)*14;y===y0?C.moveTo(x,y):C.lineTo(x,y)}line(p[0],wd,.3)}
    // lava rivers: fewer and finer than the sketch, fading as they cool
    const rv=random(33),flows=[];
    const mk=(f0,ys,ye,ii)=>{const pts=[];for(let y=ys;y<=ye;y+=4){const t=(y-topY)/Hc,x=cx+f0*edge(y)*(.35+.65*sat(t*1.2))+noise(y*.012+ns,ii*3.3)*60*t;pts.push([x,y])}return pts};
    for(let i=0;i<nr;i++){
      const f=-.82+1.64*(i+.5)/nr+(rv()-.5)*.1,y1=baseY-rv()*40,main=mk(f,topY+14,y1,i);flows.push(main);
      if(rv()<.6){const bs=floor(rv()*main.length*.5)+8,f2=f+(rv()-.5)*.4,cut=rv()*60,br=mk(f2,topY+14+bs*4,y1-cut,i+50);
        if(br.length>2){const dx0=main[min(bs,main.length-1)][0]-br[0][0];flows.push(br.map(q=>[q[0]+dx0*max(0,1-(q[1]-br[0][1])/90),q[1]]))}}
    }
    C.globalCompositeOperation='lighter';
    for(const pts of flows){path(pts);line(vertical(topY,baseY,alpha(p[3],.22*k),alpha(p[2],.08)),20,1)}
    for(const pts of flows){path(pts);line(vertical(topY,baseY,alpha(p[3],.85),alpha(p[2],.5)),5.5,1)}
    for(const pts of flows){path(pts);line(vertical(topY,baseY,alpha(p[4],.95),alpha(p[3],.5)),2.2,1)}
    C.globalCompositeOperation='source-over';
    C.restore();
    // ash plume: soft overlapping puffs, lit from below by the crater
    const pr=random(9),PH=H*(.28+.16*k),np=floor(190+70*k),puffs=[];
    for(let i=0;i<np;i++){const t=pr()**.9,y=topY-20-t*PH,x=cx+wind*t*t*760+(pr()-.5)*(50+t*420)+noise(t*4+ns,i)*50,r=46+t*120+pr()*50;puffs.push([x,y,r,t])}
    puffs.sort((a,b)=>b[3]-a[3]);
    
    for(const [x,y,r,t] of puffs){
      halo(x,y,r*1.1,blend(blend(p[0],p[1],.2*t),'#000000',.5-.2*t),.78);
      C.globalCompositeOperation='lighter';
      halo(x-r*.05,y+r*.4,r*.8,p[2],.2*sat(1.2-t*1.35)*(.6+.4*k));
      C.globalCompositeOperation='source-over';
    }
    C.globalCompositeOperation='lighter';
    halo(cx,topY-20,200,p[4],.28+.3*k);halo(cx,topY-6,80,p[4],.4+.3*k);
    // sparks
    const sp=random(21),ns2=floor(60+110*k);
    for(let i=0;i<ns2;i++){const a=-P/2+(sp()-.5)*1.5+wind*.25,vv=(3+sp()*7)*(.7+.3*k),vx=cos(a)*vv;let vy=sin(a)*vv,x=cx+(sp()-.5)*40,y=topY;
      const pts=[[x,y]];for(let j=0;j<36;j++){x+=vx*1.1;y+=vy*1.1;vy+=.34;pts.push([x,y])}
      path(pts);line(sp()<.5?p[3]:p[4],.8+sp()*1.4,.28+.45*sp())}
    C.globalCompositeOperation='source-over';
    // foreground
    terrain(x=>baseY+10+noise(x*.004+ns,40)*18+noise(x*.02+ns,6)*5,blend(p[0],'#000000',.65),3,0,W,H);
    C.globalCompositeOperation='lighter';halo(cx,baseY+30,520,p[2],.12+.1*k);C.globalCompositeOperation='source-over';
    terrain(x=>baseY+110+noise(x*.003+ns,50)*40+noise(x*.03+ns,6)*8,'#000000',3,0,W,H);
  }
