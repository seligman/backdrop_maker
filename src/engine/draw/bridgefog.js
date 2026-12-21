  function bridgefog(){
    const lm=h=>{const c=rgb(h);return .213*c[0]+.715*c[1]+.072*c[2]},P=[...p].sort((a,b)=>lm(a)-lm(b));
    const rs=random(33),rl=random(34),rw=random(35),rb=random(36);
    // the seed sets the composition within ranges (horizon, tower spacing and height, cable dip, sun, hills); the controls act on top of it
    const hor=H*(.59+.06*rs()),apart=.42+.08*rs(),th=470*(.9+.2*rs()),dip=mix(40,110,rs());
    const fog=P[4],fd=v.fog*.02,dawn=v.time===1,F=(c,a)=>blend(c,fog,a*(.4+.6*fd));
    const deckY=x=>hor+78-x*.025,cab=(x1,y1,x2,y2,sag,x)=>{const u=(x-x1)/(x2-x1);return mix(y1,y2,u)+sag*4*u*(1-u)};
    const t1={x:W*(.16+v.pos*.0024),s:1,f:.12},t2={x:W*(.16+v.pos*.0024+apart),s:.62,f:.5};
    // the sun keeps clear of both towers' legs and lamps: off the near tower into the main span, off the far one to its nearer side while that stays in frame
    let sunX=W*(dawn?mix(.38,.62,rs()):mix(.5,.84,rs()));const c1=110*t1.s+60,c2=110*t2.s+60;
    if(abs(sunX-t1.x)<c1)sunX=t1.x+c1;
    if(abs(sunX-t2.x)<c2)sunX=sunX>t2.x&&t2.x+c2<W*.92?t2.x+c2:t2.x-c2;
    const sunY=hor-(dawn?110:250)*(.6+v.sun*.008);
    C.fillStyle=dawn?vertical(0,hor,F(P[2],.2),blend(P[2],P[3],.45),F(P[3],.3),fog):vertical(0,hor,F(P[1],.15),P[2],F(P[3],.6),fog);C.fillRect(0,0,W,hor+2);
    halo(sunX,sunY,dawn?760:520,P[3],dawn?.5:.45);circle(sunX,sunY,34,F(P[3],.8));halo(sunX,sunY,120,P[4],.6);
    C.fillStyle=vertical(hor,H,F(P[2],.5),blend(P[2],P[1],.5),P[1],P[0]);C.fillRect(0,hor,W,H-hor);
    for(let i=0;i<260;i++){const y=mix(hor+4,H,rw()),x=rw()*W,l=mix(40,260,rw())*(.4+(y-hor)/(H-hor));
      C.beginPath();C.moveTo(x,y);C.lineTo(x+l,y);line(rw()<.5?P[4]:P[0],1,.05+.06*rw())}
    const fogBand=(y,sig,a)=>{a*=fd;C.fillStyle=vertical(y-sig*3,y+sig*3,alpha(fog,0),alpha(fog,a*.5),alpha(fog,a),alpha(fog,a*.5),alpha(fog,0));C.fillRect(0,y-sig*3,W,sig*6)};
    const hill=(side,A,Lx,base,col,seedo)=>{
      A*=.75+.5*rs();Lx*=.85+.3*rs();
      terrain(x=>{const u=side<0?x/Lx:(W-x)/Lx;return u>=1?base:base-A*pow(1-u,1.6)-18*fbm(x/180+seedo+seed%97,seedo,3)},col,4,0,W,hor+8);
    };
    hill(-1,330,W*.55,hor+6,F(P[1],.8),3);hill(1,300,W*.45,hor+6,F(P[1],.8),9);
    fogBand(hor-60,50,.55);
    hill(-1,250,W*.4,hor+14,F(P[1],.6),21);hill(1,190,W*.3,hor+14,F(P[1],.62),31);
    fogBand(hor-10,40,.5);
    const topY=t=>deckY(t.x)-th*t.s;
    const tower=t=>{
      const y0=deckY(t.x)+18,y1=topY(t),w=24*t.s,gap=70*t.s,col=F(P[0],t.f);
      for(const sd of[-1,1]){C.fillStyle=col;C.fillRect(t.x+sd*gap-w/2,y1,w,y0-y1)}
      for(let k=0;k<4;k++){const y=y1+30*t.s+k*(y0-y1)*.2;C.fillRect(t.x-gap,y,2*gap,12*t.s)}
      C.fillRect(t.x-gap-8*t.s,y1-10*t.s,2*gap+16*t.s,14*t.s);
      if(v.lights){for(const sd of[-1,1]){halo(t.x+sd*gap,y1-14,70*t.s+14,P[4],.9);circle(t.x+sd*gap,y1-14,4*t.s+1.5,P[4])}}
    };
    const span=(xa,ya,xb,yb,sag,col,wd,off)=>{
      C.beginPath();for(let x=xa;x<=xb;x+=6){const y=cab(xa,ya,xb,yb,sag,x);x==xa?C.moveTo(x,y):C.lineTo(x,y)}
      line(col,wd,.9);
      C.beginPath();for(let x=xa+14;x<xb;x+=14*off){const y=cab(xa,ya,xb,yb,sag,x);C.moveTo(x,y);C.lineTo(x,deckY(x))}
      line(col,.9*off,.5);
    };
    tower(t2);
    const ty1=topY(t1)-6,ty2=topY(t2)-6;
    const mid=(ty1+ty2)/2,sag=(deckY((t1.x+t2.x)/2)-dip)-mid;
    span(t1.x-70,ty1,t2.x-45,ty2,sag,F(P[0],.3),2.2,1);
    span(t1.x+70,ty1,t2.x+45,ty2,sag,F(P[0],.3),2.2,1);
    span(t2.x+45,ty2,W+60,deckY(W+60)-40,90,F(P[0],.55),1.8,1.4);
    span(-60,deckY(-60)-30,t1.x-70,ty1,120,F(P[0],.2),2.6,1);
    C.beginPath();C.moveTo(-50,deckY(-50));C.lineTo(W+50,deckY(W+50));
    C.lineWidth=9;C.strokeStyle=linear(0,0,W,0,F(P[0],.1),F(P[0],.35),F(P[1],.6));C.stroke();
    C.beginPath();C.moveTo(-50,deckY(-50)-9);C.lineTo(W+50,deckY(W+50)-9);line(F(P[1],.4),1.4,.7);
    tower(t1);
    if(v.lights)for(let i=0;i<46;i++){const x=rl()*W,y=deckY(x)-1.5,a=1-x/W*.55,c=rl()<.5?P[3]:P[4],r=26+18*rl();
      halo(x,y,r,c,.95*a);circle(x,y,2.6,P[4])}
    for(const t of[t1,t2]){for(let k=-1;k<=1;k+=2){const gx=t.x+k*70*t.s,y0=deckY(t.x)+30;C.save();C.translate(gx,y0);C.scale(.1*t.s+.04,1);C.fillStyle=radial(0,200,300,alpha(P[0],.22*(1-t.f)),alpha(P[0],0));C.fillRect(-3000,0,6000,H);C.restore()}}
    fogBand(hor+30,38,.4);
    fogBand(deckY(t2.x)-120,70,.35);
    for(let i=0;i<20;i++)halo(rb()*W,mix(hor-120,hor+110,rb()),mix(180,380,rb()),fog,.09*fd);
    const fx=dawn?0:W*.45,fw=W*.55;
    C.fillStyle=dawn?linear(W*.55,0,0,0,alpha(fog,0),alpha(fog,.3*fd)):linear(fx,0,W,0,alpha(fog,0),alpha(fog,.3*fd));C.fillRect(dawn?0:fx,0,fw,hor+60);
  }
