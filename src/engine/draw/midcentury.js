  function midcentury(){
    const bg=blend(p[0],p[1],.75),ps=random(41),dr=random(42),ir=random(43),sr=random(44);
    rect(bg);
    const r=v.spacing,out=!!v.outline,mixk=+v.mix,pts=[];
    for(let t=0;t<14000&&pts.length<420;t++){
      const x=ps()*(W+80)-40,y=ps()*(H+80)-40,rr=r*(.9+.2*ps()),sc=.7+.5*ps();
      if(pts.every(q=>hypot(q[0]-x,q[1]-y)>rr))pts.push([x,y,sc]);
    }
    const cols=[p[2],p[3],p[4],blend(p[2],p[4],.45)];
    if(v.dashes){
      for(let i=0;i<70;i++){
        const x=dr()*W,y=dr()*H,a=dr()*T;
        for(let j=0;j<3;j++){const ox=cos(a+P/2)*j*9,oy=sin(a+P/2)*j*9;
          C.beginPath();C.moveTo(x+ox,y+oy);C.lineTo(x+ox+cos(a)*26,y+oy+sin(a)*26);line(p[3],3,.5)}
      }
    }
    const items=pts.map(q=>({x:q[0],y:q[1],s:q[2],kind:mixk===0?[0,0,1,2,3,3,0][floor(ir()*7)]:mixk-1,rot:ir()*T,c:floor(ir()*4),c2:floor(ir()*2),n:floor(8+ir()*5),w:Array.from({length:7},()=>.7+.4*ir())}));
    items.sort((a,b)=>b.s-a.s);
    const unit=r*.36;
    for(const it of items){
      const col=cols[(it.c+it.c2)%4],R0=it.s*unit,c2=cols[(it.c+2)%4],lw=max(1.5,R0*.15);
      C.save();C.translate(it.x,it.y);C.rotate(it.rot);C.globalAlpha=it.s>1?.92:1;
      const ink=out?(c=>{C.fillStyle=bg;C.fill();C.lineWidth=lw;C.strokeStyle=c;C.stroke()}):(c=>{C.fillStyle=c;C.fill()});
      if(it.kind===0){ // boomerang
        C.beginPath();C.moveTo(-R0*1.5,R0*.4);
        C.quadraticCurveTo(-R0*.1,-R0*1.7,R0*1.45,-R0*.05);
        C.lineTo(R0*1.3,R0*.15);
        C.quadraticCurveTo(R0*.05,-R0*.55,-R0*1.35,R0*.55);
        C.closePath();ink(col);
        if(!out){circle(-R0*1.42,R0*.47,R0*.12,col);circle(R0*1.38,R0*.05,R0*.1,col);circle(-R0*.05,-R0*.28,R0*.1,p[1])}
        else circle(-R0*.05,-R0*.28,R0*.09,col);
      }else if(it.kind===1){ // starburst
        const n=it.n;C.beginPath();
        for(let i=0;i<n*2;i++){const a=i*P/n,rr=i%2?R0*.35:R0*1.1;C.lineTo(cos(a)*rr,sin(a)*rr)}
        C.closePath();ink(col);
        for(let i=0;i<n;i++)circle(cos(i*T/n)*R0*1.28,sin(i*T/n)*R0*1.28,R0*.07,out?col:c2);
        circle(0,0,R0*.16,out?col:p[0]);
      }else if(it.kind===2){ // atom
        for(let i=0;i<3;i++){C.save();C.rotate(i*P/3);C.beginPath();C.ellipse(0,0,R0*1.2,R0*.42,0,0,T);C.restore();line(col,R0*(out?.07:.13),1)}
        circle(0,0,R0*.22,out?col:c2);
        for(let i=0;i<3;i++)circle(cos(i*P/3+.3)*R0*1.2,sin(i*P/3+.3)*R0*.42,R0*.09,col);
      }else{ // amoeba
        const n=7,pp=[];for(let i=0;i<n;i++){const a=i*T/n,rr=R0*it.w[i];pp.push([cos(a)*rr,sin(a)*rr])}
        C.beginPath();
        for(let i=0;i<n;i++){
          const a=pp[(i+n-1)%n],b=pp[i],c=pp[(i+1)%n],d=pp[(i+2)%n];
          if(!i)C.moveTo(b[0],b[1]);
          C.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]);
        }
        C.closePath();ink(col);
        circle(R0*.15,0,R0*.2,out?col:c2);circle(-R0*.3,R0*.25,R0*.09,out?col:c2);
      }
      C.restore();
    }
    C.globalAlpha=1;
  }
