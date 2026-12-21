  function supershape(){
    const m=v.lobes,r=random(6),drift=v.drift/100,NL=v.layers,tw=v.twist*rad,steps=720,cx=W/2,cy=H/2,R0=700;
    const A={n1:mix(.4,1.5,r()),n2:mix(1.8,7,r()),n3:mix(1.8,7,r())},B={n1:mix(.4,1.5,r()),n2:mix(1.8,7,r()),n3:mix(1.8,7,r())};
    const dx=mix(-90,90,r())*drift,dy=mix(-60,60,r())*drift,fillA=v.fill/100;
    rect(radial(cx,cy,1200,blend(p[1],p[0],.15),p[0]));
    halo(cx,cy,720,p[2],.18);
    const sf=(phi,q)=>pow(pow(abs(cos(m*phi/4)),q.n2)+pow(abs(sin(m*phi/4)),q.n3),-1/q.n1);
    const outline=q=>{
      const rs=[];let mx=0;
      for(let k=0;k<steps;k++){const rr=sf(k/steps*T,q);rs.push(rr);if(rr>mx)mx=rr}
      return rs.map(e=>e/mx);
    };
    for(let i=0;i<NL;i++){
      const t=i/(NL-1),rs=outline({n1:mix(A.n1,B.n1,t),n2:mix(A.n2,B.n2,t),n3:mix(A.n3,B.n3,t)});
      const Ri=R0*(1-.93*pow(t,.85)),rot=t*tw,x0=cx+dx*t,y0=cy+dy*t;
      C.beginPath();
      for(let k=0;k<=steps;k++){
        const a=k/steps*T+rot,rr=rs[k%steps]*Ri,x=x0+rr*cos(a),y=y0+rr*sin(a);
        k?C.lineTo(x,y):C.moveTo(x,y);
      }
      C.closePath();
      C.fillStyle=alpha(shade(.25+.5*t),.09*fillA);C.fill();
      line(shade(.45+.5*t),1.7,(.35+.5*t)*.8);
    }
    const rs=outline(B),Ri=R0*.07,x0=cx+dx,y0=cy+dy;
    C.beginPath();
    for(let k=0;k<=steps;k++){const a=k/steps*T+tw,rr=rs[k%steps]*Ri;k?C.lineTo(x0+rr*cos(a),y0+rr*sin(a)):C.moveTo(x0+rr*cos(a),y0+rr*sin(a))}
    C.closePath();halo(x0,y0,Ri*5,p[4],.45);C.fillStyle=alpha(p[4],.8);C.fill();
    rect(radial(W/2,H/2,1250,alpha(p[0],0),alpha(p[0],.4)));
  }
