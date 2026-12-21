  function magnet(){
    const n=v.poles,glow=v.glow/100,lightBg=rgb(p[0]).reduce((a,b)=>a+b,0)>384,op=lightBg?'source-over':'lighter';
    rect(radial(W/2,H/2,hypot(W,H)*.6,blend(p[0],p[1],.35),p[0]));
    const mr=random(13),poles=[];
    for(let k=0;k<n;k++){
      let x,y,tries=0;
      do{x=W*(.14+.72*mr());y=H*(.18+.64*mr());tries++}
      while(tries<300&&!poles.every(q=>hypot(q.x-x,q.y-y)>(tries<150?330:230)));
      poles.push({x,y,q:(k%2?-1:1)*(.75+.5*mr())});
    }
    poles.sort((a,b)=>b.q-a.q);
    const field2=(x,y)=>{let ex=0,ey=0;for(const o of poles){const dx=x-o.x,dy=y-o.y,d2=dx*dx+dy*dy+25;ex+=o.q*dx/d2;ey+=o.q*dy/d2}return[ex,ey]};
    const trace=(x,y,dir)=>{
      const pts=[[x,y]];
      for(let i=0;i<2600;i++){
        const [ex,ey]=field2(x,y),m=hypot(ex,ey)||1;
        const mx=x+dir*ex/m*1.6,my=y+dir*ey/m*1.6;
        const [fx,fy]=field2(mx,my),mm=hypot(fx,fy)||1;
        x+=dir*fx/mm*3.2;y+=dir*fy/mm*3.2;
        pts.push([x,y]);
        if(x<-50||x>W+50||y<-50||y>H+50)break;
        if(poles.some(o=>o.q*dir<0&&hypot(x-o.x,y-o.y)<9))break;
      }
      return pts;
    };
    if(v.filings){
      const fr=random(29);
      C.globalCompositeOperation=op;
      for(let gy=10;gy<H;gy+=15)for(let gx=10;gx<W;gx+=15){
        const x=gx+(fr()-.5)*11,y=gy+(fr()-.5)*11,[ex,ey]=field2(x,y),m=hypot(ex,ey)||1;
        const k=sat(Math.log(1+m*900)/4.2),l=3.5+4*k;
        C.beginPath();C.moveTo(x-ex/m*l,y-ey/m*l);C.lineTo(x+ex/m*l,y+ey/m*l);
        line(shade(.4+.5*k),1.2,.22+.5*k*k);
      }
      C.globalCompositeOperation='source-over';
    }
    C.globalCompositeOperation=op;
    poles.forEach((o,k)=>{
      const dir=o.q>0?1:-1,nl=round(v.lines*abs(o.q)),col=shade(.62+.38*(k/(n-1))),paths=[];
      for(let i=0;i<nl;i++){
        const a=(i+.5)/nl*T+.17*k;
        paths.push(trace(o.x+cos(a)*10,o.y+sin(a)*10,dir));
      }
      for(const [w,al] of [[9,.05*glow],[3.2,.12*glow],[1.3,.8]]){
        if(al<=0)continue;
        C.beginPath();
        for(const pts of paths){C.moveTo(...pts[0]);for(let i=2;i<pts.length;i+=2)C.lineTo(...pts[i])}
        line(col,w,al);
      }
    });
    C.globalCompositeOperation='source-over';
    for(const o of poles){
      const c=o.q>0?p[4]:p[3];
      halo(o.x,o.y,70*(.5+glow),c,.55);halo(o.x,o.y,26,p[4],.8);circle(o.x,o.y,4.5,p[4]);
    }
    rect(radial(W/2,H/2,hypot(W,H)*.55,alpha(p[0],0),[.6,alpha(p[0],.1)],alpha(p[0],.55)));
  }
