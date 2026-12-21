  function lyapunov(){
    // Exponent grid at a fixed 640 x 360 (the window is the best of 22 seeded candidates), with its most sharply bent
    // cells, and the cells their ridges run on into, worked out again three times as fine, so ridges, close pairs of
    // them and lace keep their shape at any size.
    // The relief is the change in the exponent one grid cell each way, taken from the smooth exponent at every pixel.
    const seqs=['AB','AABAB','ABBAB','BBAAB','BBBBBBAAAAAA','ABABB'],rr=random(23);
    const sIdx=v.seq>0?v.seq-1:floor(rr()*seqs.length),seq=[...seqs[sIdx]].map(ch=>ch==='A'?1:0),n=seq.length;
    const zoom=v.zoom/100,dark=v.chaos/100,relief=v.relief/100,LW=640,LH=360,Log=Math.log;
    // the sequence unrolled: 40 steps to settle, the 100 steps averaged, then up to 4n more to find the period
    const sq=new Uint8Array(140+4*n);for(let k=0;k<sq.length;k++)sq[k]=seq[(k<40?k:k-40)%n];
    // Four points at once, (A0, B0) to (A3, B3), from x = .5: the exponent of each times 100 into S, where x ends into X.
    // Their chains of multiplications overlap, and each log is of a product of 20 factors. Every grid uses this one
    // small function, which keeps WebKit fast from the first paints.
    const S=[0,0,0,0],X=[0,0,0,0];
    const four=(A0,A1,A2,A3,B0,B1,B2,B3)=>{
      let x0=.5,x1=.5,x2=.5,x3=.5,s0=0,s1=0,s2=0,s3=0;
      for(let k=0;k<40;k++){const q=sq[k];x0=(q?A0:B0)*x0*(1-x0);x1=(q?A1:B1)*x1*(1-x1);x2=(q?A2:B2)*x2*(1-x2);x3=(q?A3:B3)*x3*(1-x3)}
      for(let k=40;k<140;){
        let p0=1,p1=1,p2=1,p3=1;
        for(const e=k+20;k<e;k++){
          const q=sq[k];let r,d;
          r=q?A0:B0;d=abs(r*(1-2*x0));p0*=d>1e-9?d:1e-9;x0=r*x0*(1-x0);
          r=q?A1:B1;d=abs(r*(1-2*x1));p1*=d>1e-9?d:1e-9;x1=r*x1*(1-x1);
          r=q?A2:B2;d=abs(r*(1-2*x2));p2*=d>1e-9?d:1e-9;x2=r*x2*(1-x2);
          r=q?A3:B3;d=abs(r*(1-2*x3));p3*=d>1e-9?d:1e-9;x3=r*x3*(1-x3);
        }
        s0+=Log(p0);s1+=Log(p1);s2+=Log(p2);s3+=Log(p3);
      }
      S[0]=s0;S[1]=s1;S[2]=s2;S[3]=s3;X[0]=x0;X[1]=x1;X[2]=x2;X[3]=x3;
    };
    // exponents of a (gw+1) x (gh+1) grid into out
    const calc=(a0,b0,wa,wb,gw,gh,out)=>{
      const As=new Float64Array(gw+4);
      for(let i=0;i<gw+4;i++)As[i]=min(3.999,a0+wa*i/gw);
      for(let j=0,o=0;j<=gh;j++){
        const B=min(3.999,b0+wb*j/gh);
        for(let i=0;i<=gw;i+=4){
          four(As[i],As[i+1],As[i+2],As[i+3],B,B,B,B);
          for(let m=0;m<4&&i+m<=gw;m++,o++){const l=S[m]/100;out[o]=!(l>-6)?-6:l>0?0:l}
        }
      }
    };
    // The same for a list of m points (PA, PB), with each point's multiplier over its period (n, 2n or 4n steps, found
    // by x coming back within 1e-6) into lam and the period into per (0 when it has not settled).
    const calcList=(PA,PB,m,out,lam,per)=>{
      // its multiplier over the period, if it has one
      const period=(c,l,x0)=>{
        const A=PA[c],B=PB[c];let x=x0,L=1,P=0;
        if(l<-.02)for(let s=1;s<=4*n;s++){
          const r=sq[139+s]?A:B;L*=r*(1-2*x);x=r*x*(1-x);
          if((s===n||s===2*n||s===4*n)&&abs(x-x0)<1e-6){P=s;break}
        }
        lam[c]=P?L:0;per[c]=P;
      };
      for(let o=0;o<m;o+=4){
        const o1=min(m-1,o+1),o2=min(m-1,o+2),o3=min(m-1,o+3);
        four(PA[o],PA[o1],PA[o2],PA[o3],PB[o],PB[o1],PB[o2],PB[o3]);
        for(let c=0;c<4&&o+c<m;c++){const l=S[c]/100;out[o+c]=!(l>-6)?-6:l>0?0:l;period(o+c,l,X[c])}
      }
    };
    let best=null,bs=-1,bq=null;
    for(let t=0;t<22;t++){
      const ca=2.5+1.0*rr(),cb=2.5+1.2*rr(),wa=1.6,wb=.9,q=new Float32Array(65*37);
      calc(ca-wa/2,cb-wb/2,wa,wb,64,36,q);
      let st=0,ge=0,fl=0;
      for(let j=0;j<36;j++)for(let i=0;i<64;i++){const k=j*65+i,s0=q[k]<-.03;if(s0)st++;if(s0!==(q[k+1]<-.03))fl++;if(s0!==(q[k+65]<-.03))fl++;ge+=Math.min(.3,abs(q[k+1]-q[k]))+Math.min(.3,abs(q[k+65]-q[k]))}
      const fr=st/2304,sc=(ge/2304-1.2*fl/4608)*(1-1.4*abs(fr-.58))*(.35+1.3*rr());
      if(sc>bs||!best){bs=sc;best=[ca,cb];bq=q}
    }
    // zooming heads for the busiest spot of the chosen window, so a close view keeps its detail
    let fx0=32,fy0=18,fb=-1;
    for(let j=4;j<32;j++)for(let i=6;i<58;i++){
      let e=0;for(let dj=-3;dj<=3;dj++)for(let di=-4;di<=4;di++){const k=(j+dj)*65+i+di;e+=Math.min(.3,abs(bq[k+1]-bq[k]))+Math.min(.3,abs(bq[k+65]-bq[k]))}
      if(e>fb){fb=e;fx0=i;fy0=j}
    }
    const zk=Math.min(1,(zoom-1)*1.5),ccA=mix(best[0],best[0]-1.6/2+1.6*fx0/64,zk),ccB=mix(best[1],best[1]-.9/2+.9*fy0/36,zk);
    const NW=LW+1,NH=LH+1,G=new Float32Array(NW*NH);
    const wa=1.6/zoom,wb=.9/zoom,a0=ccA-wa/2,b0=ccB-wb/2;
    calc(a0,b0,wa,wb,LW,LH,G);
    // Where the exponent bends sharply (ridges, lace, the edges of the bright zones), a cell is worked out again on a
    // grid three times as fine: the sharpest bends (over .03) first, up to 16% of the cells (a page background has
    // none). Then, up to 16 times over, a cell beside a fine block is worked out too where a ridge runs into it from
    // the block (the multiplier changes sign along their shared edge) or a sharp bend crosses that edge, up to 3%
    // more, so ridges and lace stay fine along their length instead of breaking into dashes. Which cells are fine
    // depends only on the window, so the picture is the same at every size.
    const R=3,R1=4,RR=16,NC=LW*LH,blk=new Int32Array(NC).fill(-1),CAP=state.page?0:.16;
    const flag=()=>{
      const bend=new Float32Array(NC),hist=new Int32Array(64),E=new Float64Array(NW*NH);
      // the second difference, across plus down, at each inner grid point (0 on the grid's edge)
      const erow=j=>{for(let p=j*NW+1,e=p+LW-1;p<e;p++){const g=2*G[p];E[p]=abs(G[p+1]+G[p-1]-g)+abs(G[p+NW]+G[p-NW]-g)}};
      for(let j=1;j<LH;j++)erow(j);
      const brow=j=>{ // a cell's bend: the largest of them at its corners
        for(let i=0,c=j*LW,o=j*NW;i<LW;i++,c++,o++){
          let d=E[o];if(E[o+1]>d)d=E[o+1];if(E[o+NW]>d)d=E[o+NW];if(E[o+NW+1]>d)d=E[o+NW+1];
          bend[c]=d;if(d>.03)hist[min(63,floor(Log(d/.03)*8))]++;
        }
      };
      for(let j=0;j<LH;j++)brow(j);
      let th=.03,cnt=0;for(let b=63;b>=0;b--){if(cnt+hist[b]>CAP*NC){th=.03*Math.exp((b+1)/8);break}cnt+=hist[b]}
      let nf=0;for(let c=0;c<NC;c++)if(bend[c]>th)blk[c]=nf++;
      return nf;
    };
    let nf=CAP>0?flag():0;
    // fine points (RR a block, its edges shared with its neighbours): FG exponent, FL multiplier, FP period, FR the
    // rest of the exponent (none when the period divides 100); per fine cell FM, 1 where it may interpolate the
    // multiplier (a ridge crosses it, or it shares a period and the multiplier there is nearer a straight line than
    // a geometric one; where the point after the next has another period, it changes by less than 8 times), and per
    // fine point FWt, the weight for that: 1 only where every fine cell around it may, so the two ways blend without
    // a seam. bc is each block's cell.
    const NB=nf?min(NC,nf+floor(.03*NC)):0,bc=new Int32Array(NB);
    const FG=new Float32Array(NB*RR),FL=new Float64Array(NB*RR),FP=new Uint8Array(NB*RR),FR=new Float32Array(NB*RR);
    const FM=new Uint8Array(NB*9),FWt=new Float32Array(NB*RR);
    // per coarse cell beside a fine block: how its shared edges bend (a Coons patch), so the two meet without a seam
    const cix=new Int32Array(NC).fill(-1);let CO=null;
    // the fine points of blocks f0 to f1 - 1; a point on an edge shared with a block before it is that block's
    const points=(f0,f1)=>{
      const N=(f1-f0)*RR,PA=new Float64Array(N),PB=new Float64Array(N),PK=new Int32Array(N),AL=new Int32Array(2*N);let m=0,na=0;
      const one=b=>{
        const c=bc[b],i=c%LW,j=c/LW|0;
        const lb=i>0?blk[c-1]:-1,tb=j>0?blk[c-LW]:-1,rb=i<LW-1?blk[c+1]:-1,db=j<LH-1?blk[c+LW]:-1;
        for(let sy=0;sy<=R;sy++)for(let sx=0;sx<=R;sx++){
          const k=b*RR+sy*R1+sx;
          if(sx===0&&lb>=0&&lb<b){AL[na++]=k;AL[na++]=lb*RR+sy*R1+R;continue}
          if(sy===0&&tb>=0&&tb<b){AL[na++]=k;AL[na++]=tb*RR+R*R1+sx;continue}
          if(sx===R&&rb>=0&&rb<b){AL[na++]=k;AL[na++]=rb*RR+sy*R1;continue}
          if(sy===R&&db>=0&&db<b){AL[na++]=k;AL[na++]=db*RR+sx;continue}
          PA[m]=min(3.999,a0+wa*(R*i+sx)/(R*LW));PB[m]=min(3.999,b0+wb*(R*j+sy)/(R*LH));PK[m++]=k;
        }
      };
      for(let b=f0;b<f1;b++)one(b);
      const out=new Float32Array(m),lam=new Float64Array(m),per=new Uint8Array(m);calcList(PA,PB,m,out,lam,per);
      for(let k=0;k<m;k++){const q=PK[k],P=per[k];FG[q]=out[k];FL[q]=lam[k];FP[q]=P;if(P)FR[q]=out[k]-max(-6,Log(abs(lam[k])+1e-300)/P)}
      for(let k=0;k<na;k+=2){const a=AL[k],q=AL[k+1];FG[a]=FG[q];FL[a]=FL[q];FP[a]=FP[q];FR[a]=FR[q]}
    };
    // cells beside blocks f0 to f1 - 1 that a ridge runs into, or where the fine points along the shared edge bend by
    // more than .05 (the most first, while the budget lasts), made blocks from f1 on
    const SC=nf?new Float32Array(NC):null;
    const grow=(f0,f1)=>{
      const cand=[];
      const look=(b,n,k,st,g0,g1)=>{ // n the cell beside block b, k its first fine point on their edge, st the step
        if(blk[n]>=0)return;
        const e1=FG[k+st],e2=FG[k+2*st];let s=max(abs(g0-2*e1+e2),abs(e1-2*e2+g1));
        for(let t=0;t<R;t++){const p=k+t*st,P=FP[p];if(P&&FP[p+st]===P&&(FL[p]>0)!==(FL[p+st]>0))s=9}
        if(s>.05&&s>SC[n]){if(!SC[n])cand.push(n);SC[n]=s}
      };
      for(let b=f0;b<f1;b++){
        const c=bc[b],i=c%LW,j=c/LW|0,o=j*NW+i,k=b*RR;
        if(i>0)look(b,c-1,k,R1,G[o],G[o+NW]);
        if(i<LW-1)look(b,c+1,k+R,R1,G[o+1],G[o+NW+1]);
        if(j>0)look(b,c-LW,k,1,G[o],G[o+1]);
        if(j<LH-1)look(b,c+LW,k+R*R1,1,G[o+NW],G[o+NW+1]);
      }
      const room=NB-nf;let th=0;
      if(cand.length>room){const s=new Float32Array(cand.length);for(let q=0;q<cand.length;q++)s[q]=SC[cand[q]];s.sort();th=s[cand.length-room-1]}
      const add=new Int32Array(cand.length);let na=0;
      for(const c of cand){if(SC[c]>th)add[na++]=c;SC[c]=0}
      const A=add.subarray(0,na).sort();
      for(let q=0;q<na;q++){blk[A[q]]=nf;bc[nf++]=A[q]}
      return nf;
    };
    // is v2, one fine point on from v0 and v1, nearer the straight line through them than the geometric one (or across
    // a ridge from v1, which only a straight line reaches)?
    const lin=(v0,v1,v2)=>{
      const pl=2*v1-v0,pg=abs(v1*v1/v0),a2=abs(v2),al=abs(pl);
      return (v1>0)!==(v2>0)||(pl>0)===(v2>0)&&(al>a2?al/a2:a2/al)<=(pg>a2?pg/a2:a2/pg);
    };
    // per block: its fine cells' FM, and its corners, which are coarse points, set to the coarse grid's own exponent
    const cells=b=>{
      const c=bc[b],o=(c/LW|0)*NW+c%LW,k=b*RR;
      const fix=(q,g)=>{if(FP[q])FR[q]+=g-FG[q];FG[q]=g};
      fix(k,G[o]);fix(k+R,G[o+1]);fix(k+R*R1,G[o+NW]);fix(k+R*R1+R,G[o+NW+1]);
      for(let iy=0;iy<R;iy++)for(let ix=0;ix<R;ix++){
        const k=b*RR+iy*R1+ix,P=FP[k];
        let ok=P>0&&FP[k+1]===P&&FP[k+R1]===P&&FP[k+R1+1]===P;
        if(ok){
          const a=FL[k],q=FL[k+1],e=FL[k+R1],f=FL[k+R1+1];
          if((a>0)===(q>0)&&(a>0)===(e>0)&&(a>0)===(f>0)){
            // one sign: the fine point after the next, across and down, tells a straight multiplier from a geometric one
            const kx=ix<R-1?k+2:k-1,ky=iy<R-1?k+2*R1:k-R1;
            if(FP[kx]===P&&FP[ky]===P)ok=(ix<R-1?lin(a,q,FL[kx]):lin(q,a,FL[kx]))&&(iy<R-1?lin(a,e,FL[ky]):lin(e,a,FL[ky]));
            else ok=max(abs(a),abs(q),abs(e),abs(f))<8*min(abs(a),abs(q),abs(e),abs(f));
          }
        }
        if(ok)FM[b*9+iy*R+ix]=1;
      }
    };
    const fine=()=>{
      for(let c=0;c<NC;c++)if(blk[c]>=0)bc[blk[c]]=c;
      points(0,nf);
      for(let p=0,f0=0;p<16&&nf<NB;p++){const f1=nf;if(grow(f0,f1)===f1)break;points(f1,nf);f0=f1}
      for(let b=0;b<nf;b++)cells(b);
      // weights: 0 at the fine points of fine cells that may not, and on edges that meet a coarse cell or the
      // picture's edge; flagged on the whole fine lattice, so blocks that share a point agree
      const LF=R*LW+1,bad=new Uint8Array(LF*(R*LH+1));
      const mark=b=>{
        const c=bc[b],i=c%LW,j=c/LW|0,z=R*j*LF+R*i;
        for(let iy=0;iy<R;iy++)for(let ix=0;ix<R;ix++)if(!FM[b*9+iy*R+ix]){const y=z+iy*LF+ix;bad[y]=bad[y+1]=bad[y+LF]=bad[y+LF+1]=1}
        if(i===0||blk[c-1]<0)for(let s=0;s<=R;s++)bad[z+s*LF]=1;
        if(i===LW-1||blk[c+1]<0)for(let s=0;s<=R;s++)bad[z+s*LF+R]=1;
        if(j===0||blk[c-LW]<0)for(let s=0;s<=R;s++)bad[z+s]=1;
        if(j===LH-1||blk[c+LW]<0)for(let s=0;s<=R;s++)bad[z+R*LF+s]=1;
        if(i>0&&j>0&&blk[c-LW-1]<0)bad[z]=1;
        if(i<LW-1&&j>0&&blk[c-LW+1]<0)bad[z+R]=1;
        if(i>0&&j<LH-1&&blk[c+LW-1]<0)bad[z+R*LF]=1;
        if(i<LW-1&&j<LH-1&&blk[c+LW+1]<0)bad[z+R*LF+R]=1;
      };
      for(let b=0;b<nf;b++)mark(b);
      const wts=b=>{const c=bc[b],z=R*(c/LW|0)*LF+R*(c%LW);for(let sy=0;sy<=R;sy++)for(let sx=0;sx<=R;sx++)FWt[b*RR+sy*R1+sx]=bad[z+sy*LF+sx]?0:1};
      for(let b=0;b<nf;b++)wts(b);
      let nc=0;
      const side=c=>{const i=c%LW,j=c/LW|0;return blk[c]<0&&((j>0&&blk[c-LW]>=0)||(j<LH-1&&blk[c+LW]>=0)||(i>0&&blk[c-1]>=0)||(i<LW-1&&blk[c+1]>=0))};
      for(let c=0;c<NC;c++)if(side(c))cix[c]=8*nc++;
      CO=new Float32Array(8*nc);
      const coons=c=>{
        const i=c%LW,j=c/LW|0,e=cix[c],o=j*NW+i,g00=G[o],g10=G[o+1],g01=G[o+NW],g11=G[o+NW+1];
        const T=j>0?blk[c-LW]:-1,B=j<LH-1?blk[c+LW]:-1,L=i>0?blk[c-1]:-1,Rt=i<LW-1?blk[c+1]:-1;
        if(T>=0){CO[e]=FG[T*RR+R*R1+1]-mix(g00,g10,1/3);CO[e+1]=FG[T*RR+R*R1+2]-mix(g00,g10,2/3)}
        if(B>=0){CO[e+2]=FG[B*RR+1]-mix(g01,g11,1/3);CO[e+3]=FG[B*RR+2]-mix(g01,g11,2/3)}
        if(L>=0){CO[e+4]=FG[L*RR+R1+R]-mix(g00,g01,1/3);CO[e+5]=FG[L*RR+2*R1+R]-mix(g00,g01,2/3)}
        if(Rt>=0){CO[e+6]=FG[Rt*RR+R1]-mix(g10,g11,1/3);CO[e+7]=FG[Rt*RR+2*R1]-mix(g10,g11,2/3)}
      };
      for(let c=0;c<NC;c++)if(cix[c]>=0)coons(c);
    };
    if(nf)fine();
    // the exponent at (i + u, j + v) in cells
    const tent=(t,d1,d2)=>t<1/3?d1*3*t:t<2/3?d1+(d2-d1)*(3*t-1):d2*(3-3*t);
    const lAt=(i,u,j,v)=>{
      const c=j*LW+i,b=blk[c];
      if(b<0){
        const o=j*NW+i,u0=1-u,v0=1-v;let l=(G[o]*u0+G[o+1]*u)*v0+(G[o+NW]*u0+G[o+NW+1]*u)*v;
        const e=cix[c];
        if(e>=0)l+=v0*tent(u,CO[e],CO[e+1])+v*tent(u,CO[e+2],CO[e+3])+u0*tent(v,CO[e+4],CO[e+5])+u*tent(v,CO[e+6],CO[e+7]);
        return l;
      }
      const sx=u*R,sy=v*R,ix=sx<1?0:sx<2?1:2,iy=sy<1?0:sy<2?1:2,fu=sx-ix,fv=sy-iy,u0=1-fu,v0=1-fv,k=b*RR+iy*R1+ix;
      const lg=(FG[k]*u0+FG[k+1]*fu)*v0+(FG[k+R1]*u0+FG[k+R1+1]*fu)*fv;
      if(!FM[b*9+iy*R+ix])return lg;
      const wt=(FWt[k]*u0+FWt[k+1]*fu)*v0+(FWt[k+R1]*u0+FWt[k+R1+1]*fu)*fv;
      if(wt<=0)return lg;
      const mm=(FL[k]*u0+FL[k+1]*fu)*v0+(FL[k+R1]*u0+FL[k+R1+1]*fu)*fv;
      let ll=Log(abs(mm)+1e-300)/FP[k];if(ll<-6)ll=-6;
      ll+=(FR[k]*u0+FR[k+1]*fu)*v0+(FR[k+R1]*u0+FR[k+R1+1]*fu)*fv;
      return lg+(min(0,ll)-lg)*wt;
    };
    // Render: the exponent at each sample (an output pixel, or 3 x 3 of them for a small picture where the grid is
    // fine, as a 1920 picture scaled down would show), kept for a few rows at a time; the relief from the samples one
    // cell away each way across and down; and the colour.
    const flx=rr()<.5,fly=rr()<.5,w=canvas.width,h=canvas.height,img=C.createImageData(w,h),dd=img.data;
    const ns=!state.page&&w<=960?3:1,c0=ns>>1,wi=w*ns,hi=h*ns,dx=wi/LW,dy=hi/LH,sgx=flx?-1:1,sgy=fly?-1:1;
    const CI=new Int32Array(wi),CU=new Float32Array(wi),RI=new Int32Array(hi),RU=new Float32Array(hi);
    for(let x=0;x<wi;x++){const X=(x+.5)/wi,fx=(flx?1-X:X)*LW,i=min(LW-1,floor(fx));CI[x]=i;CU[x]=fx-i}
    for(let y=0;y<hi;y++){const Y=(y+.5)/hi,fy=(fly?1-Y:Y)*LH,j=min(LH-1,floor(fy));RI[y]=j;RU[y]=fy-j}
    const RS=Math.ceil(2*dy)+ns+4,ring=[];for(let k=0;k<RS;k++)ring.push(new Float32Array(wi));
    let done=-1;
    // the samples of a row lie in runs, one cell each: XE[x] is where the run from x ends
    const XE=new Int32Array(wi);for(let x=wi-1;x>=0;x--)XE[x]=x<wi-1&&CI[x+1]===CI[x]?XE[x+1]:x+1;
    const fill=y=>{
      const L=ring[y%RS],j=RI[y],v=RU[y],v0=1-v,cb=j*LW,o0=j*NW;
      for(let x=0;x<wi;){
        const i=CI[x],c=cb+i,e=XE[x];
        if(blk[c]<0&&cix[c]<0){
          const o=o0+i,g00=G[o],g10=G[o+1],g01=G[o+NW],g11=G[o+NW+1];
          for(;x<e;x++){const u=CU[x];L[x]=(g00*(1-u)+g10*u)*v0+(g01*(1-u)+g11*u)*v}
        }
        else for(;x<e;x++)L[x]=lAt(i,CU[x],j,v);
      }
    };
    const rowAt=y=>{y=y<0?0:y>hi-1?hi-1:y;while(done<y)fill(++done);return ring[y%RS]};
    const idx=floor(dx),fdx=dx-idx,idy=floor(dy),fdy=dy-idy,kr=-.7*relief*3.2;
    // tone of exponent l: a table in steps of 1/512 for the zone's brightness and its fade-in from the chaos tone
    const TB=new Float32Array(3074),TE=new Float32Array(3074);
    for(let k=0;k<3074;k++){const l=-k/512,t=sat(1-Math.exp(l*.9));TB[k]=.12+.78*pow(t,.8)+dark*.4*(1-t);TE[k]=smooth(sat(-l/.08))}
    const tone=(l,gd,ch)=>{
      if(l>=-.001)return ch;
      const z=min(3072,-l*512),k=z|0,f=z-k,light=max(-.3,min(.3,gd*kr));
      return mix(ch,sat(TB[k]+(TB[k+1]-TB[k])*f+light),TE[k]+(TE[k+1]-TE[k])*f);
    };
    const AR=new Float32Array(w),AG=new Float32Array(w),AB=new Float32Array(w),FX=new Uint8Array(w);
    // one internal row yy: its samples' colours, every sample in fine pixels, the middle one elsewhere
    const sub=(y,yy,ch,mid)=>{
      const L=rowAt(yy),D0=rowAt(yy+idy),D1=rowAt(yy+idy+1),U0=rowAt(yy-idy-1),U1=rowAt(yy-idy),k=y*w*4;
      for(let x=0;x<w;x++){
        const fine=FX[x];if(!fine&&!mid)continue;
        for(let a=fine?0:c0,ae=fine?ns:c0+1;a<ae;a++){
          const xx=x*ns+a,xa=min(wi-1,xx+idx),xb=max(0,xx-idx),xa1=min(wi-1,xa+1),xb1=max(0,xb-1);
          const gx=L[xa]*(1-fdx)+L[xa1]*fdx-L[xb]*(1-fdx)-L[xb1]*fdx;
          const gy=D0[xx]*(1-fdy)+D1[xx]*fdy-U1[xx]*(1-fdy)-U0[xx]*fdy;
          const q=rgbRamp[round(512*sat(tone(L[xx],sgx*gx+sgy*gy,ch)))];
          if(fine){AR[x]+=q[0];AG[x]+=q[1];AB[x]+=q[2]}else{dd[k+4*x]=q[0];dd[k+4*x+1]=q[1];dd[k+4*x+2]=q[2];dd[k+4*x+3]=255}
        }
      }
    };
    const f9=1/(ns*ns);
    for(let y=0;y<h;y++){
      const ch=sat(.02+.13*dark*(.55+.9*(y+.5)/h)),yc=y*ns+c0;
      if(ns>1){const cb=RI[yc]*LW;for(let x=0;x<w;x++)FX[x]=blk[cb+CI[x*ns+c0]]>=0?1:0;AR.fill(0);AG.fill(0);AB.fill(0)}
      for(let b=0;b<ns;b++)sub(y,y*ns+b,ch,b===c0);
      if(ns>1)for(let x=0,k=y*w*4;x<w;x++,k+=4)if(FX[x]){dd[k]=AR[x]*f9;dd[k+1]=AG[x]*f9;dd[k+2]=AB[x]*f9;dd[k+3]=255}
    }
    C.putImageData(img,0,0);
  }
