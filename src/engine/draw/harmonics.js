  function harmonics(){
    const Pl=(l,m,x)=>{
      let pmm=1;if(m>0){const so=sqrt((1-x)*(1+x));let f=1;for(let i=1;i<=m;i++){pmm*=-f*so;f+=2}}
      if(l===m)return pmm;let pm1=x*(2*m+1)*pmm;if(l===m+1)return pm1;let pll=0;
      for(let ll=m+2;ll<=l;ll++){pll=((2*ll-1)*x*pm1-(ll+m-1)*pmm)/(ll-m);pmm=pm1;pm1=pll}return pll;
    };
    const ord=round(v.order),nT=round(v.terms),ws=[1,.6,.4],offs=[0,-1,1],rt=random(4),terms=[];
    // all three terms take their draws, so Terms mixed leaves the spin and position drawn after them alone
    for(let i=0;i<3;i++){
      const l=max(2,ord+offs[i]),m=max(1,min(l,floor(l*(.35+.65*rt())))),ph=rt()*T;
      if(i<nT)terms.push({l,m,w:ws[i],ph});
    }
    const val=(X,Y,Z)=>{Z=max(-1,min(1,Z));const phi=Math.atan2(Y,X);let q=0;for(const t of terms)q+=t.w*Pl(t.l,t.m,Z)*cos(t.m*phi+t.ph);return q};
    let mx=1e-6;const rs=random(5);for(let i=0;i<2500;i++){const z=rs()*2-1,a=rs()*T,q=sqrt(1-z*z);mx=max(mx,abs(val(q*cos(a),q*sin(a),z)))}
    const sp=rt()*T,tl=v.tilt*rad,cs=cos(sp),sn=sin(sp),ct=cos(tl),st=sin(tl);
    const rot=(x,y,z)=>{const x1=x*cs-y*sn,y1=x*sn+y*cs;return [x1,y1*ct-z*st,y1*st+z*ct]};
    const cx=W*.5+(rt()-.5)*180,cy=H*.5+(rt()-.5)*60,Rs=390;
    const c0=rgb(p[0]),c1=rgb(p[1]),c3=rgb(p[3]),bandK=v.bands*1.4,glow=v.glow*.0053;
    const L=[-.5,-.6,.62],ll=hypot(...L);L[0]/=ll;L[1]/=ll;L[2]/=ll;
    field((x,y)=>{
      const dx=(x-cx)/Rs,dy=(y-cy)/Rs,d2=dx*dx+dy*dy,dd=sqrt(d2);
      const gy=y/H;let bg=[mix(c0[0],c1[0],gy),mix(c0[1],c1[1],gy),mix(c0[2],c1[2],gy)];
      const hl=exp(-(dd-1)*4.5)*glow*(dd>1?1:0);
      bg=bg.map((c,i)=>mix(c,c3[i],hl));
      if(dd>1.01)return bg;
      const dz=sqrt(max(0,1-d2)),[X,Y,Z]=rot(dx,-dy,dz);
      const q=val(X,Y,Z)/mx;
      const base=rgbRamp[round(512*sat(.5-.5*cos(q*bandK*3+.4)*.9-.05*q))];
      const nodal=smooth(sat(abs(q)/.018));
      const dif=max(0,dx*L[0]+(-dy)*L[1]+dz*L[2]),rim=pow(1-dz,3);
      const li=.3+.8*dif;
      const e=sat((1-dd)*Rs*s/1.2);
      return [0,1,2].map(i=>mix(bg[i],min(255,base[i]*li*(.55+.45*nodal)+c3[i]*rim*.45),e));
    });
  }
