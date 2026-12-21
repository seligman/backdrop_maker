  function agate(){
    const N=round(v.bands),warp=v.warp/100,hollow=v.hollow,crack=v.crack;
    const cx=W*pick(.46,.54),cy=H*pick(.46,.54),RR=pick(720,780),ph=pick(0,T),fo=pick(0,50);
    const fa=pick(-.9,-.4),fx=cos(fa),fy=sin(fa),foff=pick(-120,120),sh=24;
    const col=t=>rgbRamp[round(512*sat(t))];
    const bands=[],br=random(11);
    for(let k=0;k<N;k++){const q=k/N;bands.push(sat(.1+.6*(1-q)**.9+(br()-.5)*.3+(k%6===3?.22:0)+(k%11===5?-.2:0)))}
    const m=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
    const pale=col(.93),dark=col(.02),darkline=col(.0);
    const hr=hollow?.15:0;
    field((x0,y0)=>{
      let x=x0,y=y0;
      const side=-(x-cx)*fy+(y-cy)*fx-foff;
      const near=crack&&abs(side)<1.6;
      if(crack&&side>0){x+=sh;y-=3}
      const dx=x-cx,dy=y-cy;
      const w=warp*(.1*fbm(x/200+fo,y/200,4)+.012*fbm(x/50,y/50,2)+.02*sin(3*Math.atan2(dy,dx)+ph));
      const u=sqrt(dx*dx+dy*dy*1.55)/RR+w;
      let c;
      if(u>1.05){
        const n=.5+.9*fbm(x0/160,y0/160,4)+.2*noise(x0/12,y0/12);
        c=m(col(.1),col(.28),sat(n));
        const e=smooth(sat((u-1.05)/.06));c=m(pale,c,e*.9+.1);
      }else if(u>.95){
        const f=(u-.95)/.12;c=m(col(.97),col(.82),smooth(f));
        c=m(c,dark,.18*smooth(sat((f-.7)/.3)));
      }else if(u<hr){
        c=m(col(.04),col(.22),sat(u*6));
      }else{
        const s=u*N,k=floor(s),f=s-k;
        const b=bands[max(0,min(N-1,k))];
        c=m(col(b),col(b+.12),f*f);
        const edge=smooth(sat(1-f/.1))*.55+smooth(sat((f-.9)/.1))*.25;
        c=m(c,darkline,edge*.55);
        c=m(c,pale,.07*(.5+noise(x0/9,y0/9)));
      }
      if(near)c=m(c,darkline,.5);
      return c;
    });
    if(hollow){
      // whether a point is in the hollow: the field's band coordinate, repeated (the per-pixel loop runs about 18% slower calling it as a function)
      const inH=(x,y)=>{
        if(crack&&-(x-cx)*fy+(y-cy)*fx-foff>0){x+=sh;y-=3}
        const dx=x-cx,dy=y-cy;
        return sqrt(dx*dx+dy*dy*1.55)/RR+warp*(.1*fbm(x/200+fo,y/200,4)+.012*fbm(x/50,y/50,2)+.02*sin(3*Math.atan2(dy,dx)+ph))<hr;
      };
      // the burst: 520 blades around (ox,oy), growing inward from the hollow's own wall: each ray's reach is scaled to
      // where the wobbled hollow ends, and a blade that would still cross the wall is left out. Returns how many fit;
      // with draw false it only counts them.
      const burst=(ox,oy,draw)=>{
        const rr=random(31);let n=0;
        const wall=a=>{let e=0;while(e<.4&&inH(ox+cos(a)*(e+.005)*RR*.7,oy+sin(a)*(e+.005)*RR*.55))e+=.005;return e};
        for(let i=0;i<520;i++){
          const a=rr()*T,r0=(.02+.2*rr())/.22*wall(a)*RR,x=ox+cos(a)*r0*.7,y=oy+sin(a)*r0*.55,L=14+rr()*34,wd=3+rr()*7,al=.12+.25*rr();
          const tx=x+cos(a+P)*L,ty=y+sin(a+P)*L,bx=x+cos(a+P/2)*wd,by=y+sin(a+P/2)*wd,qx=x+cos(a-P/2)*wd,qy=y+sin(a-P/2)*wd;
          if(!inH(tx,ty)||!inH(bx,by)||!inH(qx,qy))continue;
          n++;if(!draw)continue;
          C.beginPath();C.moveTo(tx,ty);C.lineTo(bx,by);C.lineTo(qx,qy);C.closePath();
          C.fillStyle=alpha(p[4],al);C.fill();line(alpha(p[4],.6),.8,.5);
        }
        return n;
      };
      // Strong wobble can leave the slice's centre outside the hollow, or in a narrow arm of it, so that few blades fit
      // or none. Then the burst (and its glow) moves to the hollow's deepest point, found on a 24-unit grid over the
      // walk's reach (whose edge counts as the wall), if more fit there. The blades' draws are the same either way.
      let ox=cx,oy=cy;
      const n=burst(cx,cy,false);
      if(n<260){
        const gx=.28*RR,gy=.22*RR,ins=[],out=[];let best=0,hx=0,hy=0;
        for(let y=-gy;y<=gy;y+=24)for(let x=-gx;x<=gx;x+=24)(inH(cx+x,cy+y)?ins:out).push(x,y);
        for(let i=0;i<ins.length;i+=2){
          let d=min(gx-abs(ins[i]),gy-abs(ins[i+1]))+24;
          for(let j=0;j<out.length;j+=2)d=min(d,hypot(ins[i]-out[j],ins[i+1]-out[j+1]));
          if(d>best){best=d;hx=cx+ins[i];hy=cy+ins[i+1]}
        }
        if(best&&burst(hx,hy,false)>n){ox=hx;oy=hy}
      }
      burst(ox,oy,true);
      halo(ox,oy,110,p[4],.18);
    }
  }
