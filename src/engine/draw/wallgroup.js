  function wallgroup(){
    const grp=+v.group,r=random(31),S=v.cell*(grp===2?1.1:1),ang=(v.angle)*rad,ca=cos(ang),sa=sin(ang);
    const ph=r()*50,ph2=50+r()*50;
    const blobs=[0,1,2].map(()=>[.15+.7*r(),.1+.6*r(),.12+.18*r()]);
    const bandN=round(v.bands),K=1.2+v.detail*.014,lw=.012+v.line*.0011;
    const ink=rgbRamp[40],dk=rgbRamp[0];
    field((x0,y0)=>{
      const cx=x0-W/2,cy=y0-H/2;
      let x=cx*ca+cy*sa,y=-cx*sa+cy*ca,mx,my;
      if(grp===0){ // p4m: square, four mirrors
        let u=x/S,t=y/S;u-=floor(u);t-=floor(t);u=abs(u-.5);t=abs(t-.5);
        if(t>u){const w=u;u=t;t=w}
        mx=u*2;my=t*2;
      }else if(grp===3){ // cmm: rectangular, mirrors plus half turns
        let u=x/S,t=y/(S*.78);u-=floor(u);t-=floor(t);u=abs(u-.5);t=abs(t-.5);
        if(u+t>.5){u=.5-u;t=.5-t}
        mx=u*2;my=t*2*.78;
      }else{ // p6m and p3m1: triangle lattice
        const h=S*.9;
        let a=x/h,b=(-x*.5+y*.8660254)/h,c;
        a=a*1.1547;b=b*1.1547;c=-a-b;
        const na=round(a),nb=round(b);a-=na;b-=nb;c=-a-b;
        for(let it=0;it<3;it++){
          let t;
          if(a<b){t=a;a=b;b=t}if(b<c){t=b;b=c;c=t}if(a<b){t=a;a=b;b=t}
          if(a-c>1){const A=c+1,Cc=a-1;a=A;c=Cc}
        }
        {let t;if(a<b){t=a;a=b;b=t}if(b<c){t=b;b=c;c=t}if(a<b){t=a;a=b;b=t}}
        if(grp===2&&b>0){const A=-c,B=-b,Cc=-a;a=A;b=B;c=Cc}
        mx=(a-.5*b-.5*c)*1.3;my=(b-c)*.8660254*1.3;
      }
      const qx=mx*K+ph,qy=my*K+ph2;
      const wx=noise(qx*.9+4,qy*.9)*.7,wy=noise(qx*.9,qy*.9+9)*.7;
      let g=fbm(qx+wx,qy+wy,3)*1.7+.5;
      for(const bl of blobs){const dx=mx-bl[0]*.6,dy=my-bl[1]*.6;g+=.55*exp(-(dx*dx+dy*dy)/(bl[2]*bl[2]*.25))}
      const lv=g*bandN,bi=floor(lv),fr=lv-bi,bc=max(0,min(bandN-1,bi));
      const t=.14+bc*(.72/max(1,bandN-1))+.06*sin(lv*2.2);
      const e=1-sat(min(fr,1-fr)/lw);
      const col=rgbRamp[round(512*sat(t))];
      const vig=1-.34*pow(hypot((x0/W-.5)*1.15,(y0/H-.5)*1.5),2)*1.6;
      const m=e*.85;
      return [max(0,min(255,(col[0]*(1-m)+ink[0]*m)*vig)),max(0,min(255,(col[1]*(1-m)+ink[1]*m)*vig)),max(0,min(255,(col[2]*(1-m)+ink[2]*m)*vig))];
    });
  }
