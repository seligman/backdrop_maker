  function pendulum(){
    // Level sets of a Hamiltonian drawn from their exact formulas: a pendulum, or a twin-well oscillator.
    const twin=v.system===1,N=v.lines,ripple=v.ripple/100,glow=v.glow/100;
    rect(radial(W/2,H/2,1250,blend(p[0],p[1],.3),p[0]));
    const ph=R()*T,ph2=R()*T,amp=ripple*52;
    // Seeded composition: view width, view centre and height change which wells and crossings the frame catches.
    const xr=twin?1.7+R()*.7:(1.5+R()*3)*P,pr=twin?.9+R()*.8:1.8+R()*1.6;
    const x0=twin?(R()-.5)*.5:(R()*2-1)*P,tilt=(R()-.5)*.4;
    const X=x=>W/2+(x-x0)/xr*W/2,Y=(q,x=0)=>H/2-(q/pr+tilt*(x-x0)/xr*2)*H/2*.98;
    const lum=(rgb(p[0])[0]*.3+rgb(p[0])[1]*.59+rgb(p[0])[2]*.11)/255,light=lum>.5;
    const warp=(x,y)=>[x+amp*noise(x*.004+ph,y*.004)+amp*.5*noise(y*.012,x*.01+ph2),y+amp*noise(x*.004+5,y*.004+ph)];
    const loop=(fx,a,b,closed)=>{
      // fx(u) gives [x, speed] for u in 0..1 between turning points a and b; ends are dense, so the turns stay round.
      const up=[],dn=[],n=closed?70:240;
      for(let k=0;k<=n;k++){const u=k/n,[x,q]=fx(u);up.push([x,q]);dn.push([x,-q])}
      return {up,dn}
    };
    const curves=[],Emin=twin?-.25:-1,Emax=twin?3.8:6.6,Esep=twin?0:1;
    for(let i=0;i<N;i++){
      const E=Emin+.012+pow((i+.5)/N,twin?1.35:1.1)*(Emax-Emin-.012);
      if(abs(E-Esep)<.02)continue;
      const col=(E-Emin)/(Emax-Emin);
      if(!twin){
        if(E<1){
          const tm=Math.acos(-E);
          for(let c=-4;c<=4;c++){
            const {up,dn}=loop(u=>{const t=-tm*cos(u*P);return [t+c*T,sqrt(max(0,2*(E+cos(t))))]},0,0,true);
            curves.push({col,pts:up.concat(dn.reverse()),closed:true});
          }
        }else{
          const mk=sg=>{const a=[];for(let k=0;k<=320;k++){const t=-5.5*P+11*P*k/320;a.push([t,sg*sqrt(2*(E+cos(t)))])}return a};
          curves.push({col,pts:mk(1),closed:false},{col,pts:mk(-1),closed:false});
        }
      }else if(E<0){
        const r=sqrt(1+4*E),x1=sqrt(1-r),x2=sqrt(1+r);
        for(const sg of [-1,1]){
          const {up,dn}=loop(u=>{const x=(x1+x2)/2-(x2-x1)/2*cos(u*P);return [sg*x,sqrt(max(0,2*(E+x*x/2-x*x*x*x/4)))]},0,0,true);
          curves.push({col,pts:up.concat(dn.reverse()),closed:true});
        }
      }else{
        const x2=sqrt(1+sqrt(1+4*E));
        const {up,dn}=loop(u=>{const x=-x2*cos(u*P);return [x,sqrt(max(0,2*(E+x*x/2-x*x*x*x/4)))]},0,0,true);
        curves.push({col,pts:up.concat(dn.reverse()),closed:true});
      }
    }
    const toPath=(pts,closed)=>{C.beginPath();pts.forEach(([x,q],i)=>{const w=warp(X(x),Y(q,x));i?C.lineTo(w[0],w[1]):C.moveTo(w[0],w[1])});if(closed)C.closePath()};
    const tint=c=>light?shade(.5+.5*sat(c)):shade(.2+.8*sat(c));
    C.globalCompositeOperation=light?'source-over':'lighter';
    if(glow>0){
      for(const c of curves){toPath(c.pts,c.closed);line(tint(c.col),16,.09*glow)}
      for(const c of curves){toPath(c.pts,c.closed);line(tint(c.col),4.5,.32*glow)}
    }
    C.globalCompositeOperation='source-over';
    for(const c of curves){toPath(c.pts,c.closed);line(tint(c.col),light?2.2:1.5,light?.95:.85)}
    if(v.sep){
      const sp=[];
      if(!twin){for(let sg=-1;sg<=1;sg+=2){const pts=[];for(let k=0;k<=440;k++){const t=-5.5*P+11*P*k/440,m=((t+P)%T+T)%T-P;pts.push([t,sg*2*cos(m/2)])}sp.push(pts)}}
      else{for(let sg=-1;sg<=1;sg+=2){const a=[];for(let k=0;k<=160;k++){const x=-Math.SQRT2+2*Math.SQRT2*k/160;a.push([x,sg*abs(x)*sqrt(max(0,1-x*x/2))])}sp.push(a)}}
      for(const pts of sp){
        C.globalCompositeOperation=light?'source-over':'lighter';
        if(glow>0){toPath(pts,false);line(p[3],10,.12*glow);toPath(pts,false);line(light?p[3]:p[4],3.6,.3*glow)}
        C.globalCompositeOperation='source-over';
        toPath(pts,false);line(light?p[4]:p[4],1.9,.95);
      }
    }
  }
