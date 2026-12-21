  function smoke(){
    const n=v.plumes,lum=rgb(p[0]).reduce((a,b)=>a+b),dark=lum<430,amp=(v.curl+40)*.0085,sp=(.12+.88*v.spread/100)*(1.3-.1*n),L=3,N=noiseData;
    const gap=pick(250,340)*(n>4?.85:1),wind=pick(-.45,.45),off=pick(-.06,.06)-wind*.25,cx=W*(.5+off)-(n-1)*gap/2,main=floor(R()*n);
    const src=Array.from({length:n},(_,j)=>{
      const y=H-pick(70,190);
      return [cx+gap*(j+pick(-.25,.25)),y,(y-30)*v.rise/100*(j===main?1:pick(.6,.88))];
    });
    rect(vertical(0,H,p[0],shade(.07)));halo(src[main][0],H*.55,1100,p[2],.16);
    const f=1/pick(380,480),ox=pick(0,200),oy=pick(0,200);
    let gx,gy;
    const grad=(x,y,s,c)=>{
      const i=floor(x),j=floor(y),fx=x-i,fy=y-j,a=smooth(fx),b=smooth(fy),k=(i+(j<<8))&65535;
      const n0=N[k],n1=N[(k+1)&65535],n2=N[(k+256)&65535],n3=N[(k+257)&65535];
      gx+=c*s*6*fx*(1-fx)*(n1-n0+(n3-n2-n1+n0)*b);gy+=c*s*6*fy*(1-fy)*(n2-n0+(n3-n2-n1+n0)*a);
    };
    const B=offscreen(480,270),D=B.getContext('2d',{willReadFrequently:true});D.scale(.25,.25);D.lineCap=D.lineJoin='round';D.lineWidth=6;
    C.globalCompositeOperation=dark?'screen':'multiply';
    src.forEach(([x0,y0,hr],j)=>{
      const r=random(40+j),to=r()*260,lean=wind+(r()-.5)*.12,kk=(2+3*r())*P,ph=r()*T;
      for(let i=0;i<v.wisps;i++){
        const e=(i+r())/v.wisps*2-1,u=e+.45*sin(kk*e+ph)/kk,end=(.7+.4*r())*(1-.25*u*u),st=r(),tau=u*(15+150*sp),q=new Path2D(),q2=new Path2D();
        let x=x0+u*.6,y=y0,turn=0,head=-P/2;q.moveTo(x,y);q2.moveTo(x,y);
        for(let k=0,z=0,K=hr*end*1.6;z<K;k++){
          const h=(y0-y)/hr;if(h>end||abs(turn)>1.7*P)break;
          const t=amp*smooth(sat((h-.06)/.5)),hs=sat((h-.18)/.82),X=x*f+ox+u*(.12+sp)*hs*(.3+hs),Y=y*f+oy,w=(k*L+tau*h+to)*f;
          gx=gy=0;grad(X,Y+w*.6,1,.7);grad(X*1.13+7.7,Y*1.13+w*.12+3.3,1.13,.7);grad(X*2.31+5.2,(Y+w*.35)*2.31+1.7,2.31,.15+.45*h);
          const up=1-.35*h,m=1/hypot(1,t*hypot(gx,gy)/(up*(.9+1.1*smooth(sat((h-.35)/.4))*sat(1.6-abs(turn)/P))));
          const vx=lean*h-1.6*(x-x0-.6*lean*h*(y0-y))/hr+t*gy*m*.6+u*sp*hs*.6,vy=-up-t*gx*m,l=min(1.5,hypot(vx,vy))*L,dh=max(-l*.06,min(l*.06,(Math.atan2(vy,vx)-head+3*P)%T-P));
          turn+=dh;head+=dh;x+=cos(head)*l;y+=sin(head)*l;z+=l;q.lineTo(x,y);if(k%3>1)q2.lineTo(x,y);
        }
        const c=shade(.8+.2*st),d=shade(.5+.35*st),a=(.06+.22*st**2)*(70/v.wisps)**.6*(v.glow?1:2.2);
        C.strokeStyle=linear(x0,y0,x,y,alpha(c,0),[.03,alpha(c,a*.2)],[.15,alpha(c,a*.45)],[.3,alpha(blend(c,d,.4),a)],[.6,alpha(d,a*.55)],alpha(d,0));q2.lineTo(x,y);
        if(!v.glow){C.globalAlpha=.22;C.lineWidth=7;C.stroke(q2);C.globalAlpha=1}
        C.lineWidth=.9+st*1.3;C.stroke(q);
        if(v.glow){D.strokeStyle=linear(x0,y0,x,y,alpha(c,0),[.1,alpha(c,a*.15)],[.5,alpha(blend(c,d,.6),a*1.3)],[.85,alpha(d,a)],alpha(d,0));D.stroke(q2)}
      }
    });
    if(v.glow){
      const re=(o,w,h)=>{const b=offscreen(w,h),x=b.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(o,0,0,w,h);return b};
      C.imageSmoothingQuality='high';C.drawImage(re(re(re(re(B,240,135),120,68),240,135),480,270),0,0,W,H);
      C.globalAlpha=.5;C.drawImage(B,0,0,W,H);C.globalAlpha=1;
    }
    C.globalCompositeOperation='source-over';
    src.forEach(([x,y])=>{
      if(dark){halo(x,y,90,p[3],.25);halo(x,y,22,p[4],.6)}
      segment(x,y+5,x+(x-960)*.02,H+20,lum<150?shade(.17):blend(p[0],'#000000',.45),4.5);segment(x,y,x,y+6,p[4],5);
    });
  }
