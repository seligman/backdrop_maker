  function burningship(){
    const wins=[[-1.7,-0.05,.25],[-1.62,-0.03,.15],[-1.7615,-0.0265,.13]];
    const rj=random(8),[bx,by,wd]=wins[round(v.region)],jx=(rj()-.5)*wd*.7,jy=(rj()-.5)*wd*.4;
    const x0=bx+jx,y0=by+jy;
    const ss=min(s,1),w=round(W*ss),h=round(H*ss),k=wd/W,N=round(v.depth),rim=v.rim*.01;
    const G=new Float32Array(w*h);
    for(let j=0;j<h;j++){
      const ci=y0+((j+.5)/ss-H/2)*k;
      for(let i=0;i<w;i++){
        const cr=x0+((i+.5)/ss-W/2)*k;
        let zr=0,zi=0,n=0,r2=0;
        for(;n<N;n++){const t=zr*zr-zi*zi+cr;zi=abs(2*zr*zi)+ci;zr=t;r2=zr*zr+zi*zi;if(r2>256)break}
        G[j*w+i]=n>=N?0:1-exp(-(n+1-Math.log(Math.log(r2)*.5)/Math.LN2)/20);
      }
    }
    // blur, then the relief slope (central differences, one-sided at the edges), with neighbours clamped at the border
    const B=new Float32Array(w*h),D=new Float64Array(w*h);
    for(let j=0;j<h;j++){const m=j*w,u=j?m-w:m,d=j<h-1?m+w:m;
      for(let i=0;i<w;i++){const q=m+i,l=i?q-1:q,r=i<w-1?q+1:q;
        B[q]=(G[q]*4+G[l]*2+G[r]*2+G[u+i]*2+G[d+i]*2+G[u+l-m]+G[u+r-m]+G[d+l-m]+G[d+r-m])/16}}
    for(let j=0;j<h;j++){const m=j*w,u=j?m-w:m,d=j<h-1?m+w:m,ky=d-u>w?1:2;
      for(let i=0;i<w;i++){const q=m+i,l=i?q-1:q,r=i<w-1?q+1:q;D[q]=(B[r]-B[l])*(r-l>1?1:2)+(B[d+i]-B[u+i])*ky}}
    const lr=rgb(p[0]),l4=rgb(p[4]),flip=lr[0]+lr[1]+lr[2]>l4[0]+l4[1]+l4[2];
    // sampled bilinearly, so exports above the 1920 grid are smooth (at 1920 and below each pixel is one cell)
    const cw=canvas.width,ch=canvas.height,dx=W/cw,dy=H/ch,img=C.createImageData(cw,ch),data=img.data,IX=new Int32Array(cw),AX=new Float64Array(cw);
    for(let px=0;px<cw;px++){const f=min(w-1,max(0,(px+.5)*dx*ss-.5));IX[px]=min(w-2,f|0);AX[px]=f-IX[px]}
    for(let py=0,o=0;py<ch;py++){
      const y=(py+.5)*dy,fy=min(h-1,max(0,y*ss-.5)),j=min(h-2,fy|0),c=fy-j,row=j*w,ty=(y/H-.5)*.06;
      for(let px=0;px<cw;px++,o+=4){
        const a=AX[px],q=row+IX[px],w00=(1-a)*(1-c),w10=a*(1-c),w01=(1-a)*c,w11=a*c;
        const b=B[q]*w00+B[q+1]*w10+B[q+w]*w01+B[q+w+1]*w11,g=D[q]*w00+D[q+1]*w10+D[q+w]*w01+D[q+w+1]*w11;
        const hl=sat(.5-g*.7*ss*12),t=sat(b*.78+(hl-.5)*.6*rim*sat(b*3)+ty),col=rgbRamp[round(512*(flip?1-t:t))];
        data[o]=col[0];data[o+1]=col[1];data[o+2]=col[2];data[o+3]=255;
      }
    }
    C.putImageData(img,0,0);
    C.fillStyle=radial(W/2,H/2,W*.75,alpha(p[0],0),alpha(p[0],.35));C.fillRect(0,0,W,H);
  }
