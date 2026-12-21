  function flowribbons(){
    const SEP=v.spacing,CELL=SEP,dark=rgb(p[0]).reduce((a,b)=>a+b)<430,sc=v.scale/100,nv=v.vortices,wt=v.weight/100;
    C.fillStyle=radial(W*.5,H*.5,W*.75,p[1],p[0]);C.fillRect(0,0,W,H);
    const fr=random(31),ox=fr()*100,oy=fr()*100,drift=fr()*T;
    const vort=[];
    for(let i=0;i<nv;i++)vort.push([W*(.15+.7*fr()),H*(.15+.7*fr()),260+220*fr(),(fr()<.5?-1:1)*(1.6+fr()*1.2)]);
    const ang=(x,y)=>{
      let a=T*(.5+fbm(x*.0013*sc+ox,y*.0013*sc+oy,3))*1.1+drift*.35;
      for(const[vx,vy,vr,vs]of vort){const dx=x-vx,dy=y-vy;a+=vs*exp(-(dx*dx+dy*dy)/(vr*vr))}
      return a;
    };
    const gw=Math.ceil(W/CELL)+1,gh=Math.ceil(H/CELL)+1;
    const grid=Array.from({length:gw*gh},()=>null);
    const near=(x,y,d)=>{
      const cx=floor(x/CELL),cy=floor(y/CELL),d2=d*d;
      for(let j=max(0,cy-1);j<=min(gh-1,cy+1);j++)for(let i=max(0,cx-1);i<=min(gw-1,cx+1);i++){
        const c=grid[j*gw+i];if(!c)continue;
        for(let k=0;k<c.length;k+=2){const ex=c[k]-x,ey=c[k+1]-y;if(ex*ex+ey*ey<d2)return true}
      }
      return false;
    };
    const maxN=floor(780/SEP*1.6);
    const trace=(x,y,dir)=>{
      const pts=[];
      for(let n=0;n<maxN;n++){
        if(x<-20||x>W+20||y<-20||y>H+20)break;
        if(n>0&&near(x,y,SEP*.55))break;
        pts.push([x,y]);
        const a1=ang(x,y),mx=x+cos(a1)*1.5*dir,my=y+sin(a1)*1.5*dir,a2=ang(mx,my);
        x+=cos(a2)*3*dir;y+=sin(a2)*3*dir;
      }
      return pts;
    };
    const lines=[],tries=floor(W*H/(SEP*SEP)*.9);
    for(let t=0;t<tries;t++){
      const x=R()*W,y=R()*H;
      if(near(x,y,SEP))continue;
      const f=trace(x,y,1),b=trace(x,y,-1);b.reverse();
      const pts=b.concat(f.slice(1));
      if(pts.length<14)continue;
      lines.push(pts);
      for(const q of pts){
        const ci=floor(q[0]/CELL),cj=floor(q[1]/CELL);
        if(ci<0||cj<0||ci>=gw||cj>=gh)continue;
        (grid[cj*gw+ci]||(grid[cj*gw+ci]=[])).push(q[0],q[1]);
      }
    }
    C.globalCompositeOperation=dark?'lighter':'source-over';C.lineCap='butt';
    const k=SEP/8.5;
    for(const L of lines){
      const m=L[L.length>>1],a=ang(m[0],m[1]),d=hypot(m[0]-W/2,m[1]-H/2)/1100;
      const t=sat(.1+.75*(.5+.5*sin(a*1.3+d*4))+.25*(1-d));
      const col=shade(t);
      C.beginPath();C.moveTo(L[0][0],L[0][1]);for(const q of L)C.lineTo(q[0],q[1]);
      line(col,5*k*wt,dark?.05:.1);
      const n=L.length,segs=6;
      for(let s2=0;s2<segs;s2++){
        const i0=floor(s2*(n-1)/segs),i1=floor((s2+1)*(n-1)/segs),tt=(s2+.5)/segs;
        C.beginPath();C.moveTo(L[i0][0],L[i0][1]);for(let i=i0+1;i<=i1;i++)C.lineTo(L[i][0],L[i][1]);
        line(col,(.5+1.7*sin(P*tt))*k*wt,dark?.55:.9);
      }
    }
    C.globalCompositeOperation='source-over';C.lineCap='round';
  }
