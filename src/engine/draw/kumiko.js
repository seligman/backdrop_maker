  function kumiko(){
    const style=v.lattice,L=v.size,wt=v.wood/100,glow=v.glow/100;
    const cx=W*.36,cy=H*.4;
    // paper glow
    C.fillStyle=radial(cx,cy,1300*(.6+.8*glow),p[4],[.28,blend(p[4],p[3],.55)],[.62,p[3]],p[2]);C.fillRect(0,0,W,H);
    const fr=random(31);
    for(let i=0;i<2600;i++){
      const x=fr()*W,y=fr()*H,a=fr()*T,l=8+fr()*40;
      C.beginPath();C.moveTo(x,y);C.lineTo(x+cos(a)*l,y+sin(a)*l*.5);
      line(fr()<.5?p[4]:p[2],.8,.05+fr()*.07);
    }
    const segs=[],ins=26,rails=[H*.36,H*.64];
    const ox=R()*L,oy=R()*L;
    if(style===0){
      const h=L*sqrt(3)/2,V=(a,b)=>[(a+b/2)*L-ox,b*h-oy];
      for(let b=-2;b<H/h+3;b++)for(let a=floor(-b/2)-2;a<W/L-b/2+3;a++){
        const A=V(a,b),B=V(a+1,b),Cc=V(a,b+1),D=V(a+1,b+1);
        segs.push([A,B],[A,Cc],[B,Cc]);
        for(const t of [[A,B,Cc],[B,Cc,D]]){
          const g=[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3];
          for(const q of t)segs.push([g,q]);
        }
      }
    }else if(style===1){
      const hh=L*.9;
      for(let j=-1;j<H/hh+2;j++)for(let i=-1;i<W/L+2;i++){
        const x=i*L-ox,y=j*hh-oy;
        segs.push([[x,y],[x+L,y]],[[x,y],[x,y+hh]],[[x,y],[x+L,y+hh]],[[x+L,y],[x,y+hh]]);
      }
    }else{
      // hexagons with a three-spoke centre (mitsukude)
      const dx=L*sqrt(3)/2*1.0;
      for(let j=-2;j<H/(L*1.5)+3;j++)for(let i=-2;i<W/(dx*2)+3;i++){
        const x=(i*2+(j&1))*dx-ox,y=j*L*1.5-oy,pts=[];
        for(let k=0;k<6;k++)pts.push([x+cos(P/6+k*P/3)*L*.98,y+sin(P/6+k*P/3)*L*.98]);
        for(let k=0;k<6;k++)segs.push([pts[k],pts[(k+1)%6]]);
        for(let k=0;k<6;k+=2)segs.push([[x,y],pts[k]]);
      }
    }
    const wood=blend(blend(p[0],p[1],.7),blend(p[2],p[3],.5),.2+.6*wt),hi=blend(p[3],p[4],.3);
    const sc=L/150;
    const wd=min(8,max(5,7*sqrt(sc)));
    C.save();C.beginPath();C.rect(ins,ins,W-2*ins,H-2*ins);C.clip();
    const stroke=(col,w,a,dx=0,dy=0)=>{
      C.beginPath();for(const [A,B] of segs){C.moveTo(A[0]+dx,A[1]+dy);C.lineTo(B[0]+dx,B[1]+dy)}
      C.lineCap='butt';line(col,w,a);C.lineCap='round';
    };
    stroke(p[0],wd*2.9,.05,5,7);stroke(p[0],wd*2,.1,4,5);stroke(p[0],wd*1.3,.18,2.5,3);
    stroke(p[0],wd,1);stroke(wood,wd*.72,1,-.4,-.4);
    const gr=random(32);
    C.beginPath();for(let i=0;i<segs.length;i++){const [A,B]=segs[i];if(gr()<.7){const t=gr();const x=mix(A[0],B[0],t),y=mix(A[1],B[1],t);C.moveTo(x,y);C.lineTo(x+(B[0]-A[0])*.3,y+(B[1]-A[1])*.3)}}
    line(blend(wood,p[0],.5),.8,.35);
    stroke(hi,1.4,.8,-1.4,-1.4);
    C.restore();
    const bar=(x,y,w,h)=>{
      C.fillStyle=p[0];C.fillRect(x-2,y-2,w+4,h+4);
      C.fillStyle=wood;C.fillRect(x,y,w,h);
      const g=linear(x,y,x+(w>h?0:w),y+(w>h?h:0),alpha(hi,.5),alpha(hi,0),alpha(p[0],.25));C.fillStyle=g;C.fillRect(x,y,w,h);
    };
    C.fillStyle=alpha(p[0],.25);C.fillRect(ins,ins,W,6);
    if(v.rails)for(const y of rails)bar(0,y-9,W,18);
    bar(0,0,W,ins);bar(0,H-ins,W,ins);bar(0,0,ins,H);bar(W-ins,0,ins,H);
    const vg=radial(W/2,H/2,1250,alpha(p[0],0),[.7,alpha(p[0],.06)],alpha(p[0],.3));C.fillStyle=vg;C.fillRect(0,0,W,H);
  }
