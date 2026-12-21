  function schotter(){
    const sz=v.cell,cols=Math.ceil(W/sz)+5,rows=Math.ceil(H/sz)+4,dir=round(v.direction),st=round(v.style),amt=v.disorder/100,lw=v.weight;
    C.fillStyle=vertical(0,H,blend(p[0],p[1],.35),p[0]);C.fillRect(0,0,W,H);
    const gr=random(77),maxd=hypot(W,H)/2;
    C.save();C.translate(W/2,H/2);C.rotate(-.06);
    const x0=-cols*sz/2,y0=-rows*sz/2,items=[];
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const cx=x0+(c+.5)*sz,cy=y0+(r+.5)*sz,u=r/(rows-1);
      const rd=sat(hypot(cx,cy)/(maxd*.85)),base=dir===0?u:dir===1?1-u:dir===2?rd:1-rd;
      const d=pow(sat(base),dir>1?2.2:1.45)*amt;
      items.push({cx,cy,d,a:(gr()*2-1)*d*.95,dx:(gr()*2-1)*d*sz*.5,dy:(gr()*2-1)*d*sz*.5,k:gr(),m:gr()});
    }
    const side=sz*.78,bg=blend(p[0],p[1],.2);
    C.lineJoin='miter';
    for(const it of items){
      C.save();C.translate(it.cx+it.dx,it.cy+it.dy);C.rotate(it.a);
      C.beginPath();C.rect(-side/2,-side/2,side,side);
      const accent=it.k>(st===1?.93:.86),bright=it.k<(st===1?.1:.2);
      if(st===1)C.fillStyle=alpha(shade(.28+.4*sat(it.d)+.3*(it.m-.5)),.88);
      else if(st===2&&it.m>.82)C.fillStyle=alpha(shade(.3+.35*it.m),.8);
      else C.fillStyle=accent?alpha(p[2],.95):alpha(blend(bg,p[1],.3),.9);
      C.fill();
      const edge=st===1?alpha(p[4],.35+.4*it.d):bright?p[4]:blend(p[4],p[3],.35+.4*(1-sat(it.d)));
      line(edge,lw,1);
      C.restore();
    }
    C.restore();
    C.fillStyle=radial(W/2,H/2,W*.75,alpha(p[0],0),alpha(p[0],.75));C.fillRect(0,0,W,H);
  }
