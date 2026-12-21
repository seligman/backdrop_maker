  function sashiko(){
    const k=v.stitch*.01,wear=v.wear*.01,motif=round(v.motif);
    const shadow=blend(p[0],'#000000',.5),thread=blend(p[4],'#ffffff',.2);
    field((x,y)=>{
      const cx=floor(x/5),cy=floor(y/5);
      const hT=noise(x*.014+5,cy*.9+2),vT=noise(cx*.9+7,y*.014+11);
      const th=(((cx+cy)&1)?hT:vT)*.5+.5;
      const fold=fbm(x*.0016+4,y*.0016+1)*.5;
      return sat(.04+.16*th+.12*(fold+.3)+(y/H)*.05);
    });
    const worn=(x,y)=>1-wear*(1-smooth(sat(.5+fbm(x*.003+20,y*.003+3)*1.6)))*.8;
    const r=random(31),lw=3.4*pow(k,.6),pitch=19*k;
    const dash=(x1,y1,x2,y2)=>{
      const mx=(x1+x2)/2,my=(y1+y2)/2,a=Math.atan2(y2-y1,x2-x1)+(r()-.5)*.05,l=hypot(x2-x1,y2-y1)*.5*(1+(r()-.5)*.3);
      const ox=(r()-.5)*1.6,oy=(r()-.5)*1.6,dx=cos(a)*l,dy=sin(a)*l,al=worn(mx,my);
      C.beginPath();C.moveTo(mx+ox-dx+1.5,my+oy-dy+1.5);C.lineTo(mx+ox+dx+1.5,my+oy+dy+1.5);line(shadow,lw+.3,.55*al);
      C.beginPath();C.moveTo(mx+ox-dx,my+oy-dy);C.lineTo(mx+ox+dx,my+oy+dy);line(thread,lw,.92*al);
    };
    const run=(ax,ay,bx,by)=>{
      const L=hypot(bx-ax,by-ay),n=max(2,round(L/pitch));
      for(let i=0;i<n;i++){const t0=(i+.12)/n,t1=(i+.88)/n;dash(mix(ax,bx,t0),mix(ay,by,t0),mix(ax,bx,t1),mix(ay,by,t1))}
    };
    const rsh=random(9);C.save();C.translate(rsh()*90-45,rsh()*90-45);
    if(motif===0){
      // the same 45° lines (x=c-y and x=c-H+y), run e past every edge so the ±45 shift above never bares an edge
      const sp=76*k,e=60;
      for(let c=-2*e;c<W+H+2*e;c+=sp){
        run(c+e,-e,c-H-e,H+e);run(c-H-e,-e,c+e,H+e);
      }
    }else if(motif===1){
      const S=150*k;
      for(let ox=-S;ox<W+S;ox+=S)for(let oy=-S;oy<H+S;oy+=S)for(const q of [1,.66,.32]){
        const cx=ox+S/2,cy=oy+S/2,h=S/2*q;
        const pts=[[cx,cy-h],[cx+h,cy],[cx,cy+h],[cx-h,cy],[cx,cy-h]];
        for(let i=0;i<4;i++)run(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]);
      }
    }else if(motif===2){
      const S=130*k,rr=S*.7071;
      for(let gx=-2;gx<W/S+3;gx++)for(let gy=-2;gy<H/S+3;gy++){
        const cx=gx*S,cy=gy*S,n=round(T*rr/pitch);
        for(let i=0;i<n;i++){const a0=T*(i+.1)/n,a1=T*(i+.88)/n;
          dash(cx+rr*cos(a0),cy+rr*sin(a0),cx+rr*cos(a1),cy+rr*sin(a1))}
      }
    }else{
      const S=110*k;
      for(let gx=-1;gx<W/S+2;gx++)for(let gy=-1;gy<H/S+2;gy++){
        const cx=gx*S,cy=gy*S,h=S*.34;
        run(cx-h,cy,cx+h,cy);run(cx,cy-h,cx,cy+h);
        const x2=cx+S/2,y2=cy+S/2,h2=S*.17;
        run(x2-h2,y2-h2,x2+h2,y2+h2);run(x2-h2,y2+h2,x2+h2,y2-h2);
      }
    }
    C.restore();
    C.fillStyle=radial(W/2,H/2,W*.7,alpha(p[0],0),alpha(p[0],.4));C.fillRect(0,0,W,H);
  }
