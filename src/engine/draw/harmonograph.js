  function harmonograph(){
    const dark=rgb(p[0]).reduce((a,b)=>a+b)<430,nf=v.figures,damp=v.damping/100,det=v.detune/100,wt=v.weight/100;
    C.fillStyle=radial(W*.5,H*.5,W*.8,blend(p[0],p[1],.5),p[0]);C.fillRect(0,0,W,H);
    const hr=random(5),rr=(a,b)=>a+(b-a)*hr();
    const sets=[[2,3],[3,4],[1,2],[4,5],[5,6],[3,5],[2,5],[3,7],[4,7],[5,7],[5,8],[1,3],[7,9],[3,8]];
    const figs=[[.5,.5,.5],[.2,.3,.27],[.8,.7,.27],[.81,.28,.22],[.19,.73,.22]];
    C.globalCompositeOperation=dark?'lighter':'source-over';
    // every figure's pendulums first (the same draws, in the same order), so the curves' total length is known
    const F=[];let n0=0,u0=0;
    for(let f=0;f<nf;f++){
      const big=f===0,cx=W*figs[f][0],cy=H*figs[f][1],size=H*figs[f][2]*(big?1.5:1.35)*(nf===1?1.25:1);
      const st=sets[floor(hr()*sets.length)],sg=hr()<.5?-1:1;
      const e1=rr(.004,.012)*det*sg,e2=rr(.004,.012)*det*-sg;
      const fq=[st[0],st[0]*(1+e1),st[1],st[1]*(1+e2)];
      const ph=[rr(0,T),rr(0,T),rr(0,T),rr(0,T)],d0=rr(.0045,.0075)*damp*(big?.8:1);
      const dm=[d0,d0,d0*rr(1,1.1),d0*rr(1,1.1)];
      const t1=min(2400,Math.log(10)/d0),B=rr(.1,.26);
      F.push({big,cx,cy,size,fq,ph,d0,dm,t1,B,A:.5-B});
      n0+=t1/.02;u0+=2/d0*(1-exp(-d0*t1/2));
    }
    // Bounding the work. The curve takes a point every .02: at most about 135k points in all at Damping 100% or more,
    // whatever the other controls. Past a budget (135k, or 80k for the kit's page background) the points are spread to
    // keep to it, the step growing as the swing dies down (dt = c*e^(d0*t/2)), so the curve strays from its path by the
    // same tiny amount early and late. Then a line wider than a device pixel, which costs several times a thinner one,
    // is drawn as hairlines side by side (offset along the curve's normal) adding up to its width and ink, up to 4 of
    // them (a wider line costs less stroked as it is); the page background draws it as one hairline with that ink, and
    // ink past full strength (light palettes stroke at up to 1.5) widens that hairline, up to the line's width.
    const budget=state.page?80000:135000,vary=n0>budget,c=u0/budget,hair=.98/s;
    for(const {big,cx,cy,size:s0,fq,ph,d0,dm,t1,B,A} of F){
      // the curve once for both passes; a figure whose widest swing would run off the frame is shrunk to fit
      const len=vary?floor(2/d0*(1-exp(-d0*t1/2))/c*1.001)+8:floor(t1/.02)+3;
      const xs=new Float64Array(len),ys=new Float64Array(len),ts=new Float64Array(len);let np=0,ex=0,ey=0;
      for(let t=0;t<t1&&np<len;t+=vary?c*exp(d0*t/2):.02,np++){
        const x=(A+B)*sin(fq[0]*t+ph[0])*exp(-dm[0]*t)+B*sin(fq[1]*t+ph[1])*exp(-dm[1]*t);
        const y=(A+B)*sin(fq[2]*t+ph[2])*exp(-dm[2]*t)+B*sin(fq[3]*t+ph[3])*exp(-dm[3]*t);
        xs[np]=x;ys[np]=y;ts[np]=t;ex=max(ex,abs(x));ey=max(ey,abs(y));
      }
      const size=min(s0,min(cx,W-cx)*.97/ex,min(cy,H-cy)*.97/ey);
      // pieces of 24 time units, each stroked in its own colour and strength (an unfinished last piece is left off)
      const pc=[];
      if(vary)for(let i=1,i0=0;i<np;i++){if(ts[i]-ts[i0]>=24){pc.push(i0,i);i0=i}}
      else for(let i0=0;i0+1200<np;i0+=1201)pc.push(i0,i0+1200);
      let nx=null,ny=null,sharp=null;
      for(let pass=0;pass<(v.glow?2:1);pass++){
        // k hairlines of width lw, each with ink times the strength; k=1 with lw=w is the line as it is
        const ofs=pass?1.1:0,w=(pass?1.5:.9)*wt,m=Math.ceil(w/hair-.25);
        const k=state.page||!vary||m<2||m>4?1:m,lw=w>hair&&(state.page||vary&&m<=4)?hair:w,ink=w/lw/k;
        if(k>1&&!nx){
          // unit normals (in the figure's own units, which are only scaled)
          nx=new Float32Array(np);ny=new Float32Array(np);
          for(let i=0;i<np;i++){
            const dx=xs[min(np-1,i+1)]-xs[max(0,i-1)],dy=ys[min(np-1,i+1)]-ys[max(0,i-1)],d=hypot(dx,dy);
            if(d>0){nx[i]=-dy/d;ny[i]=dx/d}else if(i){nx[i]=nx[i-1];ny[i]=ny[i-1]}
          }
          // Where the curve turns sharply the hairlines would cross and add up to a bright tick. So a corner (a run of
          // points that turn by more than 30 degrees, one of them by more than 60, and on along the curve for 4 units
          // either side, where it runs straighter) is stroked once at the line's width, and the hairlines stop and start
          // again across that stroke's ends.
          const cs=new Float32Array(np).fill(1);sharp=new Uint8Array(np+1);
          for(let i=1;i+1<np;i++){
            const ax=xs[i]-xs[i-1],ay=ys[i]-ys[i-1],bx=xs[i+1]-xs[i],by=ys[i+1]-ys[i],l=hypot(ax,ay)*hypot(bx,by);
            if(l>0)cs[i]=(ax*bx+ay*by)/l;
          }
          for(let i=1,j;i+1<np;i=j+1){
            let sh=0;
            for(j=i;j+1<np&&cs[j]<.866;j++)sh|=cs[j]<.5;
            if(sh){
              let p0=i,p1=j-1;
              for(let L=0;p0>1&&L<4;p0--)L+=hypot(xs[p0]-xs[p0-1],ys[p0]-ys[p0-1])*size;
              for(let L=0;p1<np-2&&L<4;p1++)L+=hypot(xs[p1+1]-xs[p1],ys[p1+1]-ys[p1])*size;
              sharp.fill(1,p0,p1+1);
            }
          }
          for(let i=1;i+1<np;i++){
            const th0=sharp[i-1]||sharp[i],th1=sharp[i]||sharp[i+1];
            if(th0!==th1){
              const j=th1?i+1:i-1,g=th1?1:-1,dx=(xs[j]-xs[i])*g,dy=(ys[j]-ys[i])*g,d=hypot(dx,dy);
              if(d>0){nx[i]=-dy/d;ny[i]=dx/d}
            }
          }
        }
        for(let q=0;q<pc.length;q+=2){
          const i0=pc[q],i1=pc[q+1],env=exp(-d0*ts[i1]),col=shade(.5+.5*env),a=(pass?.08:(big?.5:.42))*(.2+.8*env*env)*(dark?1:3);
          const ai=a*ink,lq=ai>1?min(w,lw*ai):lw;
          for(let j=0;j<k;j++){
            const o=k>1?(w-lw)*(j/(k-1)-.5):0;
            C.beginPath();
            if(k>1)for(let i=i0;i<=i1;i++){
              const X=cx+xs[i]*size+ofs+o*nx[i],Y=cy+ys[i]*size+ofs+o*ny[i];
              i>i0&&!sharp[i-1]&&!sharp[i]?C.lineTo(X,Y):C.moveTo(X,Y);
            }
            else for(let i=i0;i<=i1;i++){
              const X=cx+xs[i]*size+ofs,Y=cy+ys[i]*size+ofs;
              i>i0?C.lineTo(X,Y):C.moveTo(X,Y);
            }
            line(col,lq,min(1,ai));
          }
          if(k>1){
            C.beginPath();let any=0;
            for(let i=i0+1;i<=i1;i++)if(sharp[i-1]||sharp[i]){
              if(!any||!(sharp[i-2]||sharp[i-1]))C.moveTo(cx+xs[i-1]*size+ofs,cy+ys[i-1]*size+ofs);
              C.lineTo(cx+xs[i]*size+ofs,cy+ys[i]*size+ofs);any=1;
            }
            if(any)line(col,w,a);
          }
        }
      }
    }
    C.globalCompositeOperation='source-over';
  }
