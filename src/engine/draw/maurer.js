  function maurer(){
    const nl=round(v.layers),n0=round(v.petals),op=v.opacity/100,scl=v.spread/100;
    const lum=c=>rgb(c).reduce((a,b)=>a+b,0),darkBg=lum(p[0])<lum(p[4]);
    rect(radial(W*.5,H*.5,1150,p[1],p[0]));
    const ds=[19,29,31,37,47,71,89,97,113,127],ns=[1,2,0,3,4],rs=random(5);
    // seeded shuffle of the step angles, one per layer
    for(let i=ds.length-1;i>0;i--){const j=floor(rs()*(i+1));[ds[i],ds[j]]=[ds[j],ds[i]]}
    const cx=W/2,cy=H/2;
    C.globalCompositeOperation=darkBg?'lighter':'multiply';
    for(let i=0;i<nl;i++){
      const Rr=(nl===1?560:720*pow(.25,i/(nl-1)))*scl,n=n0+ns[i],d=ds[i],rot=rs()*T;
      // inner layers carry less light so the centre stays calm
      const w=.45+.55*i/max(1,nl-1),k=(.58+.4*(1-i/max(1,nl-1)))*op,col=shade(darkBg?.5+.1*i:.95-.08*i);
      C.beginPath();for(let q=0;q<=360;q++){const th=q*d*rad,r=sin(n*th),x=cx+1.25*Rr*r*cos(th+rot),y=cy+Rr*r*sin(th+rot);q?C.lineTo(x,y):C.moveTo(x,y)}
      line(col,4.5,.06*k*(1.2-w*.4));
      C.beginPath();for(let q=0;q<=360;q++){const th=q*d*rad,r=sin(n*th),x=cx+1.25*Rr*r*cos(th+rot),y=cy+Rr*r*sin(th+rot);q?C.lineTo(x,y):C.moveTo(x,y)}
      for(let q=0;q<=720;q++){const th=q*T/720,r=sin(n*th),x=cx+1.25*Rr*r*cos(th+rot),y=cy+Rr*r*sin(th+rot);q?C.lineTo(x,y):C.moveTo(x,y)}
      line(col,.9,.42*k);
    }
    C.globalCompositeOperation='source-over';
  }
