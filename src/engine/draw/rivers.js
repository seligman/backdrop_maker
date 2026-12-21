  function rivers(){
    const GW=480,GH=270,N=GW*GH,cell=4,r=random(14),fs=mix(.006,.016,r())*v.relief/100;
    const ta=v.flow*rad,tx=cos(ta),ty=sin(ta),tilt=mix(.6,.9,r()),ox=r()*60,oy=r()*60;
    const thr=mix(260,28,v.branches/100),wmul=v.width/100;
    const h=new Float32Array(N);
    for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
      const x=i*fs+ox,y=j*fs+oy;
      let z=fbm(x,y,6,.55)*2.2;
      const rg=1-abs(noise(x*.6+9,y*.6+4));z+=rg*rg*.35;
      z+=((i/GW-.5)*tx+(j/GH-.5)*ty)*tilt;
      h[i+j*GW]=z;
    }
    const key=new Float32Array(N+1),idx=new Int32Array(N+1);let hs=0;
    const push=(k,q)=>{let c=++hs;while(c>1){const u=c>>1;if(key[u]<=k)break;key[c]=key[u];idx[c]=idx[u];c=u}key[c]=k;idx[c]=q};
    const pop=()=>{const rv=idx[1],k=key[hs],q=idx[hs--];let c=1;for(;;){let l=c*2;if(l>hs)break;if(l<hs&&key[l+1]<key[l])l++;if(key[l]>=k)break;key[c]=key[l];idx[c]=idx[l];c=l}key[c]=k;idx[c]=q;return rv};
    const seen=new Uint8Array(N),order=new Int32Array(N);let oc=0;
    for(let i=0;i<GW;i++)for(const j of [0,GH-1]){const k=i+j*GW;seen[k]=1;push(h[k],k)}
    for(let j=1;j<GH-1;j++)for(const i of [0,GW-1]){const k=i+j*GW;seen[k]=1;push(h[k],k)}
    const dxs=[1,-1,0,0,1,1,-1,-1],dys=[0,0,1,-1,1,-1,1,-1];
    const filled=new Float32Array(h);
    while(hs){
      const c=pop();order[oc++]=c;const ci=c%GW,cj=(c/GW)|0;
      for(let d=0;d<8;d++){
        const ni=ci+dxs[d],nj=cj+dys[d];if(ni<0||nj<0||ni>=GW||nj>=GH)continue;const n=ni+nj*GW;if(seen[n])continue;
        seen[n]=1;const ep=2e-5*(1+9*((Math.imul(n,2654435761)>>>0)/4294967296));if(filled[n]<filled[c]+ep)filled[n]=filled[c]+ep;push(filled[n],n);
      }
    }
    const rec=new Int32Array(N).fill(-1);
    for(let k=0;k<N;k++){
      const ci=k%GW,cj=(k/GW)|0;if(ci===0||cj===0||ci===GW-1||cj===GH-1)continue;
      let best=0,bi=-1;
      for(let d=0;d<8;d++){const n=ci+dxs[d]+(cj+dys[d])*GW,sl=(filled[k]-filled[n])/(d<4?1:1.4142);if(sl>best){best=sl;bi=n}}
      rec[k]=bi;
    }
    const A=new Float32Array(N).fill(1);
    for(let q=N-1;q>=0;q--){const c=order[q],rr=rec[c];if(rr>=0)A[rr]+=A[c]}
    const rel=new Float32Array(N);
    for(let k=0;k<N;k++)rel[k]=h[k]-.045*Math.log(A[k]);
    const sm=new Float32Array(rel);
    for(let pass=0;pass<3;pass++){
      const t2=new Float32Array(sm);
      for(let j=1;j<GH-1;j++)for(let i=1;i<GW-1;i++){const k=i+j*GW;sm[k]=(t2[k]*4+t2[k-1]+t2[k+1]+t2[k-GW]+t2[k+GW]+t2[k-GW-1]+t2[k-GW+1]+t2[k+GW-1]+t2[k+GW+1])/12}
    }
    const shd=new Float32Array(N);
    for(let j=1;j<GH-1;j++)for(let i=1;i<GW-1;i++){const k=i+j*GW;shd[k]=(-(sm[k+1]-sm[k-1])-(sm[k+GW]-sm[k-GW]))*.9}
    for(let i=0;i<GW;i++){shd[i]=shd[i+GW];shd[i+(GH-1)*GW]=shd[i+(GH-2)*GW]}
    for(let j=0;j<GH;j++){shd[j*GW]=shd[j*GW+1];shd[j*GW+GW-1]=shd[j*GW+GW-2]}
    const lit=v.relief_shade?1:0;
    field((x,y)=>{
      const gx=max(0,min(GW-1.001,x/cell-.5)),gy=max(0,min(GH-1.001,y/cell-.5)),i=gx|0,j=gy|0,fx=gx-i,fy=gy-j,b=j*GW+i;
      const sh=mix(mix(shd[b],shd[b+1],fx),mix(shd[b+GW],shd[b+GW+1],fx),fy);
      const e=mix(mix(h[b],h[b+1],fx),mix(h[b+GW],h[b+GW+1],fx),fy);
      return .2+.14*sat(e*.5+.5)+sh*.6*lit;
    });
    // river nodes, positions smoothed along the flow so the lines curve like water
    const jr=random(5),px=new Float32Array(N),py=new Float32Array(N);
    for(let k=0;k<N;k++){px[k]=((k%GW)+.5+(jr()-.5)*1.1)*cell;py[k]=(((k/GW)|0)+.5+(jr()-.5)*1.1)*cell}
    const list=[];
    for(let k=0;k<N;k++)if(A[k]>thr&&rec[k]>=0)list.push(k);
    for(let pass=0;pass<3;pass++){
      const nx=new Float32Array(px),ny=new Float32Array(py);
      for(const k of list){const q=rec[k];if(A[q]>thr&&rec[q]>=0){nx[k]=px[k]*.5+px[q]*.25+px[k]*.25;ny[k]=py[k]*.5+py[q]*.25+py[k]*.25}}
      for(const k of list){const q=rec[k];if(A[q]>thr&&rec[q]>=0){nx[k]=.5*px[k]+.25*px[q]+.25*(nx[k]);ny[k]=.5*py[k]+.25*py[q]+.25*(ny[k])}}
      px.set(nx);py.set(ny);
    }
    list.sort((a,b)=>A[a]-A[b]);
    for(const pass of [0,1]){
      for(const k of list){
        const q=rec[k],w=(.5+.42*pow(A[k],.4))*(pass?.5:1.5)*wmul;
        C.beginPath();C.moveTo(px[k],py[k]);C.lineTo(px[q],py[q]);
        C.strokeStyle=pass?alpha(A[k]>600?p[4]:p[3],min(.95,.3+A[k]/250)):alpha(p[2],min(.22,.04+A[k]/900));C.lineWidth=w*(pass?1:1.4);C.stroke();
      }
    }
    rect(radial(W/2,H/2,1250,alpha(p[0],0),alpha(p[0],.45)));
  }
