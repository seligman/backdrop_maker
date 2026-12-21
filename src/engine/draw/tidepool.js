  function tidepool(){
    const tr=random(31),ox=tr()*400,oy=tr()*400,tt=2+tr()*40;
    const L=v.life/60,clear=v.clarity/100,cstr=v.caustic/100,size=v.pool/100;
    const cx=W*.5+pick(-60,60),cy=H*.5+pick(-30,30),A=W*.42*size,B=H*.4*size;
    const dist=(x,y)=>{const a=(x-cx)/A,b=(y-cy)/B;return sqrt(a*a+b*b)+.3*fbm(x/240+ox,y/240,4)};
    const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
    const rp=t=>rgbRamp[round(512*sat(t))];
    const water=rgb(p[2]),sand=rgb(p[3]),hi=rgb(p[4]),deep=rgb(blend(p[0],p[2],.4)),foamC=rgb(blend(p[3],p[4],.5));
    // The picture's grid follows the canvas up to 960 x 540 (320 x 180 for a page background, the kit), its cells
    // sampling the same design-unit positions, so a smaller canvas shows the same picture at a lower resolution.
    const FW=min(state.page?320:960,max(16,round(W*s/16)*16)),FH=FW*9/16,k=W/FW,N=FW*FH,mk=new Float32Array(N),dp=new Float32Array(N);
    const base=offscreen(FW,FH),bx=base.getContext('2d',{willReadFrequently:true}),bi=bx.createImageData(FW,FH),bd=bi.data;
    const hs=(a,b,c)=>{let h=(Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(seed+c,1274126177))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296};
    const cellf=(X,Y)=>{
      const x=(X+22*noise(X*.01+ox,Y*.01))/95,y=(Y+22*noise(Y*.01,X*.01+oy))/95,ix=floor(x),iy=floor(y);
      let f1=9,f2=9;
      for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
        const cx0=ix+a+hs(ix+a,iy+b,1)-x,cy0=iy+b+hs(ix+a,iy+b,2)-y,d2=cx0*cx0+cy0*cy0;
        if(d2<f1){f2=f1;f1=d2}else if(d2<f2)f2=d2;
      }
      return [sqrt(f1),sqrt(f2)-sqrt(f1)];
    };
    const hf=(x,y)=>fbm(x*.006+ox,y*.006+oy,4)+.28*fbm(x*.026+oy,y*.026+ox,3);
    // The two per-cell loops run as functions of their own, which V8 keeps fast from one paint to the next.
    (()=>{for(let j=0,q=0;j<FH;j++)for(let i=0;i<FW;i++,q++){
      const X=(i+.5)*k,Y=(j+.5)*k,d=dist(X,Y);
      const m=smooth(sat((1.0-d)/.09));
      mk[q]=m;
      const depth=sat((1-d)/.5);dp[q]=depth;
      // the rock is worked out only where the water does not cover it, and the bed only under water
      let col;
      if(m<1){
        const h=hf(X,Y),lit=(h-hf(X+3.5,Y+3.5))*7;
        const rn=fbm(X*.011+oy,Y*.011+ox,3),crack=exp(-pow(rn/.022,2));
        const speck=noise(X*.16,Y*.16)*.05;
        const [f1,fe]=cellf(X,Y),dome=1-sat(f1*1.15),crev=exp(-pow(fe/.1,2));
        let t=.1+.4*pow(sat(h*1.1+.48),1.4)+lit*.28+speck+.3*dome*dome;
        t*=1-.6*crack;t*=1-.72*crev;
        t*=.74+.26*smooth(sat((d-1.0)/.14));
        col=rp(t*.3);
      }
      if(m>0){
        const rip=sin(X*.03+Y*.012+5*fbm(X*.004+ox,Y*.004,3))*.5+.5;
        const bh=hf(X*1.3,Y*1.3),bl=(bh-hf(X*1.3+3,Y*1.3+3))*5;
        let bed=mixc(mixc(water,sand,.3+.25*rip+.2*sat(bl+.3)),deep,.35+.55*smooth(depth)-.3*clear*smooth(1-depth));
        bed=mixc(bed,deep,(1-clear)*.45);
        col=m<1?mixc(col,bed,m):bed;
      }
      // the foam line is too faint to show further than .1 from the rim
      if(abs(d-.995)<.1){
        const foam=exp(-pow((d-.995)/.014,2))*(.45+.55*sat(noise(X*.07,Y*.07)+.5));
        col=mixc(col,foamC,sat(foam)*.5);
      }
      bd[q*4]=col[0];bd[q*4+1]=col[1];bd[q*4+2]=col[2];bd[q*4+3]=255;
    }})();
    bx.putImageData(bi,0,0);
    C.drawImage(base,0,0,W,H);
    const inside=(x,y,kk=.82)=>dist(x,y)<kk;
    const place=(n,kk,gap,list)=>{
      let tries=0;const from=list.length;
      while(list.length<n+from&&tries++<5000){
        const x=pick(100,W-100),y=pick(80,H-80);
        if(!inside(x,y,kk))continue;
        if(list.some(q=>hypot(q[0]-x,q[1]-y)<q[2]+gap+8))continue;
        list.push([x,y,0]);
      }
      return list.slice(from);
    };
    const sub=(col,t=.2)=>blend(col,p[2],t);
    // pebbles on the bed
    const pr=random(41);
    for(let i=0;i<120;i++){
      const x=pr()*W,y=pr()*H;if(!inside(x,y,.9))continue;
      const r=4+pr()**2*15,rot=pr()*T,c=blend(p[1],p[3],.2+.6*pr());
      C.save();C.translate(x,y);C.rotate(rot);
      C.beginPath();C.ellipse(2,3,r*1.1,r*.8,0,0,T);C.fillStyle=alpha(p[0],.3);C.fill();
      C.beginPath();C.ellipse(0,0,r,r*.75,0,0,T);
      C.fillStyle=stops(C.createLinearGradient(-r,-r*.7,r,r*.7),[sub(blend(c,p[4],.3),.12),sub(blend(c,p[0],.35),.12)]);C.fill();
      C.restore();
    }
    if(v.weed){
      const wr=random(51);
      for(let i=0;i<30;i++){
        const bx0=wr()*W,by0=wr()*H;if(!inside(bx0,by0,.78))continue;
        const a0=wr()*T,len=60+wr()*90;
        for(let kk=0;kk<6;kk++){
          const a=a0+(kk-2.5)*.26+wr()*.2;C.beginPath();C.moveTo(bx0,by0);
          for(let t=0;t<=1;t+=.1)C.lineTo(bx0+cos(a)*len*t+sin(t*5+kk)*10*t,by0+sin(a)*len*t+cos(t*5+kk)*10*t);
          line(blend(p[2],p[3],.25),4.4-2*wr(),.85);
        }
      }
    }
    const taken=[];
    // starfish
    const star5=(R0)=>{
      C.beginPath();
      for(let a=0;a<=T+.01;a+=T/150){
        const w=pow(.5+.5*cos(5*a),2.6),r=R0*(.3+.7*w);
        if(a==0)C.moveTo(r,0);else C.lineTo(cos(a)*r,sin(a)*r);
      }
      C.closePath();
    };
    for(const [x,y] of place(round(6*L),.74,86,taken)){
      const R0=pick(52,84),rot=R()*T,col=blend(blend(p[1],p[3],pick(.3,.5)),p[0],.12),sr=random(round(x*7+y));
      C.save();C.translate(x,y);C.rotate(rot);
      C.save();C.translate(5,7);star5(R0);C.fillStyle=alpha(p[0],.34);C.fill();C.restore();
      star5(R0);
      C.fillStyle=stops(C.createRadialGradient(-R0*.2,-R0*.2,2,0,0,R0),[blend(col,p[4],.25),col,blend(col,p[1],.4)]);C.fill();
      line(blend(col,p[0],.55),1.3,.65);
      C.save();star5(R0);C.clip();
      for(let a=0;a<5;a++){
        const an=a*T/5;
        C.beginPath();C.moveTo(0,0);C.lineTo(cos(an)*R0*.95,sin(an)*R0*.95);line(blend(col,p[0],.4),1.2,.4);
        for(let j=0;j<9;j++){const rr=R0*(.14+.095*j);circle(cos(an)*rr,sin(an)*rr,max(1.1,2.6-.22*j),alpha(p[4],.7))}
        for(let j=0;j<22;j++){const rr=R0*(.15+.8*sr()),aa=an+(sr()-.5)*.55*(1-rr/R0*.7);circle(cos(aa)*rr,sin(aa)*rr,.9+sr()*.9,alpha(p[4],.35))}
      }
      C.restore();
      circle(0,0,R0*.1,alpha(p[4],.75));
      C.restore();
    }
    // sea urchins
    const urch=place(round(4*L),.72,50,taken);
    for(const [x,y] of urch){
      const r=pick(14,22),ur=random(round(x+y*3));
      const c=blend(p[1],p[2],.5);
      circle(x+3,y+4,r+8,alpha(p[0],.25));
      for(let i=0;i<70;i++){const a=i/70*T+ur()*.06,l=r+7+ur()*12;C.beginPath();C.moveTo(x+cos(a)*r*.6,y+sin(a)*r*.6);C.lineTo(x+cos(a)*l,y+sin(a)*l);line(blend(c,p[4],.25),1.4,.8)}
      circle(x,y,r,radial(x-r*.3,y-r*.3,r*1.4,blend(c,p[4],.35),c,blend(c,p[0],.5)));
    }
    // anemones
    for(const [x,y] of place(round(5*L),.72,84,taken)){
      const r=pick(30,48),col=sub(R()<.5?p[2]:blend(p[2],p[4],.45),.1),ar=random(round(x*3+y)),n=floor(pick(48,72));
      halo(x,y,r*2.1,col,.26);
      for(let ring=0;ring<2;ring++)for(let i=0;i<n;i++){
        const a=i/n*T+ar()*.1+ring*.05,l=r*(ring?.85:1.15)*(.85+.7*ar()),r0=r*(ring?.3:.45);
        C.beginPath();C.moveTo(x+cos(a)*r0,y+sin(a)*r0);
        C.quadraticCurveTo(x+cos(a+.25)*l*.7,y+sin(a+.25)*l*.7,x+cos(a+.12)*l,y+sin(a+.12)*l);
        line(ring?blend(col,p[1],.3):col,1.8,.75);
        circle(x+cos(a+.12)*l,y+sin(a+.12)*l,1.8,alpha(p[4],.9));
      }
      circle(x,y,r*.55,radial(x,y,r*.55,blend(col,p[4],.5),blend(col,p[1],.5)));
      circle(x,y,r*.16,alpha(p[0],.7));
    }
    // mussel beds and barnacles on the wet rock
    const mr=random(61);
    for(let i=0,made=0;i<3000&&made<120;i++){
      const x=mr()*W,y=mr()*H,d=dist(x,y);
      if(d<1.06||d>1.42)continue;
      made++;
      const rot=mr()*T,n=6+floor(mr()*9),bar=mr()<.35;
      for(let j=0;j<n;j++){
        const a=mr()*T,rr=mr()*26,mx=x+cos(a)*rr,my=y+sin(a)*rr,r=4+mr()*5;
        if(dist(mx,my)<1.04)continue;
        C.save();C.translate(mx,my);
        if(bar){circle(0,0,r*.7,alpha(blend(p[3],p[4],.4),.5));circle(0,0,r*.3,alpha(p[0],.6))}
        else{
          C.rotate(rot+(mr()-.5)*.7);
          C.beginPath();C.ellipse(0,0,r*1.5,r*.8,0,0,T);C.fillStyle=blend(p[0],p[1],.2+.4*mr());C.fill();
          C.beginPath();C.ellipse(-r*.25,-r*.2,r*.8,r*.2,0,0,T);C.fillStyle=alpha(p[3],.28);C.fill();
        }
        C.restore();
      }
    }
    // water tint and caustic light on a fixed grid, drawn over the creatures
    const tint=offscreen(FW,FH),tx=tint.getContext('2d',{willReadFrequently:true}),ti=tx.createImageData(FW,FH),td=ti.data;
    const cau=offscreen(FW,FH),cxc=cau.getContext('2d',{willReadFrequently:true}),ci=cxc.createImageData(FW,FH),cd=ci.data;
    const tc=rgb(blend(p[2],p[1],.3)),hc=rgb(blend(p[4],p[3],.3));
    const ph=ox*.03,k2=6*T/W;
    // the five steps' angles, so that each step's sines and cosines come from those of the point by the sum formulas
    const ct=[],st=[];for(let n=0;n<5;n++){const t=tt*(1-3.5/(n+1));ct.push(cos(t));st.push(sin(t))}
    (()=>{for(let j=0,q=0;j<FH;j++)for(let i=0;i<FW;i++,q++){
      const m=mk[q];if(m<=0)continue;
      const X=(i+.5)*k,Y=(j+.5)*k;
      td[q*4]=tc[0];td[q*4+1]=tc[1];td[q*4+2]=tc[2];td[q*4+3]=255*m*(.03+.5*(1-clear)+.07*dp[q]);
      const px=X*k2-250+ph,py=Y*k2-250-ph*.7;let xs=sin(px),xc=cos(px),ys=sin(py),yc=cos(py),c=1;
      for(let n=0;n<5;n++){
        const a=ct[n],b=st[n],nx=px+a*xc+b*xs+b*yc+a*ys,ny=py+b*yc-a*ys+a*xc-b*xs;
        xs=sin(nx);xc=cos(nx);ys=sin(ny);yc=cos(ny);
        const u=px/((xs*a+xc*b)/.005),w=py/((yc*a-ys*b)/.005);c+=1/sqrt(u*u+w*w);
      }
      c/=5;c=1.17-pow(abs(c),1.4);
      // the light's strength: 1 at the default 65%, rising to 100% (sat() below clamps each pixel)
      const ca=pow(sat(abs(c)),9)*cstr/.65;
      cd[q*4]=hc[0];cd[q*4+1]=hc[1];cd[q*4+2]=hc[2];cd[q*4+3]=255*sat(ca)*m*(.55+.45*clear)*(.65+.35*(1-dp[q]*.5));
    }})();
    tx.putImageData(ti,0,0);cxc.putImageData(ci,0,0);
    C.drawImage(tint,0,0,W,H);
    C.globalCompositeOperation='lighter';C.drawImage(cau,0,0,W,H);C.globalCompositeOperation='source-over';
    // glints
    const gr=random(71);
    for(let i=0;i<50;i++){
      const x=gr()*W,y=gr()*H;if(!inside(x,y,.95))continue;
      const l=6+gr()*14;C.beginPath();C.moveTo(x-l,y+l*.2);C.lineTo(x+l,y-l*.2);line(p[4],1.2,.4*cstr+.1);
    }
    rect(radial(W/2,H/2,hypot(W,H)*.56,alpha(p[0],0),[.55,alpha(p[0],.1)],alpha(p[0],.65)));
  }
