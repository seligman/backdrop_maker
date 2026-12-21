  function torusknot(){
    C.fillStyle=radial(W*.5,H*.5,1200,blend(p[1],p[0],.35),p[0]);C.fillRect(0,0,W,H);
    halo(W*.5,H*.5,760,p[2],.22);
    // [p,q,torus radius]: the five-pointed knot's star corners are too tight for the tube on the usual radius 2, so it sits on a wider torus
    const kinds=[[2,3,2],[3,4,2],[3,5,2],[2,5,2.75],[4,5,2]],[pp,qq,R0]=kinds[v.knot];
    const rk=random(9);
    const ax0=.45+v.tilt*rad,ay0=(rk()-.5)*.5,az=rk()*T+v.turn*rad;
    // choose the viewing angles near the wanted ones where no stretch of the tube points at the viewer (that is what pinches and hooks it);
    // where no view near them is clear (the steep five-lobed knots, or a strong tilt), flatten the knot's out-of-plane swing until one is
    let ax=ax0,ay=ay0,kz=1;const tg=new Float64Array(1440);
    for(let n=10;;n--){
      kz=n/10;let best=1e9,bm=0;
      for(let i=0;i<480;i++){const t=i/480*T,d=T/480*.01,f=u=>{const r=cos(qq*u)+R0;return[r*cos(pp*u),r*sin(pp*u),-kz*sin(qq*u)]},a=f(t),b=f(t+d),l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);tg[i*3]=(b[0]-a[0])/l;tg[i*3+1]=(b[1]-a[1])/l;tg[i*3+2]=(b[2]-a[2])/l}
      for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
        const ca=ax0+i*.045,cb=ay0+j*.045,pen=.25*hypot(i,j)*.045,sa=sin(ca),c=cos(ca),sb=sin(cb),cc=cos(cb);let m=0;
        for(let k=0;k<1440&&m+pen<best;k+=3)m=max(m,abs(-tg[k]*sb+(tg[k+1]*sa+tg[k+2]*c)*cc));
        if(m+pen<best){best=m+pen;bm=m;ax=ca;ay=cb}
      }
      if(bm<=.9||n<=4)break;
    }
    const N=5400,pts=[];
    const sc=H*.148*v.size/100,rt=sc*.2*v.tube/100,sk=sc*(3/(R0+1));
    for(let i=0;i<N;i++){
      const t=i/N*T,r=cos(qq*t)+R0;
      const X=r*cos(pp*t),Y=r*sin(pp*t),Z=-kz*sin(qq*t);
      const y1=Y*cos(ax)-Z*sin(ax),z1=Y*sin(ax)+Z*cos(ax);
      const x2=X*cos(ay)+z1*sin(ay),z2=-X*sin(ay)+z1*cos(ay);
      const x3=x2*cos(az)-y1*sin(az),y3=x2*sin(az)+y1*cos(az);
      pts.push({x:W*.5+x3*sk,y:H*.5+y3*sk,z:z2});
    }
    let zmin=1e9,zmax=-1e9;for(const q of pts){zmin=min(zmin,q.z);zmax=max(zmax,q.z)}
    let ymax=-1e9;for(const q of pts)ymax=max(ymax,q.y);
    if(v.shadow){C.save();C.translate(W*.5,min(H*.95,ymax+rt*1.6));C.scale(1,.2);halo(0,0,720*v.size/100,blend(p[0],'#000000',.55),.9);C.restore()}
    const segs=[],K=2;
    for(let i=0;i<N;i+=K){const a=pts[i],b=pts[(i+K+1)%N];segs.push({a,b,z:(a.z+b.z)/2})}
    segs.sort((u,w)=>u.z-w.z);
    const r=rt,Lx=-.55,Ly=-.83;
    for(const g of segs){
      const zn=(g.z-zmin)/(zmax-zmin),t=.24+.46*zn,base=shade(t),dk=blend(p[0],base,.42),hi=blend(shade(t+.28),p[4],.2*zn);
      let tx=g.b.x-g.a.x,ty=g.b.y-g.a.y;const l=hypot(tx,ty)||1;tx/=l;ty/=l;
      const nx=-ty,ny=tx,mx=(g.a.x+g.b.x)/2,my=(g.a.y+g.b.y)/2,u=min(.66,max(.34,.5+.5*(nx*Lx+ny*Ly)*.75));
      const gr=C.createLinearGradient(mx-nx*r,my-ny*r,mx+nx*r,my+ny*r);
      gr.addColorStop(0,dk);gr.addColorStop(.1,blend(base,dk,.4));
      gr.addColorStop(u-.22,base);gr.addColorStop(u,hi);gr.addColorStop(u+.22,blend(base,dk,.35));gr.addColorStop(.92,blend(base,dk,.65));gr.addColorStop(1,dk);
      C.beginPath();C.moveTo(g.a.x,g.a.y);C.lineTo(g.b.x,g.b.y);C.lineWidth=r*2;C.strokeStyle=gr;C.lineCap='round';C.stroke();
    }
    C.lineCap='round';
  }
