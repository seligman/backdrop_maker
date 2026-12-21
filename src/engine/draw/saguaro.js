  function saguaro(){
    const lum=c=>{const q=rgb(c);return .3*q[0]+.59*q[1]+.11*q[2]},dk=lum(p[0])<=lum(p[4])?p[0]:p[4],hy=H*.66,rl=random(1),rp=(a,b,r)=>mix(a,b,r());
    const sx=rp(.3,.7,rl)*W,dusk=v.sun/100,count=v.cacti/10,haze=v.haze/100;
    C.fillStyle=vertical(0,hy+60,p[0],[.3,blend(p[0],p[1],.8)],[.58,p[1]],[.8,blend(p[2],p[3],.35)],[.93,p[3]],blend(p[3],p[4],.35));C.fillRect(0,0,W,H);
    // sun: low glow at the horizon, or rising above it
    const sy=hy+60-dusk*dusk*330;
    halo(sx,sy,900,p[3],.15+.75*haze);halo(sx,sy,380,p[4],.15+.5*haze);
    if(dusk>.45)circle(sx,sy,24+14*dusk,alpha(p[4],.9));
    if(v.stars>0){
      const sr=random(5),n=floor(200*v.stars/100);
      for(let i=0;i<n;i++){const x=sr()*W,y=sr()*H*.5,k=sr();star(x,y,.5+k*1.1,k>.8?p[3]:p[4],false,min(1,(1-y/(H*.5))*1.2*(.4+k))*(1-dusk*.9))}
    }
    if(v.moon){
      const mx=(sx<W/2?W*.78:W*.32),my=H*.17;halo(mx,my,170,p[4],.18);circle(mx,my,34,alpha(p[4],.85));circle(mx+10,my-4,30,alpha(blend(p[1],p[2],.4),.5));
    }
    const ridge=(base,amp,sd,sc)=>{
      const a=random(sd),ph=[a()*9,a()*9,a()*9];
      return x=>base-amp*(.5+.5*(sin(x/sc+ph[0])*.55+sin(x/(sc*.43)+ph[1])*.3+sin(x/(sc*.17)+ph[2])*.15));
    };
    const cols=[blend(p[2],p[3],.2),blend(p[1],p[2],.35),blend(dk,p[1],.45),dk];
    const hz=(y0,y1,c,a)=>{a*=haze*3.4;y0-=haze*90;C.fillStyle=vertical(y0,y1,alpha(c,0),[.6,alpha(c,a)],alpha(c,0));C.fillRect(0,y0,W,y1-y0)};
    const lit=sx<W/2?-1:1;
    // a cactus's arms, from its own stream: where it stands moves them only up and down with its base; f=-1 mirrors them
    function limbs(base,h,w,sd,f=1){
      const r=random(sd),arms=[];
      const n=h>240?floor(r()*3)+1:(r()<.8?1+floor(r()*2):0);
      for(let i=0;i<n;i++)arms.push({y:base-h*(.3+.3*r()),s:i%2?f:-f,d:h*(.2+.1*r()),len:h*(.22+.2*r())});
      // a third arm shares the first one's side: unless the higher one clears the lower one's tip, it nests inside its reach
      if(n==3){
        const [lo,hi]=arms[0].y>arms[2].y?[arms[0],arms[2]]:[arms[2],arms[0]];
        if(hi.y>lo.y-lo.len-w){hi.y=min(hi.y,lo.y-h*.12);lo.d=max(lo.d,h*.26);hi.d=lo.d*.52;hi.len=min(hi.len,hi.y-base+h-w*.5)}
      }
      if(n==1&&r()<.5)arms.push({y:base-h*(.42+.2*r()),s:-arms[0].s,d:h*.2,len:h*.2});
      return arms;
    }
    // a cactus's silhouette as boxes [x, half width, top, bottom]: its trunk, and for each arm its upright and the U
    // between that and the trunk, from the arm's top down to its elbow
    const parts=(x,base,h,w,arms)=>[[x,w/2,base-h,base],...arms.flatMap(a=>[[x+a.s*a.d,w*.34,a.y-a.len-w*.34,a.y],[x+a.s*a.d/2,a.d/2,a.y-a.len,a.y]])];
    function cactus(x,base,h,w,col,layer,sd,f){
      const arms=limbs(base,h,w,sd,f);
      const shape=(dx,dy,c,ex)=>{
        C.strokeStyle=c;C.lineCap='round';C.lineJoin='round';
        C.beginPath();C.moveTo(x+dx,base+dy-w*.35);C.lineTo(x+dx,base-h+w/2+dy);C.lineWidth=w+ex;C.stroke();
        for(const a of arms){
          C.beginPath();C.moveTo(x+dx,a.y+dy);C.lineTo(x+dx+a.s*a.d*.6,a.y+dy);
          C.quadraticCurveTo(x+dx+a.s*a.d,a.y+dy,x+dx+a.s*a.d,a.y+dy-a.len*.25);C.lineTo(x+dx+a.s*a.d,a.y+dy-a.len);
          C.lineWidth=w*.68+ex;C.stroke();
        }
      };
      shape(-lit*(1.5+layer),-.5,alpha(p[3],.55),0.5);
      shape(0,0,col,0);
      const rc=blend(col,p[2],.28);
      for(const o of [-.22,.0,.22]){
        C.beginPath();C.moveTo(x+o*w,base-h+w*.5);C.lineTo(x+o*w,base);C.lineWidth=max(.8,w*.025);C.strokeStyle=alpha(rc,.5);C.stroke();
      }
      for(const a of arms){const ax=x+a.s*a.d;C.beginPath();C.moveTo(ax,a.y-a.len*.95);C.lineTo(ax,a.y-a.len*.28);C.lineWidth=max(.8,w*.02);C.strokeStyle=alpha(rc,.4);C.stroke();}
    }
    const pad=(x,y,s,col)=>{const r=random(floor(x)+3);for(let i=0;i<5;i++){const a=-1.2+r()*2.4;oval(x+sin(a)*s*(1+i*.4),y-cos(a)*s*(.8+i*.7),s*.55,s*.8,a*.5,col)}};
    const agave=(x,y,s,col)=>{for(let i=0;i<11;i++){const a=-P/2+(i-5)*.26;const L=s*(.8+.25*cos(i*1.9));poly([[x-s*.07,y],[x+cos(a)*L,y+sin(a)*L*.9],[x+s*.07,y]],col)}};
    const fr=random(70),fg=[rp(130,360,fr),v.cacti>=12?rp(1550,1780,fr):-9e3];
    // A farther cactus must not stand right behind a nearer one: where one of its uprights (trunk or arm) is hidden by
    // or touches a nearer upright, it seems to grow from the nearer cactus, or doubles its trunk or an arm, and where it
    // stands in a nearer arm's U, or hooks an arm around a nearer upright, the two look threaded together. So a placed
    // cactus's whole silhouette, the U of each arm included (parts), counts as taken. The rows are planned nearest
    // first, and when a part of a farther cactus comes within 12 of a part of a nearer one, or of one in its own row
    // placed before it, whose height it shares (give or take 40, as far as a move can shift its base on the ridge), its
    // cactus takes the shortest move sideways (under 160), as it is or with its arms mirrored, that leaves every such
    // pair 20 apart, else 10, keeping its distance from its own row and the foreground cacti. Where nothing fits it is
    // left out. pairs holds [centre, reach, needs the margin], only for those a move can reach.
    const clear=(x,base,h,w,sd,front,keep)=>{
      const ok=(pairs,dx,m)=>pairs.every(([c,r,k])=>abs(c-dx)>=r+k*m);
      const sides=[1,-1].map(f=>{
        const pairs=[];
        for(const [o,r] of keep)if(abs(o-x)<r+160)pairs.push([o-x,r,0]);
        for(const [o,hw,t,b] of parts(0,base,h,w,limbs(base,h,w,sd,f)))for(const [X,HW,T,B] of front)
          if(t<B+40&&T<b+40&&abs(X-x-o)<hw+HW+180)pairs.push([X-x-o,hw+HW,1]);
        return [f,pairs];
      });
      if(ok(sides[0][1],0,12))return [x,1];
      for(const m of [20,10]){
        let best=null;
        for(const [f,pairs] of sides)for(const dx of [0,...pairs.flatMap(([c,r,k])=>[c-r-k*m-.01,c+r+k*m+.01])].sort((a,b)=>abs(a)-abs(b)||a-b)){
          if(abs(dx)>=(best?best[2]:160))break;
          if(ok(pairs,dx,m)){best=[x+dx,f,abs(dx)];break}
        }
        if(best)return best;
      }
      return null;
    };
    // where a row's cacti stand, each as [x, base, height, width, stream, mirror], and all their parts. Which of
    // them are crowded out by their row or the foreground is decided before any move (x0s); xs is where they stand.
    const row=(g,layer,n,hmin,hmax,wk,front=[])=>{
      const r=random(60+layer),cs=[],ups=[],x0s=[],xs=[];
      n=max(1,round(n*count));
      for(let i=0;i<n;i++){
        let x=(i+.15+.7*r()+(layer==2?.5:0)*(1-.3*r()))/(n+(layer==2?.5:0))*W*.98+W*.01,f=1;
        const h=rp(hmin,hmax,r),w=h*wk,j=layer*2*r(),sd=100*layer+i;
        if(layer>0&&fg.some(o=>abs(o-x)<330))continue;if(x0s.some(o=>abs(o-x)<h*.5))continue;x0s.push(x);
        if(front.length){const q=clear(x,g(x)+2+j,h,w,sd,[...front,...ups],[...(layer>0?fg:[]).map(o=>[o,330]),...xs.map(o=>[o,h*.5])]);if(!q)continue;[x,f]=q}
        const y=g(x)+2+j;xs.push(x);cs.push([x,y,h,w,sd,f]);ups.push(...parts(x,y,h,w,limbs(y,h,w,sd,f)));
      }
      return [cs,ups];
    };
    const g1=ridge(hy+10,90,11,260),g2=ridge(hy+95,60,12,190),g3=ridge(hy+185,45,13,150);
    const [c2,u2]=row(g3,2,3,300,420,.08),[c1,u1]=row(g2,1,5,170,260,.075,u2),[c0]=row(g1,0,11,70,120,.075,[...u1,...u2]);
    const stand=(cs,layer,col)=>{for(const [x,y,h,w,sd,f] of cs)cactus(x,y,h,w,col,layer,sd,f)};
    terrain(g1,cols[0],4);hz(hy-60,hy+30,p[3],.18);
    stand(c0,0,blend(cols[0],p[1],.5));
    hz(hy-10,hy+40,p[3],.12);
    terrain(g2,cols[1],4);hz(hy+20,hy+110,blend(p[2],p[3],.5),.15);
    stand(c1,1,blend(cols[1],dk,.55));
    terrain(g3,cols[2],4);hz(hy+110,hy+200,blend(p[1],p[2],.5),.15);
    stand(c2,2,blend(cols[2],dk,.7));
    const g4=ridge(H-80,60,14,230);terrain(g4,cols[3],4);
    for(let i=0;i<7;i++){const x=(i+.5)*W/7,y=g4(x);pad(x+80,y+10,rp(20,34,fr),cols[3]);}
    if(v.cacti>=5)cactus(fg[0],H+10,rp(760,860,fr),84,dk,3,901);
    if(v.cacti>=12)cactus(fg[1],H+10,rp(560,680,fr),66,dk,3,902);
    C.fillStyle=cols[3];
    agave(rp(700,900,fr),g4(800)+14,70,dk);agave(rp(1200,1400,fr),g4(1300)+14,55,dk);
    const rr=random(77);for(let i=0;i<9;i++){const x=rr()*W;oval(x,g4(x)+rr()*40+14,rp(20,50,rr),rp(10,20,rr),0,dk)}
  }
