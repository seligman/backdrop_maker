  function library(){
    const lu=c=>{const [r,g,b]=rgb(c);return .299*r+.587*g+.114*b},fl=lu(p[0])>lu(p[4]),q=fl?[...p].reverse():p,tone=t=>shade(fl?1-t:t);
    const sz=v.size/100,cb=v.cobbled/100,cf=v.colors/100,wm=v.warmth/100,f=sz,st=v.lamps;
    const hex=a=>'#'+a.map(n=>max(0,min(255,round(n))).toString(16).padStart(2,'0')).join('');
    const hue=(col,a,k=1,l=1,mc=0)=>{const [r,g,b]=rgb(col),y=(.299*r+.587*g+.114*b)*l;let i=(.596*r-.274*g-.322*b)*k,j=(.211*r-.523*g+.312*b)*k;const cm=hypot(i,j);if(cm<mc){i=cm>1?i*mc/cm:mc;j=cm>1?j*mc/cm:0}const I=i*cos(a)-j*sin(a),J=i*sin(a)+j*cos(a);
      return hex([y+.956*I+.621*J,y-.272*I-.647*J,y-1.106*I+1.703*J])};
    const PH=205*sz,ST=7+13*sz,UW=22+20*sz,ups=[];
    for(let x=-pick(60,650)*sz;;x+=pick(560,1050)*(.45+.55*sz)){ups.push(x);if(x>W+UW)break}
    const bays=ups.slice(1).map((u,i)=>{
      const r=random(20+i),xl=ups[i]+UW/2,xr=u-UW/2,xm=(xl+xr)/2,ph=PH*mix(.93,1.08,r()),sh=[];
      for(let y=r()*ph-ph;y<H+ph*1.5;y+=ph){const a=(r()-.5)*cb*3.4*rad;sh.push({y:y+(r()-.5)*cb*14,t:Math.tan(a),a})}
      return {xl,xr,sh,at:(s,x)=>s.y+(x-xm)*s.t};
    });
    // lights: candidates on uprights and on shelves, spread out by best-of-k sampling
    const lr=random(7),cand=[[],[]],lights=[],res={},wUp=[.62,.5,.3,.45][st];
    ups.forEach((u,i)=>{const g=random(200+i);for(let k=0;k<8;k++){const y=mix(190,H-170,g()),sd=g()<.5?-1:1;if(u>90&&u<W-90)cand[0].push({x:u,y,sd,i})}});
    bays.forEach((b,i)=>b.sh.forEach((s,k)=>{const g=random(300+i*40+k);for(let j=0;j<3;j++){const x=mix(b.xl+80*f,b.xr-80*f,g());if(k&&s.y>260&&s.y<H-30&&b.xr-b.xl>240*f)cand[1].push({x,y:b.at(s,x),b:i,k})}}));
    for(let i=0;i<v.count;i++){
      let best=null,bs=-1,bu=0;
      for(let j=0;j<40;j++){
        const u=cand[0].length&&(lr()<wUp||!cand[1].length)?0:1,set=cand[u];if(!set.length)break;
        const c=set[floor(lr()*set.length)],ly=c.y-(u?70*f:0);let sc=min(2.4*min(c.x,W-c.x)+120,2.8*min(ly,H-ly));
        for(const l of lights)sc=min(sc,hypot(l.x-c.x,(l.y-ly)*1.6));
        if(sc>bs){bs=sc;best=c;bu=u}
      }
      if(!best)break;
      cand[bu].splice(cand[bu].indexOf(best),1);
      const ty=st<3?st:floor(lr()*3),L={...best,ty,up:bu==0,ch:mix(30,56,lr())*f,cn:mix(12,40,lr())*f};
      if(L.up){
        const X=L.x2=L.x+L.sd*(ty==2?62:ty==1?56:46)*f,bb=bays[L.sd<0?L.i-1:L.i],[a,c]=[[-50*f-L.ch,-2*f],[-4*f,88*f],[-6*f,44*f]][ty],k=bb?bb.sh.findIndex(s=>bb.at(s,X)>L.y):0;
        if(k>0){const top=bb.at(bb.sh[k-1],X)+ST+6*f,bot=bb.at(bb.sh[k],X)-5*f;if(bot-top>c-a)L.y=min(max(L.y,top-a),bot-c)}
        L.ly=ty==0?L.y-L.ch-26*f:ty==1?L.y+60*f:L.y+40*f;
      }
      else{
        const b=bays[L.b],A=b.sh[L.k-1],top=b.at(A,L.x)+ST,cl=L.y-top;
        if(ty==1){L.top=top;L.cn=min(L.cn,cl-100*f);L.ly=top+L.cn+58*f}
        else{(res[L.b+'_'+L.k]=res[L.b+'_'+L.k]||[]).push([L.x-(ty==2?40:24)*f,L.x+(ty==2?40:24)*f]);L.ly=ty==0?L.y-L.ch-72*f:L.y-78*f}
      }
      lights.push(L);
    }
    // books: packed shelf by shelf into batched paths
    const P2=()=>new Path2D(),books=[],layers=[];let sil,dk,dd,hi,gold,ink,labs;
    const qd=(z,[ox,oy,ux,uy,vx,vy],u0,v0,u1,v1)=>{z.moveTo(ox+u0*ux+v0*vx,oy+u0*uy+v0*vy);z.lineTo(ox+u1*ux+v0*vx,oy+u1*uy+v0*vy);z.lineTo(ox+u1*ux+v1*vx,oy+u1*uy+v1*vy);z.lineTo(ox+u0*ux+v1*vx,oy+u0*uy+v1*vy)};
    const gl=max(1.5,1.7*sz);
    function text(z,fr,a,b,c,d,r,vert){
      if(vert){const t=max(1.6,(b-a)*.16),m=(a+b)/2;for(let y=c,e;y<d-4;y=e+mix(3,8,r())*sz){e=min(d,y+mix(10,40,r())*sz);qd(z,fr,m-t/2,y,m+t/2,e)}return}
      const n=1+floor(r()*2.6),lh=(d-c)/(n+1),t=max(1.6,min(lh*.45,3*sz));
      for(let i=1;i<=n;i++){const hw=(b-a)*mix(.22,.4,r());qd(z,fr,(a+b)/2-hw,c+i*lh-t/2,(a+b)/2+hw,c+i*lh+t/2)}
    }
    function book(fr,w,h,col,sty,r){
      books.push([fr,w,h,col]);qd(sil,fr,0,0,w,h);
      qd(dk,fr,0,0,w*.17,h);qd(dk,fr,w*.8,0,w,h);qd(dd,fr,0,0,w*.06,h);qd(dd,fr,w*.93,0,w,h);qd(hi,fr,w*.3,0,w*.52,h);
      const dark=lu(col)<95;
      if(sty<.45){
        qd(dk,fr,0,0,w,h*.055);qd(dk,fr,0,h*.945,w,h);
        const nb=4+(r()<.4),v0=h*.12,v1=h*.9,sp=(v1-v0)/nb;
        for(let i=0;i<=nb;i++){const y=v0+i*sp;qd(dd,fr,0,y-gl*.8,w,y+gl*.8);if(i>0&&i<nb||r()<.5){qd(gold,fr,w*.1,y+gl*1.3,w*.9,y+gl*2.1);qd(gold,fr,w*.1,y-gl*2.1,w*.9,y-gl*1.3)}}
        const l0=v0+(nb-1)*sp+gl*3,l1=v1-gl*3,lt=floor(r()*3);
        if(r()<.8){qd(labs[lt],fr,w*.12,l0,w*.88,l1);text(lt==2?ink:gold,fr,w*.12,w*.88,l0,l1,r,w<22*sz)}
        if(r()<.5)text(gold,fr,w*.2,w*.8,v0+(nb-3)*sp+gl*3,v0+(nb-2)*sp-gl*3,r,false);
      }else if(sty<.8){
        for(const y of [h*.06,h*.09,h*.91,h*.94])qd(gold,fr,0,y-gl*.5,w,y+gl*.5);
        text(dark?gold:ink,fr,0,w,h*.3,h*.82,r,true);
        if(r()<.5)qd(dark?gold:ink,fr,w*.35,h*.15,w*.65,h*.15+w*.3);
      }else{
        const lt=floor(r()*3);qd(labs[lt],fr,0,h*.7,w,h*.84);qd(labs[lt],fr,0,h*.1,w,h*.14);
        text(lt==2?ink:gold,fr,0,w,h*.72,h*.82,r,w<24*sz);text(dark?gold:ink,fr,0,w,h*.22,h*.6,r,true);
      }
    }
    const hs=[[.3,1],[.3,.82],[.55,.85],[-2.05,.7],[-2.45,.68],[-2.95,.62],[-2.95,.52],[-.9,.88],[.8,.56],[2.8,.58]];
    function colour(r){
      let c=tone(mix(.3,.68,r()));
      if(r()<cf*.95){const [a,l]=hs[floor(r()*10)];c=hue(c,a+(r()-.5)*.4,.5+.55*cf,l*mix(.85,1.15,r()),28*cf)}
      else c=hue(c,(r()-.5)*.5*cf,mix(.7,1.05,r()),mix(.8,1.12,r()));
      if(r()<.02+.05*cf)c=blend(hue(q[4],0,.55,.8),q[3],.2+.35*r());
      return c;
    }
    bays.forEach((b,bi)=>b.sh.forEach((s,k)=>{
      if(!k||s.y<-10||s.y-PH*1.3>H)return;
      const Ls=[0,1,2,3,4,5,6,7,8].map(P2);layers.push(Ls);[dk,dd,hi,,,,gold,ink,sil]=Ls;labs=Ls.slice(3,6);
      const r=random(100+bi*60+k),A=b.sh[k-1],mir=r()<.5,ca=cos(s.a),sa=sin(s.a),ex=mir?-ca:ca,ey=mir?-sa:sa,x0=mir?b.xr:b.xl,oy=b.at(s,x0),len=b.xr-b.xl;
      const cl=d=>{const x=x0+ex*d;return b.at(s,x)-b.at(A,x)-ST},pt=(d,hh)=>[x0+d*ex+hh*sa,oy+d*ey-hh*ca];
      const fr=(d,hh,ph)=>{const [X,Y]=pt(d,hh),c=cos(ph),n=sin(ph);return [X,Y,c*ex+n*sa,c*ey-n*ca,c*sa-n*ex,-c*ca-n*ey]};
      const rs=(res[bi+'_'+k]||[]).map(([a,c])=>{const u=(a-x0)*ex,w=(c-x0)*ex;return [min(u,w),max(u,w)]});
      let d=r()*cb*24*sz,prev=1e4;
      const fit=w=>{for(const [a,c] of rs)if(d<c&&d+w>a){d=c+3*sz;prev=0;return 1}return d+w>len?2:0};
      while(d<len-9*sz){
        const room=cl(d+20*sz);
        if(r()<.025+.11*cb&&room>80*sz){
          const L0=room*mix(.55,.85,r()),z=fit(L0+12*sz);if(z==1)continue;if(z==2)break;
          let hb=0;
          for(let i=0,m=2+floor(r()*(2+3*cb));i<m;i++){const t=mix(13,30,r())*sz;if(hb+t>room-14*sz)break;const L=L0*mix(.8,1,r()),j=r()*(L0-L+(3+10*cb)*sz);
            book([...pt(d+j,hb+t),-sa,ca,ex,ey],t,L,colour(r),r(),r);hb+=t}
          d+=L0+mix(5,14,r())*sz;prev=hb;continue;
        }
        const m=1+floor(r()**(1.2+cb)*9*(1-.5*cb)),w0=mix(13,40,r()**1.3)*sz,h0=mix(.68-.14*cb,.95,r()),sty=r(),col=colour(r),dS=d;let mh=0,dE=d;
        for(let i=0;i<m;i++){
          let w=w0*(1+(r()-.5)*(.06+.3*cb));const h=min(cl(d+w/2)-5*sz,room*h0*(1+(r()-.5)*(.03+.3*cb)));
          const ph=prev>30*sz&&r()<.1*cb**.7?mix(5,23,r())*rad:0,d0=d+min(h*cos(ph),prev)*Math.tan(ph),z=fit(d0-d+w*cos(ph)+1);
          if(z==1)break;
          if(z==2){if(ph||len-d<9*sz){d=len;break}w=len-d-.5}
          book(fr(d0,0,ph),w,h,i&&r()>.15+.5*cb?col:i?colour(r):col,sty,r);
          dE=d0+w*cos(ph);d=dE+(r()<cb*.06?mix(14,60,r())*sz:.6*sz*r());prev=ph?0:h;mh=max(mh,h);
        }
        if(m>2&&r()<.3*cb&&dE-dS>70*sz){const t=mix(13,24,r())*sz;if(mh+t<room-6*sz)book([...pt(dS+r()*8*sz,mh+t),-sa,ca,ex,ey],t,min(dE-dS-8*sz,room*mix(.55,.8,r())),colour(r),r(),r)}
      }
    }));
    // the wall: dark rounded stones behind everything
    const mort=hue(blend(q[0],q[1],.3),0,.4),stone=hue(blend(q[0],q[2],.4),0,.3),sh=29*sqrt(sz),SS=[],wr=random(5);let S;
    const rr=(z,x,y,w,h,c)=>{z.moveTo(x+c,y);z.arcTo(x+w,y,x+w,y+h,c);z.arcTo(x+w,y+h,x,y+h,c);z.arcTo(x,y+h,x,y,c);z.arcTo(x,y,x+w,y,c)};
    rect(mort);
    for(let y=-sh*wr(),rh,n=0;y<H+sh;y+=rh,n++){rh=sh*mix(.82,1.18,wr());if(n%3==0)SS.push(S=[0,1,2].map(()=>[P2(),P2(),P2()]));for(let x=-wr()*sh*2;x<W;){
      const w=rh*mix(1,2.1,wr()),z=S[floor(wr()*3)],g=2.4*sz,o=1.8*sz,c=rh*mix(.28,.48,wr()),h=rh-2*g;
      rr(z[0],x+g,y+g+o,w-2*g,h,c);rr(z[1],x+g,y+g-o*.8,w-2*g,h,c);rr(z[2],x+g+o*.3,y+g,w-2*g-o*.6,h-o*.4,c);x+=w;
    }}
    [.7,.9,1.1].forEach((l,i)=>{const c=hue(stone,0,1,l);[blend(c,q[0],.6),blend(c,q[4],.2),c].forEach((k,j)=>{C.fillStyle=k;for(const S of SS)C.fill(S[i][j])})});
    C.save();C.shadowColor=alpha(q[0],.85);C.shadowBlur=16*sz*s;C.shadowOffsetY=3*sz*s;C.fillStyle=mort;for(const z of layers)C.fill(z[8]);C.restore();
    for(const [fr,w,h,col] of books){C.beginPath();qd(C,fr,0,0,w,h);C.fillStyle=col;C.fill()}
    [alpha(q[0],.28),alpha(q[0],.45),alpha(q[4],.1),hue(blend(q[0],q[1],.6),0,.6),hue(q[2],-.4,1.2,.9),hue(blend(q[3],q[4],.6),0,.45),alpha(blend(q[3],q[4],.45),.85),alpha(q[0],.75)].forEach((c,j)=>{C.fillStyle=c;for(const z of layers)C.fill(z[j])});
    // shelves and uprights
    const wood=blend(q[2],q[3],.18),woodD=blend(q[1],q[2],.45),woodL=blend(q[3],q[4],.25);
    bays.forEach(b=>b.sh.forEach(s=>{
      const x0=b.xl-UW*.4,y0=b.at(s,x0),len=(b.xr-b.xl+UW*.8)/cos(s.a);
      C.save();C.translate(x0,y0);C.rotate(s.a);
      rect(vertical(ST,ST+38*sz,alpha(q[0],.75),[.4,alpha(q[0],.3)],alpha(q[0],0)),0,ST,len,38*sz);
      rect(vertical(0,ST,woodL,[.18,wood],[.75,blend(wood,woodD,.35)],woodD),0,0,len,ST);
      rect(alpha(blend(woodL,q[4],.35),.85),0,-2.6*sz,len,3*sz);
      for(let k=0;k<2;k++){const y=ST*(.4+.3*k),o=k*7+b.xl*.01;C.beginPath();for(let x=0;x<=len;x+=40)C.lineTo(x,y+ST*.12*noise(x*.006+o,s.y*.01));line(woodD,max(1.5,1.4*sz),.3)}
      C.restore();
    }));
    ups.forEach((u,i)=>{
      const nz=y=>cb*9*noise(y*.004+i*17.3,i*3.1),pts=[];
      for(let y=-30;y<=H+30;y+=30)pts.push([u-UW/2+nz(y),y]);
      for(let y=H+30;y>=-30;y-=30)pts.push([u+UW/2+nz(y)+cb*3*noise(y*.01,i*5+40),y]);
      poly(pts,linear(u-UW/2,0,u+UW/2,0,woodD,[.1,woodL],[.3,wood],[.82,blend(wood,woodD,.4)],woodD));
      const g=random(60+i);
      for(let k=0;k<5;k++){const x=u+UW*(g()-.5)*.8;C.beginPath();for(let y=-30;y<=H+30;y+=30)C.lineTo(x+nz(y)+3*noise(y*.02+k*9,i+k),y);line(woodD,max(1.5,1.6*sz),.35)}
    });
    // light: an additive map of warm pools over a dim ambient, multiplied into the scene
    const Lc=rgb(blend(q[3],q[4],.5)),lm=max(...Lc),lc=hex(Lc.map(x=>mix(255,x/lm*255,.35+.65*wm))),R0=(240+420*wm)*(.65+.35*sz)*(1+.12*max(0,5-lights.length));
    const M=offscreen(canvas.width,canvas.height),mx=M.getContext('2d',{willReadFrequently:true}),am=hex(rgb(lc).map(x=>x*(.27+.035*max(0,4-lights.length))));
    mx.setTransform(s,0,0,s,0,0);mx.fillStyle=stops(mx.createRadialGradient(W/2,H/2,0,W/2,H/2,1250),[am,hex(rgb(am).map(x=>x*.6))]);mx.fillRect(0,0,W,H);mx.globalCompositeOperation='lighter';
    for(const l of lights){
      const r=R0*(l.ty==2?1.2:1),y=l.ly+(l.ty==2?30*f:0),X=l.x2||l.x,box=()=>mx.rect(X-r,y-r,2*r,2*r);
      mx.fillStyle=stops(mx.createRadialGradient(X,y,0,X,y,r),[alpha(lc,1),[.08,alpha(lc,.9)],[.22,alpha(lc,.6)],[.42,alpha(lc,.28)],[.65,alpha(lc,.1)],[.85,alpha(lc,.03)],alpha(lc,0)]);
      if(l.up){mx.fillRect(X-r,y-r,2*r,2*r);continue}
      const b=bays[l.b],A=b.sh[l.k-1],S=b.sh[l.k],x0=b.xl,x1=b.xr,cell=()=>{mx.moveTo(x0,b.at(A,x0));mx.lineTo(x1,b.at(A,x1));mx.lineTo(x1,b.at(S,x1)+ST);mx.lineTo(x0,b.at(S,x0)+ST);mx.closePath()};
      for(const o of [0,1]){mx.save();mx.beginPath();cell();if(o)box();mx.clip(o?'evenodd':'nonzero');mx.globalAlpha=o?.45:1;mx.beginPath();box();mx.fill();mx.restore()}
    }
    C.save();C.setTransform(1,0,0,1,0,0);C.globalCompositeOperation='multiply';C.drawImage(M,0,0);C.restore();
    // fixtures, drawn lit
    const bD=blend(q[2],q[3],.25),bM=q[3],bL=blend(q[3],q[4],.7),iD=blend(q[0],q[1],.5),iL=blend(q[1],q[2],.8),wx=blend(q[4],q[3],.15),core=blend(q[4],'#ffffff',.6),hg=min(1,(150/max(1,lu(q[3])))**2);
    const brass=(a,b)=>linear(a,0,b,0,bD,[.3,bL],[.55,bM],bD),iron=(a,b)=>linear(a,0,b,0,iD,[.3,iL],iD);
    C.globalCompositeOperation='screen';for(const l of lights)halo(l.x2||l.x,l.ly,R0*.5,q[3],(.15+.25*wm)*hg);C.globalCompositeOperation='source-over';
    function flame(x,y,k){
      const h=30*k,w=7*k;
      C.globalCompositeOperation='lighter';halo(x,y-h*.4,h*5,q[3],.3*hg);halo(x,y-h*.4,h*2,q[4],.35*hg);C.globalCompositeOperation='source-over';
      C.beginPath();C.moveTo(x,y-h);C.bezierCurveTo(x+w*.35,y-h*.62,x+w,y-h*.42,x+w,y-h*.18);C.bezierCurveTo(x+w,y+h*.04,x-w,y+h*.04,x-w,y-h*.18);C.bezierCurveTo(x-w,y-h*.42,x-w*.35,y-h*.62,x,y-h);
      fill(radial(x,y-h*.22,h*.85,core,[.35,q[4]],[.75,q[3]],alpha(q[3],.5)));
      segment(x,y+1.5*k,x,y-h*.12,iD,max(1.5,1.6*k));
    }
    function candle(x,y,h,w){
      rect(linear(x-w/2,0,x+w/2,0,blend(wx,q[2],.45),[.4,wx],[.65,wx],blend(wx,q[2],.5)),x-w/2,y-h,w,h);
      rect(vertical(y-h,y-h*.4,alpha(q[4],.55),alpha(q[4],0)),x-w/2,y-h,w,h*.6);
      oval(x,y-h,w/2,w*.18,0,blend(wx,q[4],.5));
      segment(x+w*.3,y-h,x+w*.35,y-h+h*.35,wx,w*.22);
      flame(x,y-h-2*f,f);
    }
    function lamp(x,y,tw,bw,h){
      C.globalCompositeOperation='screen';for(const k of [1,.75,.5])poly([[x-bw*.9*k,y],[x+bw*.9*k,y],[x+bw*2*k,y+h*2.3],[x-bw*2*k,y+h*2.3]],vertical(y,y+h*2.3,alpha(q[4],.13*hg),alpha(q[4],0)));
      C.globalCompositeOperation='lighter';halo(x,y-h*.3,bw*3.2,q[3],.45*hg);C.globalCompositeOperation='source-over';
      poly([[x-tw,y-h],[x+tw,y-h],[x+bw,y],[x-bw,y]],linear(x-bw,0,x+bw,0,blend(q[3],q[2],.35),[.3,blend(q[4],q[3],.35)],[.55,core],[.8,q[3]],blend(q[3],q[2],.45)));
      rect(vertical(y-h,y,alpha(q[2],.35),alpha(q[4],0)),x-bw,y-h,2*bw,h);
      segment(x-tw,y-h,x+tw,y-h,bD,2.4*f);oval(x,y,bw,max(1.5,bw*.13),0,core);
    }
    function lantern(x,y){
      C.beginPath();C.arc(x,y+5*f,5*f,0,T);line(iD,2.4*f);
      poly([[x-21*f,y+30*f],[x+21*f,y+30*f],[x+7*f,y+12*f],[x-7*f,y+12*f]],iron(x-21*f,x+21*f));
      rect(radial(x,y+60*f,34*f,core,[.3,q[4]],[.8,q[3]],blend(q[3],q[2],.4)),x-16*f,y+30*f,32*f,48*f);
      rect(wx,x-3.5*f,y+64*f,7*f,13*f);flame(x,y+63*f,.55*f);
      for(const dx of [-16,0,16]){segment(x+dx*f,y+30*f,x+dx*f,y+78*f,iD,dx?3.4*f:2*f)}
      rect(iron(x-19*f,x+19*f),x-19*f,y+27*f,38*f,5*f);
      poly([[x-19*f,y+76*f],[x+19*f,y+76*f],[x+13*f,y+86*f],[x-13*f,y+86*f]],iron(x-19*f,x+19*f));
    }
    for(const l of lights){
      const {x,y,sd,ty}=l;
      if(l.up){
        const x2=l.x2;
        oval(x,y,UW*.32,(ty==0?30:16)*f,0,brass(x-UW*.32,x+UW*.32));
        if(ty==0){
          C.beginPath();C.moveTo(x,y+12*f);C.bezierCurveTo(x+sd*26*f,y+30*f,x2,y+22*f,x2,y);line(bD,6*f);line(bL,2.2*f,.6);
          oval(x2,y-4*f,20*f,5*f,0,brass(x2-20*f,x2+20*f));poly([[x2-7*f,y-4*f],[x2+7*f,y-4*f],[x2+5*f,y-14*f],[x2-5*f,y-14*f]],bM);
          candle(x2,y-13*f,l.ch,13*f);
        }else if(ty==1){
          C.beginPath();C.moveTo(x,y);C.lineTo(x2,y);line(iD,5*f);C.beginPath();C.moveTo(x+sd*6*f,y+18*f);C.quadraticCurveTo(x+sd*10*f,y,x2-sd*14*f,y);line(iD,3*f);
          lantern(x2,y-2*f);
        }else{
          C.beginPath();C.moveTo(x,y);C.quadraticCurveTo(mix(x,x2,.6),y-14*f,x2,y);line(bD,5*f);line(bL,1.8*f,.6);
          lamp(x2,y+30*f,9*f,25*f,30*f);
        }
      }else if(ty==1){
        segment(x,l.top,x,l.top+l.cn,iD,2.4*f);lantern(x,l.top+l.cn);
      }else if(ty==0){
        poly([[x-16*f,y],[x+16*f,y],[x+5*f,y-12*f],[x-5*f,y-12*f]],brass(x-16*f,x+16*f));
        rect(brass(x-3.5*f,x+3.5*f),x-3.5*f,y-58*f,7*f,48*f);oval(x,y-30*f,7*f,4*f,0,brass(x-7*f,x+7*f));
        oval(x,y-58*f,14*f,4*f,0,brass(x-14*f,x+14*f));candle(x,y-60*f,l.ch,12*f);
      }else{
        poly([[x-19*f,y],[x+19*f,y],[x+12*f,y-8*f],[x-12*f,y-8*f]],brass(x-19*f,x+19*f));
        oval(x,y-8*f,12*f,4*f,0,brass(x-12*f,x+12*f));rect(brass(x-3*f,x+3*f),x-3*f,y-74*f,6*f,66*f);oval(x,y-40*f,5.5*f,3.5*f,0,brass(x-6*f,x+6*f));
        lamp(x,y-70*f,15*f,32*f,40*f);
      }
    }
  }

