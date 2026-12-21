  function knotwork(){
    const c=v.size,half=c/2,nx=floor((W-90)/c),ny=floor((H-90)/c),ox=(W-nx*c)/2,oy=(H-ny*c)/2,SW=v.width,dens=v.walls/100;
    C.fillStyle=radial(W/2,H/2,1150,blend(p[0],p[1],.9),p[0]);C.fillRect(0,0,W,H);
    const gr=random(41);
    for(let i=0;i<1400;i++){const x=gr()*W,y=gr()*H;circle(x,y,.6+gr()*1.3,alpha(p[1],.25+gr()*.3))}
    const key=(X,Y)=>X*400+Y,dirs=[[1,1],[1,-1],[-1,1],[-1,-1]];
    // build the weave for one wall layout; every closed strand is a loop of mid-edge nodes
    const build=attempt=>{
      const wr=random(42+attempt*7),walls=new Set();
      for(let X=0;X<=2*nx;X++)for(let Y=0;Y<=2*ny;Y++){
        if((X+Y)%2==0)continue;
        const hor=Y%2==0,bd=hor?(Y==0||Y==2*ny):(X==0||X==2*nx);
        if(bd||wr()<dens)walls.add(key(X,Y));
      }
      const vis=new Set(),sk=(X,Y,dx,dy)=>key(X,Y)*9+(dx+1)*3+(dy+1),loops=[];
      for(let X=0;X<=2*nx;X++)for(let Y=0;Y<=2*ny;Y++){
        if((X+Y)%2==0)continue;
        for(const [ddx,ddy] of dirs){
          if(vis.has(sk(X,Y,ddx,ddy)))continue;
          {const px=X-ddx,py=Y-ddy;if(px<0||py<0||px>2*nx||py>2*ny)continue}
          const nodes=[];let x=X,y=Y,dx=ddx,dy=ddy,guard=0;
          do{
            const w=walls.has(key(x,y)),hor=y%2==0;
            vis.add(sk(x,y,dx,dy));
            let ox2=dx,oy2=dy;
            if(w){if(hor)oy2=-dy;else ox2=-dx}
            vis.add(sk(x,y,-ox2,-oy2));
            nodes.push({x,y,w,cls:dx*dy});
            dx=ox2;dy=oy2;x+=dx;y+=dy;
          }while((x!=X||y!=Y||dx!=ddx||dy!=ddy)&&++guard<5000);
          loops.push(nodes);
        }
      }
      let small=0;for(const L of loops)if(L.length<14)small++;
      return {loops,small};
    };
    let best=build(0);
    for(let a=1;a<24&&best.small>0;a++){const b=build(a);if(b.small<best.small)best=b}
    const loops=best.loops;
    const pos=n=>[ox+n.x*half,oy+n.y*half];
    const palCols=[shade(.5),shade(.66),shade(.82),shade(.58),shade(.74)];
    const colOf=i=>v.color?palCols[i%palCols.length]:shade(.66);
    const curve=L=>{
      const n=L.length,Q=L.map(pos);
      C.beginPath();
      C.moveTo((Q[n-1][0]+Q[0][0])/2,(Q[n-1][1]+Q[0][1])/2);
      for(let i=0;i<n;i++){const a=Q[i],b=Q[(i+1)%n];C.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}
      C.closePath();
    };
    loops.forEach(L=>{curve(L);C.save();C.translate(5,7);line(p[0],SW+8,.35);C.restore()});
    loops.forEach((L,i)=>{
      const col=colOf(i);
      curve(L);line(p[0],SW+2,1);
      curve(L);line(blend(col,p[0],.35),SW-5,1);
      curve(L);line(col,SW-9,1);
      curve(L);line(blend(col,p[4],.5),max(2,SW*.14),.9);
    });
    loops.forEach((L,i)=>L.forEach(n=>{
      if(n.w)return;
      if((n.cls>0)!=(n.x%2==1))return;
      const [px,py]=pos(n),ln=half*.62,dx=1,dy=n.cls>0?1:-1,col=colOf(i),e=hypot(dx,dy);
      const seg=(w,color,a=1)=>{C.beginPath();C.moveTo(px-dx/e*ln,py-dy/e*ln);C.lineTo(px+dx/e*ln,py+dy/e*ln);C.lineCap='butt';line(color,w,a);C.lineCap='round'};
      seg(SW+9,p[0],.55);
      seg(SW+2,p[0]);seg(SW-5,blend(col,p[0],.35));seg(SW-9,col);seg(max(2,SW*.14),blend(col,p[4],.5),.9);
    }));
    const vg=radial(W/2,H/2,1200,alpha(p[0],0),[.65,alpha(p[0],.05)],alpha(p[0],.45));C.fillStyle=vg;C.fillRect(0,0,W,H);
  }
