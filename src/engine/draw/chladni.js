  function chladni(){
    const D=floor(v.detail),modes=floor(v.modes),round_=v.plate>=1;
    const w=canvas.width,h=canvas.height,hs=w/W;
    const lw=v.line,grainK=v.sand/100;
    const c0=rgb(p[0]),c1=rgb(p[1]),c2=rgb(p[2]),c4=rgb(p[4]);
    const hash=(x,y)=>{let q=Math.imul(x*374761393+y*668265263,1274126177);q^=q>>>13;q=Math.imul(q,1103515245);return ((q^(q>>>16))>>>0)/4294967296};
    const M=[];
    for(let i=0;i<modes;i++){
      let a=1+floor(R()*D),b=1+floor(R()*D);if(a===b)b=a%D+1;
      const m=floor(R()*(2+D*.5)),q=1+floor(R()*(1+D*.3));
      M.push({n:a,m:b,amp:(i?pick(.5,1):1)*sign(),bm:m,bq:q,ph:R()*T});
    }
    const ph=pick(0,.6);
    // sand grain in design units: the same specks at every size
    const sand=(x,y)=>{
      const gx=floor(x/2.2),gy=floor(y/2.2);
      return .25+.75*hash(gx,gy);
    };
    const finish=(f,d,x,y,inside)=>{
      const g=exp(-((d/lw)**2)),g2=exp(-((d/(lw*6))**2))*.8,g3=exp(-((d/(lw*20))**2))*.28;
      const sv=sand(x,y),sg=1-grainK*.85*(1-sv)*(1-sv);
      const near=exp(-((d/(lw*3.2))**2)),speck=hash(floor(x/2.2)+991,floor(y/2.2)+313)>1-.5*near*grainK?.75*grainK:0;
      const sharp=sat(g*sg*1.05+speck),glow=sat(g2+g3);
      const tone=.12+.14*sat(abs(f)*2.2);
      const out=[0,0,0];
      for(let k=0;k<3;k++){
        let c=mix(c0[k],c1[k],tone);
        c=mix(c,c2[k],glow*.85);
        out[k]=mix(c,c4[k],sharp);
      }
      return out;
    };
    if(!round_){
      const side=H*1.02,K=D;
      const cu=[],su=[],cv=[],sv=[];
      for(let n=1;n<=K;n++){
        const a=new Float32Array(w+2),b=new Float32Array(w+2),c=new Float32Array(h+2),d=new Float32Array(h+2);
        for(let i=0;i<w+2;i++){const t=n*P*(((i+.5)/hs-W/2)/side+.5)+ph;a[i]=cos(t);b[i]=sin(t)}
        for(let j=0;j<h+2;j++){const t=n*P*(((j+.5)/hs-H/2)/side+.5);c[j]=cos(t);d[j]=sin(t)}
        cu[n]=a;su[n]=b;cv[n]=c;sv[n]=d;
      }
      const k0=P/side;
      field((x,y)=>{
        const i=floor(x*hs),j=floor(y*hs);
        let f=0,fx=0,fy=0;
        for(const e of M){
          const n=e.n,m=e.m,a=e.amp;
          const cn=cu[n][i],sn=su[n][i],cm=cu[m][i],sm=su[m][i],dn=cv[n][j],tn=sv[n][j],dm=cv[m][j],tm=sv[m][j];
          f+=a*(cn*dm-cm*dn);
          fx+=a*k0*(-n*sn*dm+m*sm*dn);
          fy+=a*k0*(-m*cn*tm+n*cm*tn);
        }
        f/=modes;fx/=modes;fy/=modes;
        const d=abs(f)/(hypot(fx,fy)+1e-5);
        return finish(f,d,x,y);
      });
    }else{
      // Bessel table J_m(x), m 0..9, x 0..45
      const NB=2251,dx=.02,J=[];
      for(let m=0;m<=9;m++){
        const t=new Float32Array(NB);
        for(let i=0;i<NB;i++){let s=0;const x=i*dx;for(let u=0;u<64;u++){const tau=(u+.5)*P/64;s+=cos(m*tau-x*sin(tau))}t[i]=s/64}
        J.push(t);
      }
      const zero=(m,q)=>{let c=0;for(let i=2;i<NB;i++){if(J[m][i-1]*J[m][i]<0){c++;if(c===q)return (i-1+J[m][i-1]/(J[m][i-1]-J[m][i]))*dx}}return 3.83};
      const Rp=H*.46,cx=W/2,cy=H/2;
      for(const e of M){e.m=min(9,e.bm);e.k=zero(e.m,e.bq)/Rp}
      const rim=rgb(blend(p[1],p[4],.25));
      field((x,y)=>{
        const X=x-cx,Y=y-cy,r=hypot(X,Y);
        if(r>Rp+2.5){
          const o=exp(-((r-Rp)/90))*.5;
          return [mix(c0[0],c2[0],o*.5),mix(c0[1],c2[1],o*.5),mix(c0[2],c2[2],o*.5)];
        }
        const th=Math.atan2(Y,X);
        let f=0,fr=0,ft=0;
        for(const e of M){
          const xx=e.k*min(r,Rp),ii=floor(xx/dx),fr2=xx/dx-ii,t=J[e.m];
          const jv=mix(t[ii],t[ii+1],fr2),jd=(t[ii+1]-t[max(0,ii-1)])/(2*dx);
          const cc=cos(e.m*th+e.ph),ss=sin(e.m*th+e.ph);
          f+=e.amp*jv*cc;
          fr+=e.amp*e.k*jd*cc;
          ft+=-e.amp*e.m*jv*ss/max(r,.5);
        }
        f/=modes;fr/=modes;ft/=modes;
        const d=abs(f)/(hypot(fr,ft)+1e-5);
        const o=finish(f,d,x,y);
        if(r>Rp){const q=sat((r-Rp)/2.5);return [mix(o[0],rim[0],.6+.4*q),mix(o[1],rim[1],.6+.4*q),mix(o[2],rim[2],.6+.4*q)]}
        const edge=exp(-(((r-Rp)/1.6)**2))*.55;
        return o.map((c,k)=>mix(c,rim[k],edge));
      });
    }
  }
