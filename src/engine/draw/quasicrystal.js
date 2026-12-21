  function quasicrystal(){
    const N=[5,7,9,11][v.fold],L=v.wave,K=v.bands*.55+.2,drift=v.drift*.0125;
    const cx=W/2+pick(-90,90),cy=H/2+pick(-60,60),rot=pick(0,P);
    const kx=[],ky=[],ph=[];
    for(let k=0;k<N;k++){const a=P*k/N+rot;kx.push(cos(a)*T/L);ky.push(sin(a)*T/L);ph.push((R()-.5)*T*drift)}
    const glow=v.glow*.01;
    field((x,y)=>{
      const X=x-cx,Y=y-cy;let sum=0;
      for(let k=0;k<N;k++)sum+=cos(kx[k]*X+ky[k]*Y+ph[k]);
      const u=sum/N,t=.5+.5*cos(u*K*P);
      const d=hypot((x-W/2)/1250,(y-H/2)/800),g=pow(max(u,0),3);
      // colour walks the palette with the band, the glow and the distance from the middle
      const drift2=.16*noise(x*.0022+3,y*.0022+7)+.08*(1-d);
      const base=.05+.3*t*t+.12*sat(.5+u*.9)*(1-d)+drift2*(.4+glow)+.7*g*glow*glow*(1.2-.5*d);
      return base*(1-.6*d*d)+.02;
    });
  }
