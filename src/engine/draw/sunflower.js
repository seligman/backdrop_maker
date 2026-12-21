  function sunflower(){
    const rr=random(5);
    const N=floor(v.seeds),GA=(137.508+v.twist/10)*rad,a0=rr()*T,rev=sign()>0,grow=.03+.16*rr(),fq=[13,21,34][floor(rr()*3)],hue=rr();
    const off=v.offset/100,ox=W/2+sign()*off*.22*W*(.6+.4*rr()),oy=H/2+sign()*off*.14*H*(.6+.4*rr());
    const Rmax=hypot(max(ox,W-ox),max(oy,H-oy))*1.04,c=Rmax/sqrt(N),lx=-.6,ly=-.8;
    const bead=v.bead/100,arms=v.arms/100;
    rect(vertical(0,H,p[0],blend(p[0],p[1],.5)));
    halo(ox,oy,Rmax*.6,p[1],.6);
    for(let n=N-1;n>=0;n--){
      const r=c*sqrt(n+.5),a=a0+n*GA,x=ox+r*cos(a),y=oy+r*sin(a);
      const sz=c*(.5+grow*n/N)*bead;
      if(x<-sz*2||x>W+sz*2||y<-sz*2||y>H+sz*2)continue;
      const t=n/N;
      const w=pow(.5+.5*sin(n*T/fq+hue*T),2),kb=.12+.7*pow(rev?1-t:t,.7);
      const k=sat(kb+arms*.95*(w-.3)*(.4+.6*(rev?1-t:t)));
      let col=shade(k);
      col=blend(col,p[4],.7*pow(1-t,6));
      circle(x+sz*.28,y+sz*.35,sz*1.05,alpha(p[0],.55));
      C.fillStyle=radial(x+lx*sz*.35,y+ly*sz*.35,sz*1.15,blend(col,p[4],.4),[.5,col],blend(col,p[0],.55));
      C.beginPath();C.arc(x,y,sz,0,T);C.fill();
    }
    halo(ox,oy,150,p[4],.4);
  }
