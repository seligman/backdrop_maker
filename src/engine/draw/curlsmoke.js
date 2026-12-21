  function curlsmoke(){
    // Everything is simulated on a fixed 960 x 540 grid (2 design units a cell), then scaled up, so every size matches.
    // A page background (the kit) uses a 480 x 270 grid and half the particles (12000, against 24000).
    const lo=state.page?2:1,gw=480,gh=272,gs=W/gw,fs=1/v.scale,ox=R()*200,oy=R()*200;
    const psi=new Float32Array((gw+2)*(gh+2));
    for(let j=0;j<gh+2;j++)for(let i=0;i<gw+2;i++)psi[j*(gw+2)+i]=fbm(i*gs*fs+ox,j*gs*fs+oy,4);
    const vx=new Float32Array(gw*gh),vy=new Float32Array(gw*gh);
    for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
      const q=(j+1)*(gw+2)+i+1,k=j*gw+i;
      vx[k]=(psi[q+gw+2]-psi[q-gw-2])/2;vy[k]=-(psi[q+1]-psi[q-1])/2;
    }
    const aw=960/lo,ah=540/lo,ag=W/aw;
    const D=new Float32Array(aw*ah),A=new Float32Array(aw*ah);
    const rs=random(61),n=v.sources;
    const src=[];for(let i=0;i<n;i++)src.push([n<2?W/2+(rs()-.5)*500:mix(260,W-260,(i+.5+(rs()-.5)*.5)/n),mix(250,H-250,rs())]);
    const steps=v.length,hs=pick(70,100)*v.scale/260,tot=floor(24000/lo/n)*n;
    const gauss=()=>{let a=0;for(let i=0;i<4;i++)a+=R();return(a-2)*1.7};
    // Particles move in batches of 64 side by side, so the processor can overlap their otherwise serial steps. Each has
    // its own random state for its jitter, and marks its place every second step (the blur hides the gaps). The ink
    // goes down after each batch, one particle's trail at a time, which keeps the memory it touches close together.
    const B=64,bx=new Float64Array(B),by=new Float64Array(B),bs=new Int32Array(B),ig=1/gs,ia=1/ag,jk=1.1/65536;
    const ns=(steps+1)>>1,tx=new Float32Array(B*ns),ty=new Float32Array(B*ns);
    for(let m0=0;m0<tot;m0+=B){
      const nb=min(B,tot-m0);
      for(let p=0;p<nb;p++){const sc=src[(m0+p)%n];bx[p]=sc[0]+gauss()*45;by[p]=sc[1]+gauss()*45;bs[p]=R()*4294967296|0}
      tx.fill(-1);
      for(let st=0;st<steps;st++){
        const ink=!(st&1),o=st>>1;
        for(let p=0;p<nb;p++){
          let x=bx[p],y=by[p];const gx=x*ig,gy=y*ig;
          if(!(gx>=0&&gy>=0&&gx<gw-1&&gy<gh-1))continue;
          const i=gx|0,j=gy|0,fx=gx-i,fy=gy-j,k=j*gw+i;
          const ux=mix(mix(vx[k],vx[k+1],fx),mix(vx[k+gw],vx[k+gw+1],fx),fy);
          const uy=mix(mix(vy[k],vy[k+1],fx),mix(vy[k+gw],vy[k+gw+1],fx),fy);
          let h=bs[p]=(bs[p]+0x6D2B79F5)|0;h=Math.imul(h^(h>>>15),1|h);h^=h+Math.imul(h^(h>>>7),61|h);h^=h>>>14;
          bx[p]=x+=ux*hs+((h&65535)-32768)*jk;by[p]=y+=uy*hs+((h>>>16)-32768)*jk;
          if(ink){tx[p*ns+o]=x*ia-.5;ty[p*ns+o]=y*ia-.5}
        }
      }
      for(let p=0;p<nb;p++)for(let o=0,e=p*ns;o<ns;o++){
        const ax=tx[e+o],ay=ty[e+o],ix=floor(ax),iy=floor(ay);
        if(ix<0||iy<0||ix>=aw-1||iy>=ah-1)continue;
        const fx2=ax-ix,fy2=ay-iy,q=iy*aw+ix,a=2*o/steps;
        const w0=(1-fx2)*(1-fy2),w1=fx2*(1-fy2),w2=(1-fx2)*fy2,w3=fx2*fy2;
        D[q]+=w0;D[q+1]+=w1;D[q+aw]+=w2;D[q+aw+1]+=w3;
        A[q]+=w0*a;A[q+1]+=w1*a;A[q+aw]+=w2*a;A[q+aw+1]+=w3*a;
      }
    }
    // soften: two box-blur passes, the radius set by the Softness setting
    const rad2=max(1,round(v.soft/lo));
    const blur=(buf)=>{
      const t=new Float32Array(buf.length),r=rad2,inv=1/(2*r+1);
      for(let pass=0;pass<2;pass++){
        for(let j=0;j<ah;j++){let s0=0;const o=j*aw;
          for(let i=-r;i<=r;i++)s0+=buf[o+min(aw-1,max(0,i))];
          for(let i=0;i<aw;i++){t[o+i]=s0*inv;s0+=buf[o+min(aw-1,i+r+1)]-buf[o+max(0,i-r)]}}
        for(let i=0;i<aw;i++){let s0=0;
          for(let j=-r;j<=r;j++)s0+=t[min(ah-1,max(0,j))*aw+i];
          for(let j=0;j<ah;j++){buf[j*aw+i]=s0*inv;s0+=t[min(ah-1,j+r+1)*aw+i]-t[max(0,j-r)*aw+i]}}
      }
    };
    blur(D);blur(A);
    const img=C.createImageData(aw,ah),dat=img.data,gl=v.glow*.01;
    // the ink's gain, scaled so the plumes are as dense as with the first version's 48000 particles marking every
    // step on 2-unit cells
    const kd=.07*(.4+1.2*gl)*(320/steps)**.6*96000/tot/lo/lo;
    const ex=new Float64Array(aw),ey=new Float64Array(ah);
    for(let i=0;i<aw;i++){const x=((i+.5)*ag-W/2)/1100;ex[i]=exp(-2*x*x)}
    for(let j=0;j<ah;j++){const y=((j+.5)*ag-H/2)/700;ey[j]=exp(-2*y*y)}
    for(let j=0,k=0,q=0;j<ah;j++)for(let i=0;i<aw;i++,k+=4,q++){
      const d=D[q],bg=.07+.07*ex[i]*ey[j];
      let c;
      if(d>1e-6){const t=1-exp(-d*kd);c=rgbRamp[round(512*sat(bg+pow(t,.9)*(.22+.5*A[q]/d)*(.7+.5*gl)))]}
      else c=rgbRamp[round(512*sat(bg))];
      dat[k]=c[0];dat[k+1]=c[1];dat[k+2]=c[2];dat[k+3]=255;
    }
    const oc=offscreen(aw,ah),ox2=oc.getContext('2d');ox2.putImageData(img,0,0);
    C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';
    C.drawImage(oc,0,0,W,H);
  }
