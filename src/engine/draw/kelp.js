  function kelp(){
    const lum=c=>{const a=rgb(c);return a[0]*.3+a[1]*.59+a[2]*.11},pl=lum(p[0])>lum(p[4])?p.slice().reverse():p;
    const dens=v.density/100,rays=v.rays/100,clear=v.clarity/100,sway=v.sway/100,r0=random(11);
    const water=blend(pl[1],pl[2],.45),cur=sway>=0?1:-1,amt=.1+abs(sway)*1.5;
    rect(vertical(0,H,blend(pl[2],pl[4],.25),pl[2],blend(pl[1],pl[0],.4),pl[0]));
    halo(mix(.35,.65,r0())*W,-60,1100,pl[4],.35);
    if(rays>0){
      C.save();C.globalCompositeOperation='lighter';
      const sx0=mix(-100,300,r0()),rr=random(12);
      for(let i=0;i<13;i++){
        const x=sx0+i*mix(130,190,rr())+mix(-30,30,rr()),w=mix(40,120,rr()),slant=.3+(rr()-.5)*.1,len=H*1.15;
        C.beginPath();C.moveTo(x,0);C.lineTo(x+w,0);C.lineTo(x+w*2.4+len*slant,len);C.lineTo(x+len*slant-w*.2,len);C.closePath();
        C.fillStyle=vertical(0,len,alpha(pl[4],mix(.09,.17,rr())*rays),alpha(pl[3],.04*rays),alpha(pl[3],0));C.fill();
      }
      C.restore();
    }
    const floorY=x=>H-70+28*fbm(x/260,3.1,3)+14*sin(x/150);
    const layers=[{n:6,mixw:.62,hmin:700,hmax:1000,wid:.6,a:.5},{n:5,mixw:.42,hmin:800,hmax:1150,wid:.8,a:.7},{n:4,mixw:.22,hmin:900,hmax:1250,wid:1,a:.88},{n:2,mixw:0,hmin:1000,hmax:1350,wid:1.3,a:1}];
    layers.forEach((L,li)=>{
      const haze=(1-clear)*.95*(1-li/4),col3=blend(blend(pl[3],water,L.mixw),water,haze),col2=blend(blend(pl[2],pl[1],L.mixw*.7+.1),water,haze),floatC=blend(pl[4],col3,.35);
      if(li===1||li===3){
        C.beginPath();C.moveTo(0,H+10);for(let x=0;x<=W;x+=12)C.lineTo(x,floorY(x)+li*10-10);C.lineTo(W,H+10);C.closePath();
        C.fillStyle=li===1?blend(pl[0],pl[1],.55):pl[0];C.fill();
      }
      const rr=random(500+li),cnt=max(3,round(L.n*dens));
      for(let k=0;k<cnt;k++){
        const x0=-70+(k+.1+.8*rr())*(W+140)/cnt,by=floorY(x0)+li*10-6,h=mix(L.hmin,L.hmax,rr()),A=mix(70,150,rr())*amt,ph=rr()*T,fr=mix(2.4,3.6,rr()),lean=(rr()-.5)*80+cur*amt*105;
        const N=46,pts=[];
        for(let i=0;i<=N;i++){const t=i/N;pts.push([x0+lean*t+A*sin(t*fr+ph)*t*(1-.4*t),by-h*t,t])}
        const left=[],right=[];
        for(let i=0;i<=N;i++){
          const a=pts[max(0,i-1)],b=pts[min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,w=(6.5-4*pts[i][2])*L.wid;
          left.push([pts[i][0]-dy/l*w,pts[i][1]+dx/l*w]);right.push([pts[i][0]+dy/l*w,pts[i][1]-dx/l*w]);
        }
        path(left.concat(right.reverse()),true);fill(blend(col2,pl[0],.15));
        let side=rr()<.5?1:-1;
        for(let i=5;i<=N;i++){
          const t=pts[i][2],a=pts[i],b=pts[min(N,i+1)],c=pts[max(0,i-1)],ang=Math.atan2(b[1]-c[1],b[0]-c[0]);
          if(i%3||a[1]<-60)continue;
          side=-side;
          const len=mix(110,210,rr())*L.wid*(1-.25*t),wd=len*mix(.13,.19,rr()),dir=ang+side*mix(.55,1.0,rr()),bend=cur*mix(.5,1.1,rr())*(.4+amt)*(sin(dir)<0?1:-1),rip=rr()*T;
          const bx=a[0],by2=a[1];
          // float bladder at the blade's base
          C.save();C.translate(bx,by2);C.rotate(dir);
          const M=18,up=[],dn=[];
          for(let m=0;m<=M;m++){
            const u=m/M,w=wd*pow(sin(P*pow(u,.75)),.9)*(1+.1*sin(u*18+rip)),sy=bend*len*u*u*.5;
            up.push([len*u,sy-w]);dn.push([len*u,sy+w]);
          }
          path(up.concat(dn.reverse()),true);
          C.fillStyle=linear(0,0,len,0,col2,col3,blend(col3,pl[4],.2*L.a));C.fill();
          C.beginPath();C.moveTo(0,0);for(let m=1;m<=M-1;m++){const u=m/M;C.lineTo(len*u,bend*len*u*u*.5)}
          line(blend(col3,pl[4],.3),1.1,.35*L.a);
          C.restore();
          circle(bx+cos(dir)*9,by2+sin(dir)*9,mix(5,8,rr())*L.wid,floatC);
          circle(bx+cos(dir)*9-1.5,by2+sin(dir)*9-2,2*L.wid,alpha(pl[4],.6));
        }
      }
    });
    const rk=random(77);
    for(let i=0;i<8;i++){
      const x=rk()*W,y=floorY(x)+14,r=mix(40,110,rk()),pts=[];
      for(let j=0;j<18;j++){const a=j/18*T;pts.push([x+cos(a)*r*(1+.25*sin(a*3+i)+.1*(rk()-.5)),y+sin(a)*r*.38*(1+.2*(rk()-.5))])}
      poly(pts,blend(pl[0],pl[1],.35+.3*rk()));
    }
    for(let i=0;i<7;i++){
      const x=rk()*W,y=floorY(x)+22,r=mix(9,16,rk());
      for(let j=0;j<22;j++){const a=-P+j/21*P;segment(x,y,x+cos(a)*r*1.7,y+sin(a)*r*1.4,pl[1],1.3,.9)}
      circle(x,y,r*.55,pl[1]);
    }
    if(v.fish){
      const fr=random(91),fx=mix(500,1300,fr()),fy=mix(220,400,fr()),dir=fr()<.5?1:-1;
      for(let i=0;i<16;i++){
        const x=fx+(fr()-.5)*420,y=fy+(fr()-.5)*190,sc=mix(1.7,2.7,fr()),a=(fr()-.5)*.25;
        C.save();C.translate(x,y);C.rotate(a);C.scale(sc*dir,sc);
        C.beginPath();C.moveTo(-18,0);C.quadraticCurveTo(-4,-8,10,-1);C.lineTo(18,-7);C.lineTo(16,0);C.lineTo(18,7);C.lineTo(10,1);C.quadraticCurveTo(-4,8,-18,0);
        C.fillStyle=alpha(pl[0],.85);C.fill();C.strokeStyle=alpha(pl[4],.55);C.lineWidth=.8;C.stroke();
        C.beginPath();C.arc(-10,-1,1.1,0,T);C.fillStyle=alpha(pl[4],.8);C.fill();C.restore();
      }
    }
    const bb=random(33);
    for(let i=0;i<40;i++){const x=bb()*W,y=bb()*H*.9,r=2+bb()*4;C.beginPath();C.arc(x,y,r,0,T);line(pl[4],1,.15+.3*bb())}
    if(rays>0){
      // the surface light network, one sample per pixel (up to 2 per unit, smoothed above that) so its lines stay fine
      const gs=min(s,2),gw=Math.ceil(W*gs),gh=Math.ceil(H*.26*gs),img=C.createImageData(gw,gh),d=img.data,c4=rgb(pl[4]);
      const ux=new Float32Array(gw),vx=new Float32Array(gw);
      for(let i=0;i<gw;i++){const x=(i+.5)/gs;ux[i]=x*.018;vx[i]=x*.009+sin(x*.014)*1.7}
      for(let j=0,k=0;j<gh;j++){
        // lit where q=1-|a|/2>.93, at alpha (q-.93)*3.2, fading out down the band
        const y=(j+.5)/gs,sy=sin(y*.021)*2.3,y3=y*.03,f=816*max(0,1-y/(H*.26))*rays;
        for(let i=0;i<gw;i++,k+=4){
          const a=abs(sin(ux[i]+sy)+sin(y3+vx[i]));
          if(a<.14){d[k]=c4[0];d[k+1]=c4[1];d[k+2]=c4[2];d[k+3]=(.07-.5*a)*f}
        }
      }
      const oc=offscreen(gw,gh);oc.getContext('2d').putImageData(img,0,0);
      C.save();C.globalCompositeOperation='lighter';C.imageSmoothingEnabled=true;C.drawImage(oc,0,0,gw/gs,gh/gs);C.restore();
    }
    rect(vertical(H*.55,H,alpha(pl[0],0),alpha(pl[0],.42)),0,H*.55,W,H*.45);
    rect(alpha(water,(1-clear)*.5));
  }
