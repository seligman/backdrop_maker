  function watercolor(){
    const dark=rgb(p[0]).reduce((a,b)=>a+b)<430,G=rgb(p[0]),soft=v.bleed*.01,ng=v.layers,n=v.washes,gs=r=>(r()+r()+r()+r()-2)*1.73;
    // pigment densities add up, one pigment per channel (C: three, C2: the fourth); colour is Beer-Lambert per pixel
    const cw=canvas.width,ch=canvas.height,N=cw*ch,C2=offscreen(cw,ch).getContext('2d',{alpha:false}),U=.0047;
    C2.setTransform(s,0,0,s,0,0);C2.fillStyle='#000';C2.fillRect(0,0,W,H);rect('#000');
    const K=(dark?[p[4],p[3],p[2],p[3]]:[p[1],p[2],p[3],p[4]]).map(c=>{
      const k=rgb(c).map((x,i)=>-Math.log(min(1,max(.03,dark?(256-x)/(256-G[i]):(x+1)/(G[i]+1))))),l=max(.03,.3*k[0]+.59*k[1]+.11*k[2]);
      return k.map(x=>x*U/l);
    });
    const curve=(g,q)=>{
      const m=q.length;let z=q[m-1];g.beginPath();g.moveTo((z[0]+q[0][0])/2,(z[1]+q[0][1])/2);
      for(let i=0;i<m;i++){const a=q[i],b=q[(i+1)%m];g.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)}
    };
    const lay=(k,q,a)=>{
      if(dark&&k>2)k=1;const g=k>2?C2:C;g.globalCompositeOperation='lighter';
      g.fillStyle='rgba('+(k%3?k-1?'0,0,255':'0,255,0':'255,0,0')+','+a+')';curve(g,q);g.fill();
    };
    const sub=(q,dp,k,r)=>{
      for(let d=0;d<dp;d++){
        const o=[],m=q.length;
        for(let i=0;i<m;i++){const a=q[i],b=q[(i+1)%m],X=b[0]-a[0],Y=b[1]-a[1],g=gs(r)*k*.65**d;o.push(a,[(a[0]+b[0])/2-Y*g,(a[1]+b[1])/2+X*g])}
        q=o;
      }
      return q;
    };
    const shape=(r0,x,y,r,e,o)=>sub(Array.from({length:12},(_,i)=>{const a=i*T/12,l=r*(1+.36*(r0()-.5));return [cos(a)*l*e,sin(a)*l/e]}),4,.2,r0)
      .map(([X,Y])=>[x+X*cos(o)-Y*sin(o),y+X*sin(o)+Y*cos(o)]);
    const glaze=(rs,b,pk,L,cov,amp,bias,bd,mul=1,gd)=>{
      const m=b.length,nx=[],ny=[],vr=[];
      for(let i=0;i<m;i++){
        const P0=b[(i+m-1)%m],P1=b[(i+1)%m],X=P1[0]-P0[0],Y=P1[1]-P0[1],l=hypot(X,Y)||1;
        nx.push(Y/l);ny.push(-X/l);vr.push(1+bias*max(0,cos(i*T/m-bd))**2);
      }
      const tot=-Math.log(1-min(.8,cov*mul*(gd?1.25:1)))/U;L=min(L,max(4,round(tot/1.6)));let wv;
      if(gd){
        const cx=b.reduce((t,z)=>t+z[0],0)/m,cy=b.reduce((t,z)=>t+z[1],0)/m,gl=hypot(gd[0],gd[1]),pr=b.map(([x,y])=>((x-cx)*gd[0]+(y-cy)*gd[1])/gl),M=max(...pr.map(abs));
        wv=pr.map(z=>smooth(sat(.5-.6*z/M)));
      }
      for(let l=0;l<L;l++){
        const f1=rs()*T,f2=rs()*T,f3=rs()*T,g0=gs(rs)*.3;
        const q=b.map(([x,y],i)=>{const t=i*T/m,w=amp*vr[i]*(.5*sin(2*t+f1)+.35*sin(3*t+f2)+.25*sin(5*t+f3)+g0);return [x+nx[i]*w,y+ny[i]*w]});
        if(gd){const u=max(0,rs()*1.3-.3),w=gs(rs)*.25,X=(gd[0]*cos(w)-gd[1]*sin(w))*u,Y=(gd[0]*sin(w)+gd[1]*cos(w))*u;q.forEach((z,i)=>{z[0]+=X*wv[i];z[1]+=Y*wv[i]})}
        lay(pk,sub(q,1,mix(.01,.06,soft),rs),tot/L/255);
      }
    };
    const bloom=(rs,x,y,r,pk)=>{
      let pts=Array.from({length:14},(_,i)=>{const a=i*T/14,l=r*(1+.5*(rs()-.5));return [x+cos(a)*l,y+sin(a)*l]});
      for(let d=0;d<5;d++)pts=sub(pts,1,.3*.85**d,rs);
      const ring=k=>pts.map(([X,Y])=>[x+(X-x)*k,y+(Y-y)*k]);
      lay(pk,ring(1.04),14/255);
      for(const g of [C,C2]){
        g.globalCompositeOperation='multiply';g.fillStyle=stops(g.createRadialGradient(x,y,0,x,y,r*1.2),['rgba(0,0,0,.45)',[.55,'rgba(0,0,0,.3)'],'rgba(0,0,0,.12)']);
        curve(g,pts);g.fill();
      }
    };
    const mode=R(),S=[];
    if(mode<.45){
      const fx=pick(.3,.7)*W,fy=pick(.38,.62)*H,th=pick(-.6,.6)+(R()<.5?P:0);
      S.push([fx-cos(th)*260,fy-sin(th)*260,th,fx<W/2===cos(th)>0?1300:1050,pick(-.8,.8),1]);
    }else if(mode<.75){
      const f=R()<.5,ox=pick(0,.16)*W,oy=pick(0,.2)*H,a=Math.atan2(H/2-oy,W/2-ox)+pick(-.35,.35);
      S.push([ox,f?H-oy:oy,f?-a:a,pick(650,850),pick(-.6,.6),1.15],[W-ox,f?oy:H-oy,f?P-a:P+a,pick(500,700),pick(-.6,.6),.9]);
    }else{
      const fx=pick(.36,.64)*W,fy=pick(.42,.58)*H,a=pick(-.6,.6);
      for(let k=0;k<2;k++)S.push([fx,fy,a+k*P+pick(-.3,.3),pick(500,700),pick(-.7,.7),.95]);
    }
    const pos=(q,t)=>{const a=t*q[3],c=q[4]*t*t*q[3]*.26;return [q[0]+cos(q[2])*a-sin(q[2])*c,q[1]+sin(q[2])*a+cos(q[2])*c]};
    const list=[],p0=floor(R()*7),ns=S.length;
    for(let i=0;i<n;i++){
      const q=S[i%ns],m=floor(i/ns),t=(m+R()*.8)/Math.ceil(n/ns),[x,y]=pos(q,t),w=gs(R)*.42*(1-t*.5);
      list.push({x:x-sin(q[2])*w*300,y:y+cos(q[2])*w*300,r:mix(300,85,t**.7)*q[5]*pick(.8,1.2)*(7/n)**.4,t,th:q[2],c:[2,1,2,0,1,2,3][(i+p0)%7]});
    }
    list.sort((a,b)=>b.r-a.r);
    S.forEach((q,k)=>{
      const rs=random(290+k),[x,y]=pos(q,.3);
      glaze(rs,sub(shape(rs,x,y,420*q[5]*q[3]/1300+150,1.7,q[2]),1,.05,rs),1,16,.09,60*(.4+soft),2+soft*3,rs()*T);
    });
    list.forEach((q,j)=>{
      const rs=random(300+j),pc=q.c;
      const e=mix(1.1,1.9,rs()),o=q.th+gs(rs)*.35,amp=q.r*mix(.015,.13,soft),bias=soft*4*rs(),bd=rs()*T;
      const ga=rs()*T,gx=cos(ga)*q.r*e,gy=sin(ga)*q.r*e;let b0;
      for(let k=0;k<ng;k++){
        const kk=k/ng,vg=k==1&&rs()<.55,sh=q.r*.4*kk,ang=rs()*T,pk=vg?(pc+2)%3:k&&rs()<.4?min(3,pc+1):pc;
        const b=vg?b0:shape(rs,q.x+cos(ang)*sh,q.y+sin(ang)*sh,q.r*(1-.35*kk),e,o+gs(rs)*.3*kk);
        if(!k)b0=b;
        glaze(rs,b,pk,k?14:20,.17*min(1,(6/n)**.3),amp*(1-.4*kk),bias,bd,k?vg?.8:.9/ng:1,vg?[-gx*.6,-gy*.6]:[gx*.6,gy*.6]);
      }
      if(v.blooms&&j<2&&q.r>150){const a=rs()*T,d=q.r*mix(.1,.4,rs());bloom(rs,q.x+cos(a)*d,q.y+sin(a)*d,q.r*mix(.35,.6,rs()),pc)}
    });
    const sp=random(97);
    for(let i=0;i<45;i++){
      const t=sp(),[x,y]=pos(S[i%ns],t),a=sp()*T,d=(60+sp()**2*320)*(1-t*.4),r=1.6+sp()**3*7;
      lay(floor(sp()*3),regular(x+cos(a)*d,y+sin(a)*d,r,12),.12+.1*sp());
    }
    C.globalCompositeOperation='source-over';
    const img=C.getImageData(0,0,cw,ch),D=img.data,D2=C2.getImageData(0,0,cw,ch).data,k=1/s;
    const A=new Float32Array(N),E=new Float32Array(N),rb=max(1,round(6*s));
    const blur=(d,r,nc)=>{
      const L=cw*4,n=2*r+1,row=new Float32Array(L),ring=new Uint8Array(L*(r+1)),acc=new Float32Array(L);
      for(let j=0;j<ch;j++){
        const o=j*L;row.set(d.subarray(o,o+L));
        for(let c=0;c<nc;c++){let a=0;for(let i=-r;i<=r;i++)a+=row[max(0,i)*4+c];for(let i=0;i<cw;i++){d[o+i*4+c]=a/n;a+=row[min(cw-1,i+r+1)*4+c]-row[max(0,i-r)*4+c]}}
      }
      for(let k=-r;k<=r;k++){const o=min(ch-1,max(0,k))*L;for(let x=0;x<L;x++)acc[x]+=d[o+x]}
      for(let j=0;j<ch;j++){
        const o=j*L,a2=min(ch-1,j+r+1)*L,s2=(max(0,j-r)%(r+1))*L;ring.set(d.subarray(o,o+L),(j%(r+1))*L);
        for(let x=0;x<L;x++){d[o+x]=acc[x]/n;acc[x]+=d[a2+x]-ring[s2+x]}
      }
    };
    const rr=floor(1.2*s);if(rr){blur(D,rr,3);if(!dark)blur(D2,rr,1)}
    for(let i=0,o=0;i<N;i++,o+=4)A[i]=(D[o]+D[o+1]+D[o+2]+D2[o])/240;
    // box blur of A into E: each row is blurred across, then the column sums slide down a ring of the 2*rb+2 rows in play
    const nb=2*rb+1,RW=nb+1,rowbuf=new Float32Array(RW*cw),cs=new Float64Array(cw);let nr=0;
    const across=j=>{
      const o=j*cw,q=j%RW*cw;let acc=0;
      for(let i=-rb;i<=rb;i++)acc+=A[o+min(cw-1,max(0,i))];
      for(let i=0;i<cw;i++){rowbuf[q+i]=acc/nb;acc+=A[o+min(cw-1,i+rb+1)]-A[o+max(0,i-rb)]}
    };
    for(let i=-rb;i<=rb;i++){const j=min(ch-1,max(0,i));while(nr<=j)across(nr++);const q=j%RW*cw;for(let c=0;c<cw;c++)cs[c]+=rowbuf[q+c]}
    for(let j=0;j<ch;j++){
      const o=j*cw,a2=min(ch-1,j+rb+1),s2=max(0,j-rb);
      while(nr<=a2)across(nr++);
      const qa=a2%RW*cw,qs=s2%RW*cw;
      for(let c=0;c<cw;c++){E[o+c]=cs[c]/nb;cs[c]+=rowbuf[qa+c]-rowbuf[qs+c]}
    }
    const band=u=>sat((u*s-1.5)/1.5),m1=band(8.3),m2=band(3.2),m3=band(2.6),pa=v.paper*.01,gr=v.granulation*.01,hp=new Float32Array(cw);
    const [k0,k1,k2,k3]=K,Z=G.map(g=>dark?g-255:g),Y=dark?255:0;
    for(let j=0,i=0,o=0;j<ch;j++){
      const y=(j+.5)*k;let hl=0;
      for(let c=0;c<cw;c++,i++,o+=4){
        const x=(c+.5)*k,h=m1*.7*noise(x*.12,y*.12)+(m2?m2*.3*noise(x*.31,y*.31):0),rel=c&&j?(2*h-hl-hp[c])*s:0,a=A[i],lt=1+pa*.5*rel;
        hl=hp[c]=h;
        if(a>.004){
          const f=max(.5,1+2.1*(a-E[i])/(a+.04))*(1+.16*noise(x*.011,y*.011+30))*(1+gr*(.15*noise(x*.05+y*.03+5,y*.05-x*.03)+.1*m1*noise(x*.1-y*.07,y*.1+x*.07+7)-.3*h+(m3?.3*m3*noise(x*.38+9,y*.38):0)));
          const q0=D[o]*f,q1=D[o+1]*f,q2=D[o+2]*f,q3=D2[o]*f;
          D[o]=(Y+Z[0]*exp(-q0*k0[0]-q1*k1[0]-q2*k2[0]-q3*k3[0]))*lt;
          D[o+1]=(Y+Z[1]*exp(-q0*k0[1]-q1*k1[1]-q2*k2[1]-q3*k3[1]))*lt;
          D[o+2]=(Y+Z[2]*exp(-q0*k0[2]-q1*k1[2]-q2*k2[2]-q3*k3[2]))*lt;
        }else{D[o]=G[0]*lt;D[o+1]=G[1]*lt;D[o+2]=G[2]*lt}
      }
    }
    C.putImageData(img,0,0);
  }
