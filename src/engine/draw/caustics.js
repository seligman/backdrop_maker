  function caustics(){
    const GW=960,GH=540,buf=new Float32Array(GW*GH),r=random(5);
    const n=v.waves,size=v.size/100,depth=v.depth/100,bri=v.glow/100,calm=sqrt(14/n),waves=[];
    for(let i=0;i<n;i++){
      const lam=mix(50,200,r())*size,a=r()*T,k=T/lam;
      waves.push({kx:k*cos(a),ky:k*sin(a),ph:r()*T,amp:lam/size*mix(.6,1.4,r())*.03*depth*calm});
    }
    const SX=1920,SY=1080,sc=GW/SX,M=150;
    const ss=new Float64Array(n),cc=new Float64Array(n),ds=new Float64Array(n),dc=new Float64Array(n),ux=new Float64Array(n),uy=new Float64Array(n);
    for(let j=0;j<n;j++){const w=waves[j],kk=hypot(w.kx,w.ky);ds[j]=sin(w.kx);dc[j]=cos(w.kx);ux[j]=w.amp*w.kx/kk;uy[j]=w.amp*w.ky/kk}
    for(let y=-M;y<SY+M;y++){
      for(let j=0;j<n;j++){const w=waves[j],ph=-w.kx*M+w.ky*y+w.ph;ss[j]=sin(ph);cc[j]=cos(ph)}
      for(let x=-M;x<SX+M;x++){
        let gx=0,gy=0;
        for(let j=0;j<n;j++){
          const c=cc[j];gx+=ux[j]*c;gy+=uy[j]*c;
          const s2=ss[j]*dc[j]+cc[j]*ds[j],c2=cc[j]*dc[j]-ss[j]*ds[j];ss[j]=s2;cc[j]=c2;
        }
        const X=(x+gx)*sc,Y=(y+gy)*sc;
        if(X<0||Y<0||X>=GW-1||Y>=GH-1)continue;
        const i=X|0,k=Y|0,fx=X-i,fy=Y-k,k0=k*GW,k1=k0+GW;
        buf[k0+i]+=(1-fx)*(1-fy);buf[k0+i+1]+=fx*(1-fy);buf[k1+i]+=(1-fx)*fy;buf[k1+i+1]+=fx*fy;
      }
    }
    const tmp=new Float32Array(GW*GH);
    for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const b=y*GW+x;tmp[b]=(buf[b]*2+buf[y*GW+(x?x-1:0)]+buf[y*GW+(x<GW-1?x+1:x)])/4}
    for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const b=y*GW+x;buf[b]=(tmp[b]*2+tmp[(y?y-1:0)*GW+x]+tmp[(y<GH-1?y+1:y)*GW+x])/4}
    const x0=r()*W;
    field((x,y)=>{
      const gx=x*.5-.5,gy=y*.5-.5,i=max(0,min(GW-2,floor(gx))),k=max(0,min(GH-2,floor(gy))),fx=sat(gx-i),fy=sat(gy-k),b=k*GW+i;
      const c=mix(mix(buf[b],buf[b+1],fx),mix(buf[b+GW],buf[b+GW+1],fx),fy);
      const q=1-exp(-1.15*bri*c*.2);
      const surf=.18+.2*(1-y/H)+.08*exp(-(((x-x0)/700)**2));
      return surf*.45+.14*q+pow(q,4.5)*1.25;
    });
    rect(radial(W/2,H/2,1250,alpha(p[0],0),alpha(p[0],.55)));
  }
