  function newton(){
    const n=floor(v.degree),rot0=R()*T,jit=pick(.05,.2);
    const roots=[];
    for(let k=0;k<n;k++){const a=rot0+k*T/n+(R()-.5)*jit*2,r=1+(R()-.5)*jit;roots.push([r*cos(a),r*sin(a)])}
    const ang=R()*T,cx=pick(-.25,.25),cy=pick(-.2,.2);
    const width=5.6*100/v.zoom,ca=cos(ang),sa=sin(ang),k=width/W;
    const swirl=v.twist/100*.5;
    const dark=rgb(p[0]),lite=rgb(p[4]);
    const cols=[];for(let i=0;i<n;i++){const f=(i*.382+.12)%1;cols.push(rgb(shade(.28+.68*f)))}
    const seamK=v.seam/100,ringK=v.rings/100;
    const lnTol=Math.log(1e-4);
    field((x,y)=>{
      let u=(x-W/2)*k,w=(y-H/2)*k;
      if(swirl){const a=swirl*hypot(u,w),c=cos(a),s2=sin(a),t=u*c-w*s2;w=u*s2+w*c;u=t}
      let zr=cx+u*ca-w*sa,zi=cy+u*sa+w*ca,it=0,hit=-1,e=1;
      for(;it<48;it++){
        let sr=0,si=0,best=1e9,bi=0;
        for(let j=0;j<n;j++){
          const dr=zr-roots[j][0],di=zi-roots[j][1],q=dr*dr+di*di;
          if(q<best){best=q;bi=j}
          const iq=1/(q+1e-30);sr+=dr*iq;si-=di*iq;
        }
        if(best<1e-8){hit=bi;e=sqrt(best);break}
        const m=sr*sr+si*si+1e-30,nr=sr/m,ni=-si/m;
        zr-=nr;zi-=ni;
      }
      if(hit<0)return dark;
      const sm=it+1-Math.log(Math.log(e+1e-30)/lnTol)/Math.log(2);
      const c=cols[hit];
      const ring=.5+.5*Math.cos(sm*2.6);
      let t=sat(1.05-sm/16)*.7+.3*(1-ringK)+ringK*.3*ring;
      t=sat(t);
      const seam=smooth(sat((sm-7)/11))*seamK;
      const out=[0,0,0];
      for(let i=0;i<3;i++){
        let b=mix(dark[i],c[i],.4+.6*t);
        b=mix(b,lite[i],sat((t-.7)*2.2)*.3);
        out[i]=mix(b,dark[i],seam*.92);
      }
      return out;
    });
  }
