  function lights(){
    const bg=rgb(p[0]).reduce((a,b)=>a+b),dark=bg<430,kb=dark?1-bg/700:1,lp=v.loops/100,fade=v.decay/100,gl=v.glow/100,dk=.25+.62*fade,wd=v.width,n=v.trails;
    const side=sign(),fx=W/2+side*pick(150,290),fy=H/2+pick(-40,30),hue=R(),strokes=[],main=[];
    rect(radial(fx,fy,1350,shade(.09),[.55,shade(.03)],p[0]));
    function trail(pts,col,bri,wf,kind=0,step=40){
      const K=pts.length-1,len=(i,e)=>{let l=0;for(let k=i;k<e;k++)l+=hypot(pts[k+1][0]-pts[k][0],pts[k+1][1]-pts[k][1]);return l},avg=len(0,K)/K;
      for(let i=0,e;i<K;i=e){
        e=min(K,i+min(step,2+(min(i,K-i)>>2)));const q=new Path2D(),u=(i+e)/2/K,slow=min(1.5,max(.7,(avg*(e-i)/(len(i,e)+1e-9))**.45));
        q.moveTo(pts[i][0],pts[i][1]);for(let k=i+1;k<=e;k++)q.lineTo(pts[k][0],pts[k][1]);
        strokes.push([q,col(u),bri(u)*slow,wf(u),kind]);
      }
    }
    for(let j=0;j<n;j++){
      const g=random(57+j),rr=(a,b)=>mix(a,b,g()),pts=[],h=hue+j*.37,span=rr(.5,1.1),dir=g()<.5?-1:1,ph=g()*T;
      const r=[1,2,1.5,3,2.5][min(4,max(0,floor(lp*3.4+g()*1.3)-(j?1:0)))],det=dir*(r==1?rr(.03,.05):rr(.004,.009));
      const turns=j?rr(.8,1.4)*(1+lp*.5):(6+5*lp)*(r==1?1.4:1),f0=r%2==1?P/2+rr(-.8,.8):r==2?rr(-.8,.8):g()*T;
      const N=round(turns*(1+r)*90),kx=rr(1.3,2.3),ky=rr(1.3,2.3),z=j?rr(1.7,2.6):1,ax=rr(360,440)*z,ay=rr(300,360)*z*(j?.7:1),a0=rr(-.6,.6),ca=cos(a0),sa=sin(a0);
      const cx=j?W/2-side*(j%2?1:-.4)*rr(0,600):fx,cy=j?rr(200,H-200):fy;
      for(let i=0;i<=N;i++){
        const u=i/N,t=u*turns*T,x=ax*exp(-u*dk*kx)*sin(t+ph),y=ay*exp(-u*dk*ky)*sin(r*(1+det)*t+r*ph+f0);
        pts.push([cx+x*ca-y*sa,cy+x*sa+y*ca]);
      }
      if(!j)main.push(...pts);
      const lift=j?rr(.35,.65):1,wk=j?rr(2,3.4):1;
      trail(pts,u=>shade(.5+.42*(.5-.5*cos(T*(h+u*span)))),u=>lift*smooth(sat(u*18))*smooth(sat((1-u)*40))*mix(1,1-fade*.85,u),u=>wd*wk*(.8+.2*sin(u*9+ph)),j?1:0);
    }
    if(v.sparks){
      const g=random(91),K=main.length-2,sk=dark?1:.4,dot=(x,y,a,w)=>{const q=new Path2D();q.moveTo(x,y);q.lineTo(x+.1,y);strokes.push([q,shade(.97),a,w,2])};
      for(let k=0;k<7;k++){
        const i=floor(g()*K*.55),[x,y]=main[i],a0=Math.atan2(main[i+1][1]-y,main[i+1][0]-x);dot(x,y,.7*sk,7);
        for(let l=0,cnt=8+floor(g()*12);l<cnt;l++){
          const sp=mix(120,640,g()**1.5),an=a0+(g()-.5)*1.7+(g()<.5?P:0),vx=cos(an)*sp,vy=sin(an)*sp-100,dt=mix(.12,.45,g()),pts=[];
          for(let t=0;t<=12;t++){const tt=dt*t/12;pts.push([x+vx*tt,y+vy*tt+650*tt*tt])}
          trail(pts,()=>shade(.95),u=>sk*(1-u)**1.3,()=>2.2,0,1);
          if(g()<.45)dot(...pts[12],.9*sk,2.8);
        }
      }
    }
    // glow: strokes drawn into a small buffer, blurred in JS (a halo, and a quarter-size bloom), then added over the picture
    const gs=min(s,.5),M=100,gw=Math.ceil((W+2*M)*gs),gh=Math.ceil((H+2*M)*gs),qw=gw>>2,qh=gh>>2;
    const B=offscreen(gw,gh),b=B.getContext('2d',{willReadFrequently:true});
    b.fillStyle='#000';b.fillRect(0,0,gw,gh);b.setTransform(gs,0,0,gs,M*gs,M*gs);b.globalCompositeOperation='lighter';b.lineJoin='round';
    for(const [q,c,a,w,k] of strokes){b.globalAlpha=a*(k==1?.9:.55);b.lineCap=k>1?'round':'butt';b.strokeStyle=dark?c:'#'+(0xffffff^parseInt(c.slice(1),16)).toString(16).padStart(6,'0');b.lineWidth=w*2+2;b.stroke(q)}
    const d=b.getImageData(0,0,gw,gh).data,F1=new Float32Array(gw*gh*3),F2=new Float32Array(qw*qh*3);
    for(let i=0;i<gw*gh;i++)for(let c=0;c<3;c++)F1[i*3+c]=d[i*4+c];
    for(let y=0;y<qh*4;y++)for(let x=0;x<qw*4;x++)for(let c=0;c<3;c++)F2[((y>>2)*qw+(x>>2))*3+c]+=d[(y*gw+x)*4+c]/16;
    let m=0;for(const z of F2)m+=z;const ex=min(1,(12*F2.length/m)**.7);
    function blur(F,w,h,r){
      r=max(1,round(r));const t=new Float32Array(max(w,h)),k=1/(2*r+1);
      const box=(len,st,off)=>{
        let sum=0;for(let i=-r;i<=r;i++)sum+=F[off+min(len-1,max(0,i))*st];
        for(let i=0;i<len;i++){t[i]=sum*k;sum+=F[off+min(len-1,i+r+1)*st]-F[off+max(0,i-r)*st]}
        for(let i=0;i<len;i++)F[off+i*st]=t[i];
      };
      for(let n=0;n<3;n++){for(let y=0;y<h;y++)for(let c=0;c<3;c++)box(w,3,y*w*3+c);for(let x=0;x<w;x++)for(let c=0;c<3;c++)box(h,w*3,x*3+c)}
    }
    function lay(F,w,h,gain,f){
      const cv=offscreen(w,h),cx=cv.getContext('2d'),img=cx.createImageData(w,h),o=img.data;
      for(let i=0;i<w*h;i++){for(let c=0;c<3;c++){let z=F[i*3+c]*gain;z=z<170?z:255-85*exp((170-z)/85);o[i*4+c]=dark?z:255-z}o[i*4+3]=255}
      cx.putImageData(img,0,0);C.drawImage(cv,-M,-M,w*f/gs,h*f/gs);
    }
    blur(F1,gw,gh,(4+8*gl)*gs);blur(F2,qw,qh,(26+40*gl)*gs/4);
    C.globalCompositeOperation=dark?'lighter':'multiply';lay(F1,gw,gh,(.6+1.4*gl)*kb*ex,1);lay(F2,qw,qh,2.2*gl*kb*ex,4);
    for(const [q,c,a,w,k] of strokes){
      if(k==1)continue;
      C.lineCap=k>1?'round':'butt';C.globalAlpha=a;C.strokeStyle=c;C.lineWidth=w;C.stroke(q);
      C.strokeStyle=dark?blend(c,'#ffffff',.78):blend(c,p[4],.6);C.lineWidth=w*.45;C.stroke(q);
    }
    C.globalAlpha=1;C.globalCompositeOperation='source-over';C.lineCap='round';
  }
