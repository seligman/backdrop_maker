  function seigaiha(){
    const Rr=v.size,gap=Rr/2,n=round(v.rings),washOn=v.wash,goldP=v.gold*.012;
    const rg=random(3);
    const wash=(x,y)=>washOn?sat(x/W*.5+y/H*.5+noise(x*.0016+3,y*.0016+9)*.22):.45+noise(x*.004,y*.004)*.08;
    C.fillStyle=vertical(0,H,p[0],p[1]);C.fillRect(0,0,W,H);
    const rows=Math.ceil(H/gap)+3,gold=blend(p[4],'#e0a928',.7);
    for(let j=-2;j<rows;j++){
      const y=j*gap,off=j&1?Rr:0;
      for(let x=-2*Rr+off;x<W+2*Rr;x+=2*Rr){
        const g=wash(x,y),gr=rg();
        const a=shade(.10+.62*g),b=shade(.26+.62*g);
        for(let i=0;i<n;i++)circle(x,y,Rr*(1-i/n),i&1?b:a);
        C.beginPath();C.arc(x,y,Rr,0,T);line(p[0],3,.6);
        for(let i=1;i<n;i++){C.beginPath();C.arc(x,y,Rr*(1-i/n),0,T);line(i&1?p[4]:p[0],1.6,i&1?.28:.4)}
        circle(x,y,Rr*.12/(n/4),alpha(p[4],.45));
        if(gr<goldP){C.beginPath();C.arc(x,y,Rr*(1-1.5/n),0,T);line(gold,4.5,.95)}
      }
    }
    C.fillStyle=radial(W*.2,H*.15,W*.8,alpha(p[3],.18),alpha(p[3],0));C.fillRect(0,0,W,H);
    C.fillStyle=radial(W/2,H/2,W*.75,alpha(p[0],0),alpha(p[0],.4));C.fillRect(0,0,W,H);
  }
