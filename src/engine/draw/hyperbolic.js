  function hyperbolic(){
    const opts=[[7,3],[5,4],[4,5],[3,7],[8,3],[6,4]];
    // By seed: the sixth tiling on a second draw (1 in 6), else one of the first five from the first draw, as before
    // there was a sixth; so each comes up 1 time in 6
    const sel=v.tiling|0,tr=random(1),u=tr();
    const [np,nq]=opts[sel>0?sel-1:tr()<1/6?5:floor(u*5)];
    const a=P/np,b=P/nq,ca=cos(a),d=cos(b)/sqrt(ca*ca-sin(b)**2),rr=sqrt(d*d-1);
    // the seed, in every tiling: which ring gets which tone, which half of each tile is darker, and a turn anywhere
    // within one period of the pattern's rotational symmetry (2a), so an edge, a corner or anything between to the right
    const sd=random(2),ph=floor(sd()*4),pf=sd()<.5?1:0;
    const cx=W/2,cy=H/2,Rd=.47*H,rot=v.turn*rad+sd()*2*a,cr=cos(rot),sr=sin(rot);
    const px=1/Rd*(1/s);
    const cc=i=>rgbRamp[i],k0=rgb(p[0]);
    const mc=(A,B,t)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t];
    const rim=rgb(p[3]),hi=rgb(p[4]),sa=sin(a),r2c=rr*rr;
    const gl=v.glow/100,ew=v.edge/100,two=v.checker;
    const ca2=cos(a);
    field((x,y)=>{
      const X=(x-cx)/Rd,Y=(y-cy)/Rd,q0=X*X+Y*Y;
      if(q0>=1){
        const e=(sqrt(q0)-1)*Rd,g=(exp(-e/26)*.55+exp(-e/110)*.18)*gl;
        return mc(k0,rim,min(1,g)*(1-.35*sat(e/500)));
      }
      let zx=X*cr+Y*sr,zy=-X*sr+Y*cr,sc=1,n=ph,par=pf,ok=false;
      for(let it=0;it<70;it++){
        let th=Math.atan2(zy,zx);if(th<0)th+=T;
        const m=floor(th/a);let f=th-m*a;if(m&1){f=a-f;par^=1}
        const r=hypot(zx,zy);zx=r*cos(f);zy=r*sin(f);
        const dx=zx-d,q=dx*dx+zy*zy;
        if(q<r2c){const k=r2c/q;zx=d+dx*k;zy*=k;sc*=k;n++;par^=1}else{ok=true;break}
      }
      const fade=pow(1-q0,.3);
      if(!ok||sc>1e5)return mc(k0,rim,.5*fade);
      const dC=(hypot(zx-d,zy)-rr)/sc,d0=zy/sc,d1=(zx*sa-zy*ca2)/sc;
      const hw=max(.006*ew*(1-q0),px*.5*(ew>0?1:0));
      const ef=sat((1-q0)/.12),e2=ew>0?sat(1-(dC-hw)/(px*1.3))*ef:0,e01=ew>0?sat(1-(min(d0,d1)-hw*.5)/(px*1.1))*.28*ef:0;
      const tri=hypot(zx,zy)/(d-rr);
      const tcol=two?.34+(par?.26:0)+.1*sat(1-tri):.30+.12*(n%4)+(par?.07:0)+.08*sat(1-tri);
      let col=mc(cc(round(512*sat(tcol*.8))),cc(round(512*sat(tcol+.12))),sat(tri*.9));
      col=mc(col,hi,e01*.6);
      col=mc(col,hi,e2*.9);
      return mc(k0,col,fade);
    });
  }
