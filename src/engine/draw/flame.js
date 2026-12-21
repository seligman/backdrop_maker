  function flame(){
    // chaos game on 3-5 affine maps, each bent by one or two variations; density is built at most 2560 wide,
    // each pixel of M packing its hit count (12 bits) over the sum of its colour indices (20 bits)
    const g=random(4271),n=v.symmetry,log=Math.log,ceil=Math.ceil,hp=P/2,sa=s>1?min(s,4/3):s,w=round(W*sa),h=round(H*sa);
    const fs=x=>{x-=round(x/T)*T;if(x>hp)x=P-x;else if(x<-hp)x=-P-x;const q=x*x;return x*(1+q*(-1/6+q*(1/120+q*(-1/5040+q/362880))))};
    const fa=(y,x)=>{const ax=abs(x),ay=abs(y),a=min(ax,ay)/(max(ax,ay)+1e-300),q=a*a;let r=((.15931422-.0464964749*q)*q-.327622764)*q*a+a;if(ay>ax)r=hp-r;if(x<0)r=P-r;return y<0?-r:r};
    const BX=new Float64Array(4096),BY=new Float64Array(4096),BC=new Float64Array(4096),S=[0,0,0,0],M=new Uint32Array(w*h);
    let F,PL=null;
    function run(cnt){
      const {A,V,VW,COL,TBL}=F,bx=BX,by=BY,bc=BC,pl=PL,{RX,RY,X0,Y0,cx,cy}=pl||{},nn=pl?RX.length:0;
      let x=S[0],y=S[1],c=S[2],st=S[3];
      for(let i=0;i<cnt;i++){
        st=(st+0x6D2B79F5)|0;let t=Math.imul(st^(st>>>15),1|st);t^=t+Math.imul(t^(t>>>7),61|t);t=(t^(t>>>14))>>>0;
        const m=TBL[t>>>26],o=m*6,X=A[o]*x+A[o+1]*y+A[o+2],Y=A[o+3]*x+A[o+4]*y+A[o+5],r2=X*X+Y*Y+1e-12;
        let nx=0,ny=0;
        for(let j=2*m;j<2*m+2;j++){
          const f=VW[j];if(!f)break;let u,z;
          switch(V[j]){
            case 0:u=fs(X);z=fs(Y);break;
            case 1:u=X/r2;z=Y/r2;break;
            case 2:{const e=exp(X-1);u=e*fs(P*Y+hp);z=e*fs(P*Y);break}
            case 3:{const r=sqrt(r2);u=(X-Y)*(X+Y)/r;z=2*X*Y/r;break}
            case 4:u=fa(X,Y)/P;z=sqrt(r2)-1;break;
            case 5:{const r=sqrt(sqrt(r2)),a=fa(Y,X)*.5+(t&(256<<j)?P:0);u=r*fs(a+hp);z=r*fs(a);break}
            case 6:{const a=fa(X,Y)/P,r=sqrt(r2)*P;u=a*fs(r);z=a*fs(r+hp);break}
            case 7:{const r=sqrt(r2),a=fa(X,Y);u=r*fs(a+r);z=r*fs(a-r+hp);break}
            case 8:{const q=4/(r2+4);u=X*q;z=Y*q;break}
            case 9:{const sn=fs(r2),cs=fs(r2+hp);u=X*sn-Y*cs;z=X*cs+Y*sn;break}
            case 10:{const q=2/(sqrt(r2)+1);u=X*q;z=Y*q;break}
            default:u=X;z=Y;
          }
          nx+=f*u;ny+=f*z;
        }
        x=nx;y=ny;c=(c+COL[m])*.5;
        if(!(x*x+y*y<1e6)){x=(t&65535)/32768-1;y=(t>>>16)/32768-1}
        if(pl){
          const X=x-cx,Y=y-cy,ci=1048576+(c*255+.5|0);
          for(let k=0;k<nn;k++){
            const fx=X0+X*RX[k]-Y*RY[k],fy=Y0+X*RY[k]+Y*RX[k];
            if(fx>=0&&fy>=0&&fx<w&&fy<h){const j=(fy|0)*w+(fx|0),q=M[j];if(q<4293918720)M[j]=q+ci}
          }
        }else{bx[i]=x;by[i]=y;bc[i]=c}
      }
      S[0]=x;S[1]=y;S[2]=c;S[3]=st;
    }
    const load=(q,seed)=>{F=q;S[0]=S[1]=.1;S[2]=.5;S[3]=seed|0;run(40)};
    function make(g){
      const m=3+floor(g()*3),A=new Float64Array(m*6),V=new Int32Array(m*2),VW=new Float64Array(m*2),COL=new Float64Array(m),wt=[];
      for(let i=0;i<m;i++){
        for(let j=0;j<6;j++)A[i*6+j]=g()*2-1;
        if(g()<.5){const th=g()*T,sc=.45+.55*g(),an=.55+.9*g(),o=i*6;A[o]=sc*cos(th)*an;A[o+1]=-sc*sin(th);A[o+3]=sc*sin(th)*an;A[o+4]=sc*cos(th)}
        V[2*i]=floor(g()*11);const two=g()<.4,a=two?.4+.5*g():1;VW[2*i]=a;
        if(two){V[2*i+1]=floor(g()*11);VW[2*i+1]=1-a}
        COL[i]=(i+g()*.6)/m;wt.push(.25+g());
      }
      const sum=wt.reduce((a,b)=>a+b),TBL=new Uint8Array(64);
      for(let k=0,i=0,acc=wt[0];k<64;k++){while((k+.5)/64>acc/sum&&i<m-1)acc+=wt[++i];TBL[k]=i}
      return {A,V,VW,COL,TBL};
    }
    function sample(cnt){
      const xs=new Float64Array(cnt),ys=new Float64Array(cnt),cs=new Float64Array(cnt);
      for(let d=0;d<cnt;d+=4096){const k=min(4096,cnt-d);run(k);xs.set(BX.subarray(0,k),d);ys.set(BY.subarray(0,k),d);cs.set(BC.subarray(0,k),d)}
      return [xs,ys,cs];
    }
    const pc=(a,...f)=>{const b=a.slice().sort();return f.map(f=>b[floor(f*(b.length-1))])};
    // let the optimiser see every branch before the long passes
    load({A:Float64Array.from({length:36},(_,i)=>i*.37%1-.5),V:Int32Array.from({length:12},(_,i)=>i%11),VW:new Float64Array(12).fill(.5),COL:new Float64Array(6),TBL:Uint8Array.from({length:64},(_,i)=>i%6)},1);
    PL={RX:[w/5,0],RY:[0,w/5],X0:w/2,Y0:h/2,cx:0,cy:0};run(1500);PL=null;M.fill(0);
    // keep the best of eight random flames (up to sixteen while none is good): near two-dimensional, about 60% filled,
    // one connected body with a bright middle, little stray dust and few thin threads
    const NB=[-1,1,-32,32],stk=new Int16Array(1024);
    let best=null,score=-9;
    for(let tries=0;tries<8||score<1.95&&tries<(best?16:40);tries++){
      const q=make(g);load(q,g()*4e9);
      const [xs,ys]=sample(5000),[x0,x1]=pc(xs,.02,.98),[y0,y1]=pc(ys,.02,.98);
      if(!(x1-x0>1e-3&&y1-y0>1e-3))continue;
      const fine=new Uint16Array(1024),coarse=new Uint8Array(256),lab=new Uint8Array(1024);let f=0,f2=0,one=0,core=0,thin=0,big=0;
      for(let i=0;i<5000;i++){
        const u=(xs[i]-x0)/(x1-x0),z=(ys[i]-y0)/(y1-y0),gx=floor(u*32),gy=floor(z*32);
        if((u-.5)**2+(z-.5)**2<.0625)core++;
        if(gx>=0&&gx<32&&gy>=0&&gy<32){if(!fine[gy*32+gx]++)f++;if(!coarse[(gy>>1)*16+(gx>>1)]++)f2++}
      }
      const nb=(c,e,k)=>{const d=c+e;return d>=0&&d<1024&&abs((d&31)-(c&31))<2&&fine[d]>k};
      for(let c=0;c<1024;c++)if(fine[c]){
        if(fine[c]==1)one++;if(NB.reduce((n,e)=>n+nb(c,e,0),0)<3)thin++;
        if(fine[c]>1&&!lab[c]){let m=0,sp=1;stk[0]=c;lab[c]=1;while(sp){const a=stk[--sp];m+=fine[a];for(const e of NB)if(nb(a,e,1)&&!lab[a+e]){lab[a+e]=1;stk[sp++]=a+e}}big=max(big,m)}
      }
      const ce=core/5000,sc=Math.log2(f/f2)-1.5*abs(f/1024-.6)-2*max(0,f/1024-.8)-.8*one/f-2*thin/f-.15*abs(log((x1-x0)/(y1-y0)))+1.5*min(ce,.45)-3*max(0,ce-.5)+big/5000;
      if(sc>score){score=sc;best=q}
    }
    // frame it from a fixed sample, the same at every output size
    const NF=10000;load(best,g()*4e9);
    const [xs,ys,cs]=sample(NF),tl=v.tilt*rad,ct=cos(tl),st=sin(tl);
    let cx=0,cy=0,ext;
    if(n<2){
      const [a,b]=pc(xs,.02,.98),[c,d]=pc(ys,.02,.98);cx=(a+b)/2;cy=(c+d)/2;
      ext=min(640/pc(xs.map((X,i)=>abs((X-cx)*ct-(ys[i]-cy)*st)),.97)[0],390/pc(xs.map((X,i)=>abs((X-cx)*st+(ys[i]-cy)*ct)),.97)[0]);
    }else ext=420/pc(xs.map((X,i)=>hypot(X,ys[i])),.97)[0];
    const K=ext*v.zoom/100*sa,x0=W/2+pick(-110,110),y0=H/2+pick(-25,25),RX=[],RY=[];
    for(let k=0;k<n;k++){RX[k]=cos(tl+k*T/n)*K;RY[k]=sin(tl+k*T/n)*K}
    // colour index: stretched, then mostly equalised so each flame spans the palette
    const [c0,c1]=pc(cs,.04,.96),cr=1/(c1-c0+1e-6),cq=cs.slice().sort();
    const CL=Float32Array.from({length:257},(_,i)=>{const c=c0+i/256/cr;let a=0,b=NF;while(a<b){const m=(a+b)>>1;if(cq[m]<c)a=m+1;else b=m}return mix(i/256,a/NF,.7)});
    const hue=c=>CL[round(256*sat((c-c0)*cr))];
    // accumulate, with rotated copies for symmetry; unpack, and sum 8-unit cells for the glow
    const spp=s>1?2.6:3.3/max(1,3*s)**.95,NI=round(spp*w*h/n),cz=max(1,round(8*sa)),gw=ceil(w/cz),gh=ceil(h/cz),G=new Float32Array(2*gw*gh);
    PL={RX,RY,X0:x0*sa,Y0:y0*sa,cx,cy};for(let d=0;d<NI;d+=4096)run(min(4096,NI-d));PL=null;
    let ax=w,bx=-1,ay=-1,by=0;
    const B=new Float32Array(2*w*h),B2=new Float32Array(2*w*h);
    for(let y=0,k=0;y<h;y++){const row=2*gw*floor(y/cz);for(let x=0;x<w;x++,k++){const m=M[k];if(m){const q=row+2*floor(x/cz),hc=m>>>20,c=(m&1048575)/255;B[2*k]=hc;B[2*k+1]=c;G[q]+=hc;G[q+1]+=c;if(x<ax)ax=x;if(x>bx)bx=x;if(ay<0)ay=y;by=y}}}
    // box blur over a box of rows, streaming through a ring of horizontally blurred rows, so it can work in place
    const blur=(src,dst,w,r,x0,y0,x1,y1)=>{
      const L=x1-x0,n=2*L+2,q=1/(2*r+1),K=2*r+2,A=new Float64Array(n),RB=new Float32Array(K*n);
      const hz=y=>{
        const o=2*(max(y0,min(y1,y))*w+x0),z=(y-y0+K)%K*n;let a=0,b=0;
        for(let i=-r;i<=r;i++){const k=o+2*max(0,min(L,i));a+=src[k];b+=src[k+1]}
        for(let i=0;i<=L;i++){const p1=o+2*min(L,i+r+1),p0=o+2*max(0,i-r);RB[z+2*i]=a*q;RB[z+2*i+1]=b*q;a+=src[p1]-src[p0];b+=src[p1+1]-src[p0+1]}
        return z;
      };
      for(let y=y0-r;y<=y0+r;y++){const z=hz(y);for(let j=0;j<n;j++)A[j]+=RB[z+j]}
      for(let y=y0;y<=y1;y++){
        const o=2*(y*w+x0),z0=(y-r-y0+K)%K*n,z1=y<y1?hz(y+r+1):z0;
        for(let j=0;j<n;j++){dst[o+j]=A[j]*q;A[j]+=RB[z1+j]-RB[z0+j]}
      }
      return dst;
    };
    // density estimation: where samples are sparse a small, then a wide, blur stands in
    const r=max(1,round(1.5*sa)),r2=max(1,round(3*sa)),mg=2*r+r2+1;
    ax=max(0,ax-mg);bx=min(w-1,bx+mg);ay=max(0,ay-mg);by=min(h-1,by+mg);
    if(bx>ax){blur(blur(B,B,w,r,ax,ay,bx,by),B,w,r,ax,ay,bx,by);blur(B,B2,w,r2,ax,ay,bx,by)}
    let s1=0,s2=0;for(let i=0;i<G.length;i+=2){s1+=G[i];s2+=G[i]*G[i]}
    const tc=s2/(s1||1),ex=v.exposure/100,hi=rgb(p[4]);
    // glow: the cell grid, blurred, under the flame
    const Gb=[0,0,0].reduce(a=>blur(a,a,gw,2,0,0,gw-1,gh-1),G),gl=offscreen(gw,gh),gi=gl.getContext('2d').createImageData(gw,gh),glow=v.glow?.9:.6;
    for(let i=0,j=0;i<gw*gh;i++,j+=4){
      const d=Gb[2*i];if(d<=0)continue;
      const col=rgbRamp[round(512*(.25+.6*hue(Gb[2*i+1]/d)))];
      gi.data[j]=col[0];gi.data[j+1]=col[1];gi.data[j+2]=col[2];gi.data[j+3]=255*sat((1-exp(-3*d/tc))*ex*glow);
    }
    gl.getContext('2d').putImageData(gi,0,0);
    // the flame: log density with gamma (a soft toe keeps stray points dark), coloured by each point's history, hot cores toward p[4]
    const fl=offscreen(w,h),img=fl.getContext('2d').createImageData(w,h),data=img.data,E=5.5,LQ=log(1+8*E),EX=E*ex*cz*cz/tc;
    // tone table on sqrt(density)
    const g1=1/v.gamma,NL=8192,Q=NL/sqrt((1+8*E)**2-1),HT=new Float32Array(NL+1),AL=new Uint8Array(NL+1),PR=new Uint8Array(771),c8=256*cr,D=new Uint32Array(data.buffer),[h0,h1,h2]=hi;
    for(let i=0;i<=NL;i++){const u=log(1+(i/Q)**2)/LQ,b=u<.1?(u/.1)**2*pow(.1,g1):pow(u,g1);HT[i]=.85*smooth(sat((b-.55)/.5));AL[i]=round(255*sat(1.05*b))}
    for(let i=0;i<257;i++)PR.set(rgbRamp[round(512*(.38+.48*CL[i]))],3*i);
    for(let y=ay;y<=by;y++)for(let k=y*w+ax;k<=y*w+bx;k++){
      const i2=2*k,b2=B2[i2];if(!b2)continue;
      const lb=B[i2],m=M[k],raw=m>>>20;let u=(lb-.5)*.4,e=(raw-2)*.1;u=u<0?0:u>1?1:u*u*(3-2*u);e=e<0?0:e>1?1:e*e*(3-2*e);
      const re=raw*e,bm=b2+(lb-b2)*u,d=bm>re?bm:re;if(d<1e-4)continue;
      let c=(((re>bm?(m&1048575)/255/raw:(B2[i2+1]+(B[i2+1]-B2[i2+1])*u)/bm)-c0)*c8+.5)|0,l=(Q*sqrt(d*EX)+.5)|0;
      c=3*(c<0?0:c>256?256:c);if(l>NL)l=NL;const ht=HT[l],r=PR[c],g=PR[c+1],bl=PR[c+2];
      D[k]=(r+(h0-r)*ht)|(g+(h1-g)*ht)<<8|(bl+(h2-bl)*ht)<<16|AL[l]<<24;
    }
    fl.getContext('2d').putImageData(img,0,0);
    rect(radial(x0,y0,1150,shade(.14),p[0]));C.drawImage(gl,0,0,gw*cz/sa,gh*cz/sa);C.imageSmoothingQuality='high';
    C.drawImage(fl,0,0,W,H);
    // soft glow: a blurred copy screened over the top (multiplied on light grounds)
    if(v.glow){
      const b=offscreen(ceil(w/8),ceil(h/8)),bc=b.getContext('2d');bc.imageSmoothingQuality='high';bc.drawImage(fl,0,0,b.width,b.height);
      C.globalCompositeOperation=rgb(p[0]).reduce((a,b)=>a+b)<430?'screen':'multiply';C.globalAlpha=.7;C.drawImage(b,0,0,W,H);C.globalAlpha=1;C.globalCompositeOperation='source-over';
    }
  }
