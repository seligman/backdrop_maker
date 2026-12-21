  function stalks(){
    const cs=[[-.8,.156],[-.4,.6],[.285,.01],[-.70176,-.3842],[-.745,.113],[-.1,.651]];
    const [cr,ci]=cs[v.julia],rk=random(4);
    const ang=v.tilt*rad+(rk()-.5)*.3,zoom=1.05/(v.zoom/100),ox=rk()*.3-.05,oy=(rk()-.5)*.4;
    const pc=[(rk()-.5)*.6,(rk()-.5)*.6],trr=.3+rk()*.2;
    const soft=v.softness/100,w1=v.trap==1?0:1,w2=v.trap==0?0:1;
    const out=[0,0,0],ca=cos(ang),sa=sin(ang),sc=zoom/(H/2);
    field((x,y)=>{
      const u=(x-W/2)*sc+ox,w=(y-H/2)*sc+oy;
      let zr=u*ca-w*sa,zi=u*sa+w*ca,d1=9,d2=9,i1=0,i2=0,n=0;
      for(;n<48;n++){
        const t=zr*zr-zi*zi+cr;zi=2*zr*zi+ci;zr=t;
        if(zr*zr+zi*zi>1e4)break;
        const a=abs(zr),b=abs(zi),m=a<b?a:b;if(m<d1){d1=m;i1=n}
        const dd=abs(sqrt((zr-pc[0])*(zr-pc[0])+(zi-pc[1])*(zi-pc[1]))-trr);if(dd<d2){d2=dd;i2=n}
      }
      const inn=n>=48,bg=rgbRamp[round(512*(inn?.1:.04+.1*sat(n/10)))];
      const k1=1/(1+60/(soft*soft)*d1*d1+4/soft*d1),k2=1/(1+90/(soft*soft)*d2*d2+4/soft*d2);
      const m1=rgbRamp[round(512*(.3+.4*((i1*.29)%1)))],m2=rgbRamp[round(512*(.65+.35*((i2*.23)%1)))];
      const f1=k1*.9*sat(n/3+.3)*w1,f2=k2*(inn?.55:.8)*sat(n/3+.3)*w2;
      let r=bg[0]+(m1[0]-bg[0])*f1,gg=bg[1]+(m1[1]-bg[1])*f1,b=bg[2]+(m1[2]-bg[2])*f1;
      r+=(m2[0]-r)*f2*.8;gg+=(m2[1]-gg)*f2*.8;b+=(m2[2]-b)*f2*.8;
      out[0]=r;out[1]=gg;out[2]=b;
      return out;
    });
  }
