  function riso(){
    const cell=v.dots,nl=round(v.inks),gAmt=v.speckle/100,mis=v.misreg;
    const lum=c=>rgb(c).reduce((a,b)=>a+b,0),base=lum(p[0])>lum(p[4])?p[0]:p[4],paper=blend(base,'#ffffff',.15);
    rect(paper);
    const gr=random(8);
    for(let i=0;i<20000*gAmt;i++){C.fillStyle=alpha(p[2],.03+gr()*.05);C.fillRect(gr()*W,gr()*H,2,2)}
    const all=[[p[1],15],[p[3],75],[p[2],45]];
    const layers=all.slice(0,nl);
    const blob=(x,y,cx,cy,r)=>exp(-(((x-cx)**2+(y-cy)**2)/(r*r)));
    C.globalCompositeOperation='multiply';
    layers.forEach(([ink,ang],li)=>{
      const r=random(20+li),shapes=[];
      const q=(a,b)=>mix(a,b,r());
      const ns=3+floor(r()*2);
      for(let k=0;k<ns;k++)shapes.push([q(200,1720),q(100,980),q(180,420)]);
      const cc=[q(500,1400),q(300,800),q(250,450)];
      const ramp=li===1?.4:0;
      const F=(x,y)=>{let f=0;for(const[s,t,u]of shapes)f+=blob(x,y,s,t,u);
        const d=hypot(x-cc[0],y-cc[1]);f+=sat(1-abs(d-cc[2])/70)*.9;
        f+=ramp*sat((x-W*.2)/(W*.9));return sat(f)};
      const a=ang*rad,ca=cos(a),sa=sin(a),ox=q(-1,1)*mis,oy=q(-1,1)*mis;
      C.fillStyle=alpha(blend(ink,paper,.1),.78);
      const half=hypot(W,H)/2;
      for(let u=-half;u<half;u+=cell)for(let v2=-half;v2<half;v2+=cell){
        const x=W/2+u*ca-v2*sa,y=H/2+u*sa+v2*ca;
        if(x<-20||x>W+20||y<-20||y>H+20)continue;
        const f=F(x,y);if(f<.04)continue;
        C.beginPath();C.arc(x+ox,y+oy,cell*.6*sqrt(f),0,T);C.fill();
      }
    });
    C.globalCompositeOperation='source-over';
    for(let i=0;i<9000*gAmt;i++){C.fillStyle=alpha(paper,.8);C.fillRect(gr()*W,gr()*H,2,2)}
  }
