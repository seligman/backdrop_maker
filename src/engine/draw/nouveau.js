  function nouveau(){
    const n=v.stems,sway=v.sway/100,style=v.leaves,gold=v.gold,buds=v.buds;
    const g=random(11),rs=random(13),gl=random(17);
    rect(radial(W*.5,H*.5,W*.78,p[1],p[0]));
    for(let i=0;i<520;i++)circle(rs()*W,rs()*H,.5+rs()*1.1,alpha(p[3],.12));
    const rim=gold?p[4]:blend(p[0],p[1],.35),edgeA=gold?.9:1,veinA=gold?.55:.8;
    const lensPath=(L,Wd)=>{
      C.moveTo(0,0);
      C.bezierCurveTo(L*.3,Wd,L*.75,Wd*.7,L,0);
      C.bezierCurveTo(L*.75,-Wd*.7,L*.3,-Wd,0,0);
    };
    const leafPath=(L,Wd)=>{
      if(style===0){lensPath(L,Wd*.55);return}
      if(style===2){
        C.moveTo(0,0);
        C.bezierCurveTo(L*.15,Wd*1.1,L*.8,Wd*1.1,L,0);
        C.bezierCurveTo(L*.8,-Wd*1.1,L*.15,-Wd*1.1,0,0);return;
      }
      const h=[[.1,.4],[.28,.5],[.34,.28],[.55,.55],[.64,.26],[.82,.2]];
      const pp=[[0,0],...h.map(([a,b])=>[L*a,Wd*b*1.55]),[L,0],...h.slice().reverse().map(([a,b])=>[L*a,-Wd*b*1.55])],m=pp.length;
      C.moveTo((pp[m-1][0]+pp[0][0])/2,(pp[m-1][1]+pp[0][1])/2);
      for(let i=0;i<m;i++){const a=pp[i],b=pp[(i+1)%m];C.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}
      C.closePath();
    };
    const leaf=(x,y,ang,L,c1,c2)=>{
      const Wd=L*(style===0?.26:style===1?.42:.3);
      C.save();C.translate(x,y);C.rotate(ang);
      C.beginPath();leafPath(L,Wd);C.fillStyle=linear(0,0,L,0,c1,c2);C.fill();
      C.save();C.clip();C.fillStyle=alpha(p[0],.22);C.fillRect(-2,0,L+4,Wd*2);C.restore();
      C.beginPath();leafPath(L,Wd);line(rim,2.4,edgeA);
      C.beginPath();C.moveTo(0,0);C.lineTo(L*.88,0);line(rim,1,veinA);
      C.restore();
    };
    const bud=(x,y,ang,sz)=>{
      for(let k=-2;k<=2;k++){
        const L=sz*(1-abs(k)*.14);
        C.save();C.translate(x,y);C.rotate(ang+k*.42);
        C.beginPath();lensPath(L,15);C.fillStyle=blend(p[3],p[4],.2+abs(k)*.1);C.fill();line(rim,2,edgeA);
        C.restore();
      }
      circle(x,y,5,p[4]);
    };
    // stems enter from the edge and end where they reach the calm middle
    const cz=(x,y)=>{const a=(x-W/2)/(W*.25),b=(y-H/2)/(H*.29);return a*a+b*b<1};
    const grow=(sx,sy,a0,k0,len)=>{
      const pts=[];let x=sx,y=sy,th=a0,ph=g()*T;
      for(let q=0;q<len;q+=6){
        const k=k0*sin(q*.012+ph)+.004*sin(q*.031+ph*2);th+=k*6*.9;
        if(q>60&&(x<40||x>W-40||y<40||y>H-40)){let dd=Math.atan2(H/2-y,W/2-x)-th;dd=Math.atan2(sin(dd),cos(dd));th+=dd*.07}
        x+=cos(th)*6;y+=sin(th)*6;
        if(q>60&&(x<-260||x>W+260||y<-260||y>H+260))break;
        pts.push([x,y,th,q]);
        if(cz(x,y))break;
      }
      return pts;
    };
    const stems=[],rot=g()*T,lenK=Math.max(1,1+(8-n)*.1);
    for(let i=0;i<n;i++){
      const ra=rot+((i+.5+(g()-.5)*.5)/n)*T,rc=cos(ra),rsn=sin(ra);
      const rt=Math.min((W/2+20)/Math.max(abs(rc),1e-4),(H/2+20)/Math.max(abs(rsn),1e-4)),sx=W/2+rc*rt,sy=H/2+rsn*rt;
      let best=null;
      for(let t=0;t<10;t++){
        const a0=Math.atan2(H/2-sy,W/2-sx)+(g()-.5)*.9,k0=(.005+.011*g())*(.35+1.3*sway),len=pick(900,1500)*lenK;
        const pts=grow(sx,sy,a0,k0,len);
        if(!best||pts.length>best.pts.length)best={pts,len:pts.length*6};
        if(pts.length>170)break;
      }
      if(best.pts.length>8)stems.push(best);
    }
    const placed=[];
    for(const {pts,len} of stems){
      const wd=q=>7+20*(1-q/len);
      let next=70;
      for(const [x,y,th,q] of pts){
        if(q>=next&&q<len-90){
          next=q+pick(90,160);const side=gl()<.5?-1:1;
          const ang=th+side*.95+(gl()-.5)*.3,L=(style===0?1.25:1)*(110+55*gl());
          const c1=blend(p[2],p[3],gl()*.6),lx=x+cos(ang)*L*.5,ly=y+sin(ang)*L*.5;
          if(placed.some(o=>(o[0]-lx)*(o[0]-lx)+(o[1]-ly)*(o[1]-ly)<L*L*(style===1?.7:.45)))continue;
          placed.push([lx,ly]);
          leaf(x,y,ang,L,c1,blend(p[3],p[4],.1));
        }
      }
      const stroke=(col,k,a)=>{
        for(let i=1;i<pts.length;i++){
          C.beginPath();C.moveTo(pts[i-1][0],pts[i-1][1]);C.lineTo(pts[i][0],pts[i][1]);line(col,wd(pts[i][3])*k,a);
        }
      };
      C.lineCap='round';C.lineJoin='round';
      stroke(p[0],1.7,1);stroke(blend(p[2],p[1],.3),1.05,1);stroke(blend(p[3],p[2],.5),.28,.55);
      if(gold){
        C.beginPath();
        for(let i=0;i<pts.length;i++){const [x,y,th]=pts[i],ox=x+sin(th)*4,oy=y-cos(th)*4;i?C.lineTo(ox,oy):C.moveTo(ox,oy)}
        line(p[4],1.8,.75);
      }
      const [bx,by,bth]=pts[pts.length-1];
      C.lineCap='butt';
      if(buds)bud(bx,by,bth,72);
    }
  }
