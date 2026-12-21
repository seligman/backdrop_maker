  function allcolors(){
    // A port of All The Colors (after the "images with all colors" code golf): one color of an RGB grid
    // per cell, taken in hue order, each set beside the placed cell whose color is nearest, so the picture grows
    // out of one cell in feathered petals. Detail fixes the grid (1920, 2880 or 3840 cells across; Fine, at two
    // cells a pixel, is the original's own wallpaper look), so the gallery, the preview and every export show the
    // same picture; a page background (the kit) grows a grid of its own, 320 to 640 cells across. The last grid is
    // kept between paints (by each worker: the studio draws this design's drafts where its grid is).
    //
    // grow() is the original's algorithm made fast, its output pinned bit for bit to spec() in
    // harness/allcolors_exact.js in the Backdrop kit's project, which checks it:
    // the colours are the grid's non-grey colours (HSV saturation
    // > .05, num levels a channel) in 65536 hue bins from cyan on, shuffled within a bin, extras dropped at
    // random; each is placed by a random empty neighbour of the frontier cell (one with an empty neighbour)
    // nearest it in colour (ties: lowest cell index), unless that cell's hue is more than 5° away, and later
    // passes fill the holes. Colours come back packed r<<20|g<<10|b. The speed comes from a fast colour-sequence
    // setup, a bitmap colour lattice probed in shells for the dense first pass, and hue-window acceptors,
    // witnesses and a bounded search for the later ones.
    function grow(W,H,seed,sx,sy){
      const N=W*H,INC=0x6D2B79F5,HB=65536;
      // ======================= colour sequence =======================
      let num=Math.floor(Math.cbrt(N)+2),k,inv,sat,M;
      const satTable=(num,inv)=>{const s=new Uint8Array(num*num);for(let mn=0;mn<num;mn++)for(let mx=mn+1;mx<num;mx++){const a1=inv[mn],b1=inv[mx];s[mn*num+mx]=((b1-a1)/b1>.05)?1:0}return s};
      // number of colours with min mn and max mx is (D+1)^3-2D^3+(D-1)^3, D=mx-mn
      const countCols=(num,sat)=>{let M=0;for(let mn=0;mn<num;mn++)for(let mx=mn+1;mx<num;mx++)if(sat[mn*num+mx]){const D=mx-mn;M+=(D+1)**3-2*D**3+(D-1)**3}return M};
      for(;;){k=num-1;inv=new Float64Array(num);for(let i=0;i<num;i++)inv[i]=i/k;sat=satTable(num,inv);M=countCols(num,sat);if(M>=N)break;num++}
      const start=new Int32Array(HB+1),cbin=new Uint16Array(M);
      // hue bin of every non-grey colour in r,g,b order; the b loop is split where the min/max channel changes,
      // each piece evaluating the spec's hue expression on the same doubles
      // (one call per (r,g) row: keeps V8 from OSR-compiling only the short inner loops)
      const binRow=(r,g,o)=>{
          if(r<=g){
            {const d=inv[r]-inv[g],vmx=inv[g];for(let b=0;b<r;b++){if(sat[b*num+g]===0)continue;           // min b, h=1
              let sh=60*(1-d/(vmx-inv[b]))+180;if(sh>360)sh-=360;let x=Math.floor(sh/360*65536);if(x>65535)x=65535;cbin[o++]=x;start[x+1]++}}
            if(sat[r*num+g]){const vg=inv[g],den=inv[g]-inv[r];for(let b=r;b<=g;b++){                     // min r, max g, h=3
              let sh=60*(3-(vg-inv[b])/den)+180;if(sh>360)sh-=360;let x=Math.floor(sh/360*65536);if(x>65535)x=65535;cbin[o++]=x;start[x+1]++}}
            {const vg=inv[g],vr=inv[r];for(let b=g+1;b<num;b++){if(sat[r*num+b]===0)continue;              // min r, max b, h=3
              let sh=60*(3-(vg-inv[b])/(inv[b]-vr))+180;if(sh>360)sh-=360;let x=Math.floor(sh/360*65536);if(x>65535)x=65535;cbin[o++]=x;start[x+1]++}}
          }else{
            {const d=inv[r]-inv[g],vmx=inv[r];for(let b=0;b<=g;b++){if(sat[b*num+r]===0)continue;          // min b (b===mn tested before g), h=1
              let sh=60*(1-d/(vmx-inv[b]))+180;if(sh>360)sh-=360;let x=Math.floor(sh/360*65536);if(x>65535)x=65535;cbin[o++]=x;start[x+1]++}}
            if(sat[g*num+r]){const vr=inv[r],den=inv[r]-inv[g];for(let b=g+1;b<=r;b++){                   // min g, max r, h=5
              let sh=60*(5-(inv[b]-vr)/den)+180;if(sh>360)sh-=360;let x=Math.floor(sh/360*65536);if(x>65535)x=65535;cbin[o++]=x;start[x+1]++}}
            {const vr=inv[r],vg=inv[g];for(let b=r+1;b<num;b++){if(sat[g*num+b]===0)continue;              // min g, max b, h=5
              let sh=60*(5-(inv[b]-vr)/(inv[b]-vg))+180;if(sh>360)sh-=360;let x=Math.floor(sh/360*65536);if(x>65535)x=65535;cbin[o++]=x;start[x+1]++}}
          }
          return o};
      const binPass=()=>{let o=0;for(let r=0;r<num;r++)for(let g=0;g<num;g++)o=binRow(r,g,o)};
      binPass();
      for(let x=0;x<HB;x++)start[x+1]+=start[x];
      const order=new Int32Array(M);
      // stable counting-sort scatter (colours regenerated in the same r,g,b order)
      const at=start.slice(0,HB);
      const scatterRow=(r,g,o)=>{const rg=r<<20|g<<10,lo=r<g?r:g,hi=r<g?g:r;
          for(let b=0;b<lo;b++)if(sat[b*num+hi])order[at[cbin[o++]]++]=rg|b;
          if(lo<hi&&sat[lo*num+hi])for(let b=lo;b<=hi;b++)order[at[cbin[o++]]++]=rg|b;
          for(let b=hi+1;b<num;b++)if(sat[lo*num+b])order[at[cbin[o++]]++]=rg|b;
          return o};
      const scatter=()=>{let o=0;for(let r=0;r<num;r++)for(let g=0;g<num;g++)o=scatterRow(r,g,o)};
      scatter();
      // Fisher-Yates per bin, then selection sampling, fused bin by bin. The RNG is a counter (state after n calls is
      // seed+n*INC), so the selection stream simply starts after the S shuffle calls. seq/sbin overwrite order/cbin in place.
      let S=M;for(let x=0;x<HB;x++)if(start[x+1]>start[x])S--;
      const seq=order.subarray(0,N),sbin=cbin.subarray(0,N),seqStart=new Int32Array(HB+1);   // seqStart[x]: first target with bin >= x
      const shufSel=(order,start,cbin,seed)=>{
        let a=seed|0,as=(seed+Math.imul(S,INC))|0,need=N,left=M,o=0,x=0;
        for(;x<HB&&need;x++){const s=start[x],e=start[x+1];seqStart[x]=o;
          for(let i=e-1;i>s;i--){
            a=(a+INC)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);
            const j=s+Math.floor(((t^(t>>>14))>>>0)/4294967296*(i-s+1)),tt=order[i];order[i]=order[j];order[j]=tt}
          for(let i=s;i<e&&need;i++,left--){
            as=(as+INC)|0;let t=Math.imul(as^(as>>>15),1|as);t^=t+Math.imul(t^(t>>>7),61|t);
            if(((t^(t>>>14))>>>0)/4294967296*left<need){order[o]=order[i];cbin[o++]=x;need--}}
        }
        for(;x<=HB;x++)seqStart[x]=N;
        return as};
      let rng=shufSel(order,start,cbin,seed>>>0);
      // ======================= growth =======================
      const hueC=c=>{const r=c>>>20,g=(c>>>10)&1023,b=c&1023;let mn,mx,d,h;
        if(r<=g&&r<=b){mn=r;mx=g>b?g:b;d=inv[g]-inv[b];h=3}else if(b<=g){mn=b;mx=r>g?r:g;d=inv[r]-inv[g];h=1}else{mn=g;mx=r>b?r:b;d=inv[b]-inv[r];h=5}
        if(mn===mx)return 0;return 60*(h-d/(inv[mx]-inv[mn]))};
      {const w=[1<<10|2,2<<20|1,1<<20|2,2<<20|1<<10,1<<20|1<<10|1];let s=0;for(let i=0;i<40;i++)s+=hueC(w[i%5]);}   // type feedback for every branch (V8 records it only after a few calls)
      const binOf=c=>{let sh=hueC(c)+180;if(sh>360)sh-=360;let x=Math.floor(sh/360*65536);if(x>65535)x=65535;return x};
      const maxRGB=10000/N;
      let D0=0;while(!(Math.sqrt(D0)/k>maxRGB))D0++;   // the spec's "far" test  <=>  squared grid distance >= D0
      // pixel grid with a one-pixel border; st: 0 empty, 1+#empty neighbours when placed, 200 border.
      // Padded indices keep row-major order, so "smallest pixel index" ties are preserved.
      const PW=W+2,PH=H+2,PN=PW*PH;
      const pcol=new Int32Array(PN),st=new Uint8Array(PN);
      for(let x=0;x<PW;x++){st[x]=200;st[(PH-1)*PW+x]=200}
      for(let y=0;y<PH;y++){st[y*PW]=200;st[y*PW+PW-1]=200}
      const NBO=Int32Array.of(-PW-1,-PW,-PW+1,-1,1,PW-1,PW,PW+1);  // the spec's neighbour order
      const POPC=new Uint8Array(256);for(let i=1;i<256;i++)POPC[i]=(i&1)+POPC[i>>1];
      const SEL=new Uint8Array(256*8);for(let m=0;m<256;m++){let j=0;for(let b=0;b<8;b++)if(m&(1<<b))SEL[m*8+j++]=b}
      // padded colour lattice: bit set <=> some frontier pixel has this colour; cmap = smallest such pixel (0 = none)
      const PAD=3,L1=num+2*PAD,L2=L1*L1,LN=L1*L2;
      const bits=new Int32Array((LN>>>5)+2),cmap=new Int32Array(LN);
      const B1=(num+3)>>2,B1_2=B1*B1,bc1=new Uint8Array(B1*B1_2);       // frontier colours per 4^3 block
      const B2=(B1+3)>>2,B2_2=B2*B2,bc2=new Uint8Array(B2*B2_2);        // nonempty 4^3 blocks per 16^3 block
      // 3x3x3 neighbourhood as a 27-bit mask, bits ordered by shell: d=1 -> 21..26, d=2 -> 9..20, d=3 -> 1..8, centre 0
      const rowOff=new Int32Array(9),ROWT=new Int32Array(72),POSLI=new Int32Array(27),POSPK=new Int32Array(27),SHD=new Int32Array(33),SHM=new Int32Array(33);
      {const nx=[0,21,9,1];for(let dr=-1;dr<=1;dr++)for(let dg=-1;dg<=1;dg++){const ri=(dr+1)*3+dg+1;rowOff[ri]=dr*L2+dg*L1-1;
         for(let db=-1;db<=1;db++){const d=dr*dr+dg*dg+db*db,pos=d===0?0:nx[d]++;POSLI[pos]=dr*L2+dg*L1+db;POSPK[pos]=dr*1048576+dg*1024+db;
           for(let v=0;v<8;v++)if(v&(1<<(db+1)))ROWT[ri*8+v]|=1<<pos}}
       for(let z=0;z<=32;z++){const hb=31-z;if(hb>=21){SHD[z]=1;SHM[z]=0x7E00000}else if(hb>=9){SHD[z]=2;SHM[z]=0x1FFE00}else if(hb>=1){SHD[z]=3;SHM[z]=0x1FE}}}
      // shells 4..9 (components within PAD), probed bit by bit
      const shD=[],shLi=[],shPk=[];
      {const byD=new Map();for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++)for(let w=-3;w<=3;w++){const d=u*u+v*v+w*w;if(d<4||d>9)continue;if(!byD.has(d))byD.set(d,[]);byD.get(d).push([u*L2+v*L1+w,u*1048576+v*1024+w])}
       for(const d of [...byD.keys()].sort((x,y)=>x-y)){shD.push(d);shLi.push(Int32Array.from(byD.get(d),x=>x[0]));shPk.push(Int32Array.from(byD.get(d),x=>x[1]))}}
      // block offsets sorted by generic lower bound: L1 blocks within Chebyshev radius 2, L2 blocks everywhere
      const mkOffs=(R,S)=>{const o=[];const f=t=>t===0?0:((Math.abs(t)-1)*S+1)**2;
        for(let u=-R;u<=R;u++)for(let v=-R;v<=R;v++)for(let w=-R;w<=R;w++)o.push([f(u)+f(v)+f(w),u,v,w]);
        o.sort((x,y)=>x[0]-y[0]);return {n:o.length,lb:Int32Array.from(o,x=>x[0]),U:Int32Array.from(o,x=>x[1]),V:Int32Array.from(o,x=>x[2]),Z:Int32Array.from(o,x=>x[3])}};
      const O1=mkOffs(2,4),O2=mkOffs(B2-1,16);
      // exact search for the smallest (d,pixel) below (bd0,best0); firstHit stops at the first improvement
      let sBest=0,sBd=0;
      const search=(c,bd0,best0,firstHit)=>{
        const r=c>>>20,g=(c>>>10)&1023,b=c&1023;
        let best=best0,bd=bd0;
        const scan=(X0,Y0,Z0)=>{   // one 4^3 block; true on a first hit
          for(let rr=X0;rr<X0+4;rr++){const e1=rr-r,e1s=e1*e1;if(e1s>bd)continue;
            for(let gg=Y0;gg<Y0+4;gg++){const e2=gg-g,e12=e1s+e2*e2;if(e12>bd)continue;
              const li0=(rr+PAD)*L2+(gg+PAD)*L1+Z0+PAD,o=li0&31,wi=li0>>>5;
              let w=((bits[wi]>>>o)|((bits[wi+1]<<1)<<(31-o)))&15;
              while(w){const t=31-Math.clz32(w&-w);w&=w-1;const e3=Z0+t-b,d=e12+e3*e3;
                if(d<=bd){const p=cmap[li0+t];if(d<bd||p<best){bd=d;best=p;if(firstHit)return true}}}}}
          return false};
        if(!firstHit){const n=O1.n,lb=O1.lb,U=O1.U,V=O1.V,Z=O1.Z,cr=r>>2,cg=g>>2,cb=b>>2;
          for(let i=0;i<n;i++){
            if(lb[i]>bd){sBest=best;sBd=bd;return}
            const x1=cr+U[i],y1=cg+V[i],z1=cb+Z[i];
            if(x1<0||y1<0||z1<0||x1>=B1||y1>=B1||z1>=B1||bc1[x1*B1_2+y1*B1+z1]===0)continue;
            const X0=x1<<2,Y0=y1<<2,Z0=z1<<2,ex=r<X0?X0-r:(r>X0+3?r-X0-3:0),ey=g<Y0?Y0-g:(g>Y0+3?g-Y0-3:0),ez=b<Z0?Z0-b:(b>Z0+3?b-Z0-3:0);
            if(ex*ex+ey*ey+ez*ez>bd)continue;
            scan(X0,Y0,Z0);
          }
          if(bd<81){sBest=best;sBd=bd;return}}       // any block not yet seen is at least 9 away on some axis
        const n=O2.n,lb=O2.lb,U=O2.U,V=O2.V,Z=O2.Z,cr=r>>4,cg=g>>4,cb=b>>4;
        outer:for(let i=0;i<n;i++){
          if(lb[i]>bd)break;
          const x=cr+U[i],y=cg+V[i],z=cb+Z[i];
          if(x<0||y<0||z<0||x>=B2||y>=B2||z>=B2||bc2[x*B2_2+y*B2+z]===0)continue;
          {const x0=x<<4,y0=y<<4,z0=z<<4;const dx=r<x0?x0-r:(r>x0+15?r-x0-15:0),dy=g<y0?y0-g:(g>y0+15?g-y0-15:0),dz=b<z0?z0-b:(b>z0+15?b-z0-15:0);if(dx*dx+dy*dy+dz*dz>bd)continue}
          const x1e=Math.min(B1,(x+1)<<2),y1e=Math.min(B1,(y+1)<<2),z1e=Math.min(B1,(z+1)<<2);
          for(let x1=x<<2;x1<x1e;x1++){const X0=x1<<2,ex=r<X0?X0-r:(r>X0+3?r-X0-3:0),ex2=ex*ex;if(ex2>bd)continue;
           for(let y1=y<<2;y1<y1e;y1++){const Y0=y1<<2,ey=g<Y0?Y0-g:(g>Y0+3?g-Y0-3:0),exy=ex2+ey*ey;if(exy>bd)continue;
            for(let z1=z<<2;z1<z1e;z1++){
              if(bc1[x1*B1_2+y1*B1+z1]===0)continue;
              const Z0=z1<<2,ez=b<Z0?Z0-b:(b>Z0+3?b-Z0-3:0);if(exy+ez*ez>bd)continue;
              if(scan(X0,Y0,Z0))break outer;
            }}}
        }
        sBest=best;sBd=bd;
      };
      let fsize=0;
      const stats={placed:[1],skipped:[0],ms:[],fstart:[],D0};
      // ---------- pass 0: every colour is new (one pixel per lattice point), frontier dense ----------
      const pass0=(a)=>{
        const seq_=seq,st_=st,pcol_=pcol,bits_=bits,cmap_=cmap,bc1_=bc1,bc2_=bc2,rowOff_=rowOff,ROWT_=ROWT,POSLI_=POSLI,POSPK_=POSPK,SHD_=SHD,SHM_=SHM,SEL_=SEL,NBO_=NBO,POPC_=POPC;
        const nSh=shD.length,d0=D0,o0=-PW-1,o1=-PW,o2=-PW+1,o3=-1,o4=1,o5=PW-1,o6=PW,o7=PW+1,PAD=3,L1_=L1,L2_=L2,B1_=B1,B1q=B1_2,B2_=B2,B2q=B2_2,N_=N;
        let fs=fsize,placed=0,i=1;
        for(;i<N_&&fs>0;i++){
          const c=seq_[i],r=c>>>20,g=(c>>>10)&1023,b=c&1023,li=(r+PAD)*L2_+(g+PAD)*L1_+b+PAD;
          // nearest frontier colour: complete shells d=1,2,3 from the 27-bit mask, then shells 4..9, then the block search
          // rows ri=1,3,4,5,7 hold all d=1 cells; the four corner rows are read only when those have no d=1 hit
          let m=0;
          {let s=li+rowOff_[1],o=s&31,wi=s>>>5;m|=ROWT_[8+((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)];
           s=li+rowOff_[3];o=s&31;wi=s>>>5;m|=ROWT_[24+((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)];
           s=li+rowOff_[4];o=s&31;wi=s>>>5;m|=ROWT_[32+((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)];
           s=li+rowOff_[5];o=s&31;wi=s>>>5;m|=ROWT_[40+((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)];
           s=li+rowOff_[7];o=s&31;wi=s>>>5;m|=ROWT_[56+((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)];
           if(m<0x200000){
           s=li+rowOff_[0];o=s&31;wi=s>>>5;m|=ROWT_[((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)];
           s=li+rowOff_[2];o=s&31;wi=s>>>5;m|=ROWT_[16+((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)];
           s=li+rowOff_[6];o=s&31;wi=s>>>5;m|=ROWT_[48+((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)];
           s=li+rowOff_[8];o=s&31;wi=s>>>5;m|=ROWT_[64+((((bits_[wi]>>>o)|((bits_[wi+1]<<1)<<(31-o))))&7)]}}
          const z=Math.clz32(m);
          let best=0x7fffffff,bcol=0,bd=SHD_[z];
          if(bd){let hm=m&SHM_[z];do{const t=31-Math.clz32(hm&-hm);hm&=hm-1;const p=cmap_[li+POSLI_[t]];if(p<best){best=p;bcol=c+POSPK_[t]}}while(hm)}
          else{
            for(let s=0;s<nSh;s++){const ol=shLi[s],op=shPk[s];for(let j=0;j<ol.length;j++){const q=li+ol[j];if((bits_[q>>>5]>>>(q&31))&1){const p=cmap_[q];if(p<best){best=p;bcol=c+op[j]}}}if(best!==0x7fffffff){bd=shD[s];break}}
            if(best===0x7fffffff){search(c,1e9,0x7fffffff,false);best=sBest;bd=sBd;bcol=pcol_[best]}
          }
          // random empty neighbour of best (spec order); exactly one R() per target, drawn before the skip test
          const em=((st_[best+o0]-1)>>>31)|(((st_[best+o1]-1)>>>31)<<1)|(((st_[best+o2]-1)>>>31)<<2)|(((st_[best+o3]-1)>>>31)<<3)|(((st_[best+o4]-1)>>>31)<<4)|(((st_[best+o5]-1)>>>31)<<5)|(((st_[best+o6]-1)>>>31)<<6)|(((st_[best+o7]-1)>>>31)<<7);
          a=(a+INC)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);
          const kk=Math.floor(((t^(t>>>14))>>>0)/4294967296*POPC_[em]);
          if(bd>=d0){let dh=Math.abs(hueC(c)-hueC(bcol));dh=Math.min(dh,360-dh);if(dh>5)continue}
          const e=best+NBO_[SEL_[em*8+kk]];
          pcol_[e]=c;
          // neighbours of e: count empties, decrement placed ones, collect those leaving the frontier (branch-free)
          let s,ec=0,rm=0;
          s=st_[e+o0];ec+=(s-1)>>>31;st_[e+o0]=s-1+((s-1)>>>31);rm|=((s^2)-1)>>>31;
          s=st_[e+o1];ec+=(s-1)>>>31;st_[e+o1]=s-1+((s-1)>>>31);rm|=(((s^2)-1)>>>31)<<1;
          s=st_[e+o2];ec+=(s-1)>>>31;st_[e+o2]=s-1+((s-1)>>>31);rm|=(((s^2)-1)>>>31)<<2;
          s=st_[e+o3];ec+=(s-1)>>>31;st_[e+o3]=s-1+((s-1)>>>31);rm|=(((s^2)-1)>>>31)<<3;
          s=st_[e+o4];ec+=(s-1)>>>31;st_[e+o4]=s-1+((s-1)>>>31);rm|=(((s^2)-1)>>>31)<<4;
          s=st_[e+o5];ec+=(s-1)>>>31;st_[e+o5]=s-1+((s-1)>>>31);rm|=(((s^2)-1)>>>31)<<5;
          s=st_[e+o6];ec+=(s-1)>>>31;st_[e+o6]=s-1+((s-1)>>>31);rm|=(((s^2)-1)>>>31)<<6;
          s=st_[e+o7];ec+=(s-1)>>>31;st_[e+o7]=s-1+((s-1)>>>31);rm|=(((s^2)-1)>>>31)<<7;
          while(rm){const q=e+NBO_[31-Math.clz32(rm&-rm)];rm&=rm-1;fs--;
            const qc=pcol_[q],qr=qc>>>20,qg=(qc>>>10)&1023,qb=qc&1023,ql=(qr+PAD)*L2_+(qg+PAD)*L1_+qb+PAD;
            cmap_[ql]=0;bits_[ql>>>5]&=~(1<<(ql&31));if(--bc1_[(qr>>2)*B1q+(qg>>2)*B1_+(qb>>2)]===0)bc2_[(qr>>4)*B2q+(qg>>4)*B2_+(qb>>4)]--}
          st_[e]=ec+1;
          if(ec){fs++;cmap_[li]=e;bits_[li>>>5]|=1<<(li&31);if(bc1_[(r>>2)*B1q+(g>>2)*B1_+(b>>2)]++===0)bc2_[(r>>4)*B2q+(g>>4)*B2_+(b>>4)]++}
          placed++;
        }
        fsize=fs;stats.placed[0]+=placed;stats.skipped[0]+=i-1-placed;
        return a;
      };
      // ---------- passes >= 1: sparse frontier (rims of holes), colours may repeat ----------
      // Frontier pixels get slots (pixel -> slot hash); per-hue-bin slot lists; the active list holds the slots whose
      // bin lies within WB of the current target bin (the exact 5-degree test can only pass within 911 bins).
      const WB=913;
      let cap=1024,nsl=0;
      let slPix=new Int32Array(cap),slBin=new Int32Array(cap),slNext=new Int32Array(cap),slPrev=new Int32Array(cap),slAct=new Int32Array(cap),slCn=new Int32Array(cap);
      let hbits=12,hmask=(1<<hbits)-1,htab=new Int32Array(2<<hbits);   // [pixel, slot] pairs, pixel 0 = empty (never a frontier pixel)
      const hfind=p=>{let h=Math.imul(p,-1640531535)>>>(32-hbits);for(;;){const q=htab[2*h];if(q===p)return htab[2*h+1];h=(h+1)&hmask}};
      const hins=(p,s)=>{let h=Math.imul(p,-1640531535)>>>(32-hbits);while(htab[2*h])h=(h+1)&hmask;htab[2*h]=p;htab[2*h+1]=s};
      const newSlot=p=>{
        if(nsl===cap){const g=a=>{const t=new Int32Array(cap*2);t.set(a);return t};slPix=g(slPix);slBin=g(slBin);slNext=g(slNext);slPrev=g(slPrev);slAct=g(slAct);slCn=g(slCn);cap*=2}
        if(2*(nsl+1)>hmask){const old=htab;hbits++;hmask=(1<<hbits)-1;htab=new Int32Array(2<<hbits);for(let i=0;i<old.length;i+=2)if(old[i])hins(old[i],old[i+1])}
        const s=nsl++;slPix[s]=p;slAct[s]=-1;slCn[s]=-1;hins(p,s);return s};
      const bkHead=new Int32Array(HB).fill(-1);
      let actN=0,acap=256,actSl=new Int32Array(acap),actPix=new Int32Array(acap),actCol=new Int32Array(acap),actHue=new Float64Array(acap);
      let wLo=0,wHi=-1;                                   // active bins wLo..wHi, unwrapped
      const inWin=x=>{if(x<wLo)x+=HB;else if(x>wHi)x-=HB;return x>=wLo&&x<=wHi};
      const actAdd=s=>{if(actN===acap){acap*=2;let t=new Int32Array(acap);t.set(actSl);actSl=t;t=new Int32Array(acap);t.set(actPix);actPix=t;t=new Int32Array(acap);t.set(actCol);actCol=t;const u=new Float64Array(acap);u.set(actHue);actHue=u}
        const p=slPix[s],c=pcol[p];slAct[s]=actN;actSl[actN]=s;actPix[actN]=p;actCol[actN]=c;actHue[actN]=hueC(c);actN++};
      const actRem=s=>{const i=slAct[s],l=--actN;slAct[s]=-1;if(i!==l){const q=actSl[l];actSl[i]=q;actPix[i]=actPix[l];actCol[i]=actCol[l];actHue[i]=actHue[l];slAct[q]=i}};
      const binIn=x=>{for(let s=bkHead[x];s>=0;s=slNext[s])actAdd(s)};
      const binOut=x=>{for(let s=bkHead[x];s>=0;s=slNext[s])if(slAct[s]>=0)actRem(s)};
      const nearOff=[];const R0=Math.floor(Math.sqrt(Math.max(0,D0-1)));
      if(D0>1&&R0<=PAD)for(let u=-R0;u<=R0;u++)for(let v=-R0;v<=R0;v++)for(let w=-R0;w<=R0;w++)if(u*u+v*v+w*w<D0)nearOff.push(u*L2+v*L1+w);
      // nearCnt[colour] = frontier pixels within squared distance < D0 (those accept regardless of hue)
      const nearArr=Int32Array.from(nearOff),nearMode=D0<=1?0:(R0<=PAD?1:2),nearCnt=nearMode===1?new Uint16Array(LN):null;
      const binBits=new Int32Array(HB>>>5);              // bins holding at least one frontier slot
      const listIn=(s,c)=>{const x=binOf(c);slBin[s]=x;const h=bkHead[x];slNext[s]=h;slPrev[s]=-1;if(h>=0)slPrev[h]=s;else binBits[x>>>5]|=1<<(x&31);bkHead[x]=s;return x};
      const nextBin=y=>{for(;;){const ym=y&(HB-1),w=binBits[ym>>>5]>>>(ym&31);if(w)return y+31-Math.clz32(w&-w);y+=32-(ym&31)}};   // first nonempty bin >= y (unwrapped)
      const addF=p=>{const c=pcol[p],r=c>>>20,g=(c>>>10)&1023,b=c&1023,li=(r+PAD)*L2+(g+PAD)*L1+b+PAD;fsize++;
        const s=newSlot(p),q=cmap[li];
        if(!q){cmap[li]=p;bits[li>>>5]|=1<<(li&31);if(bc1[(r>>2)*B1_2+(g>>2)*B1+(b>>2)]++===0)bc2[(r>>4)*B2_2+(g>>4)*B2+(b>>4)]++}
        else if(p<q){slCn[s]=hfind(q);cmap[li]=p}
        else{let u=hfind(q);while(slCn[u]>=0&&slPix[slCn[u]]<p)u=slCn[u];slCn[s]=slCn[u];slCn[u]=s}
        if(nearCnt)for(let j=0;j<nearArr.length;j++)nearCnt[li+nearArr[j]]++;
        if(inWin(listIn(s,c)))actAdd(s)};
      const remF=p=>{const c=pcol[p],r=c>>>20,g=(c>>>10)&1023,b=c&1023,li=(r+PAD)*L2+(g+PAD)*L1+b+PAD;fsize--;
        const s=hfind(p),q=cmap[li];
        if(q===p){const n=slCn[s];if(n>=0)cmap[li]=slPix[n];else{cmap[li]=0;bits[li>>>5]&=~(1<<(li&31));if(--bc1[(r>>2)*B1_2+(g>>2)*B1+(b>>2)]===0)bc2[(r>>4)*B2_2+(g>>4)*B2+(b>>4)]--}}
        else{let u=hfind(q);while(slCn[u]!==s)u=slCn[u];slCn[u]=slCn[s]}
        if(nearCnt)for(let j=0;j<nearArr.length;j++)nearCnt[li+nearArr[j]]--;
        const x=slBin[s],n=slNext[s],pv=slPrev[s];if(pv>=0)slNext[pv]=n;else{bkHead[x]=n;if(n<0)binBits[x>>>5]&=~(1<<(x&31))}if(n>=0)slPrev[n]=pv;
        if(slAct[s]>=0)actRem(s)};
      const wcache=new Int32Array(B1*B1_2);              // witness per 4^3 block: a frontier colour (0 = none; black is grey, never used)
      const buildFrontier=()=>{   // at the start of pass 1: frontier pixels left by pass 0 (one pixel per colour)
        for(let wi=0;wi<bits.length;wi++){let w=bits[wi];while(w){const t=31-Math.clz32(w&-w);w&=w-1;const li=wi*32+t,p=cmap[li];
          listIn(newSlot(p),pcol[p]);if(nearCnt)for(let j=0;j<nearArr.length;j++)nearCnt[li+nearArr[j]]++}}};
      // decision for one target with a possible acceptor: 0 = skipped, else the acceptor pixel it is placed next to
      const decide=c=>{
        const near=nearMode===1?nearCnt[((c>>>20)+PAD)*L2+(((c>>>10)&1023)+PAD)*L1+(c&1023)+PAD]!==0:nearMode===2;
        if(actN===0&&!near)return 0;
        // nearest acceptor: hue within 5 degrees (the spec's exact test) or squared distance < D0
        let da=1e9,ia=0x7fffffff;
        const r=c>>>20,g=(c>>>10)&1023,b=c&1023;
        if(actN){const h=hueC(c),n=actN,aH=actHue,aC=actCol,aP=actPix;
          for(let j=0;j<n;j++){let dh=Math.abs(h-aH[j]);dh=Math.min(dh,360-dh);if(dh<=5){const q=aC[j],e1=(q>>>20)-r,e2=((q>>>10)&1023)-g,e3=(q&1023)-b,d=e1*e1+e2*e2+e3*e3,p=aP[j];if(d<da||(d===da&&p<ia)){da=d;ia=p}}}}
        if(near){search(c,D0-1,0x7fffffff,false);if(sBest!==0x7fffffff&&(sBd<da||(sBd===da&&sBest<ia))){da=sBd;ia=sBest}}
        if(ia===0x7fffffff)return 0;
        // any frontier pixel strictly nearer (or as near with a smaller index) is a non-acceptor: the target is skipped.
        // Witnesses: a cached frontier colour for this 4^3 block, then those of the six face-adjacent blocks, then a search.
        const cr=r>>2,cg=g>>2,cb=b>>2,ce=cr*B1_2+cg*B1+cb;
        for(let j=0;j<7;j++){
          const nr=cr+(j===1?-1:j===2?1:0),ng=cg+(j===3?-1:j===4?1:0),nb=cb+(j===5?-1:j===6?1:0);
          if(nr<0||ng<0||nb<0||nr>=B1||ng>=B1||nb>=B1)continue;
          const wc=wcache[nr*B1_2+ng*B1+nb];if(!wc)continue;
          const wr=wc>>>20,wg=(wc>>>10)&1023,wb=wc&1023,wl=(wr+PAD)*L2+(wg+PAD)*L1+wb+PAD;
          if((bits[wl>>>5]>>>(wl&31))&1){const e1=wr-r,e2=wg-g,e3=wb-b,d=e1*e1+e2*e2+e3*e3;if(d<da||(d===da&&cmap[wl]<ia)){if(j)wcache[ce]=wc;return 0}}}
        search(c,da,ia,true);
        if(sBest!==ia){wcache[ce]=pcol[sBest];return 0}
        return ia};
      // place c next to the acceptor best (its random empty neighbour); returns the RNG state
      const placeN=(best,c,a)=>{
        const em=((st[best-PW-1]-1)>>>31)|(((st[best-PW]-1)>>>31)<<1)|(((st[best-PW+1]-1)>>>31)<<2)|(((st[best-1]-1)>>>31)<<3)|(((st[best+1]-1)>>>31)<<4)|(((st[best+PW-1]-1)>>>31)<<5)|(((st[best+PW]-1)>>>31)<<6)|(((st[best+PW+1]-1)>>>31)<<7);
        a=(a+INC)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);
        const e=best+NBO[SEL[em*8+Math.floor(((t^(t>>>14))>>>0)/4294967296*POPC[em])]];
        pcol[e]=c;let ec=0;
        for(let j=0;j<8;j++){const q=e+NBO[j],s=st[q];if(s===0)ec++;else if(s===2){st[q]=1;remF(q)}else st[q]=s-1}
        st[e]=ec+1;if(ec)addF(e);
        return a};
      const passN=(a)=>{
        actN=0;for(let s=0;s<nsl;s++)slAct[s]=-1;
        let curX=-1,placed=0,i=0;
        const seq_=seq,sbin_=sbin,seqStart_=seqStart,N_=N,jump=nearMode===0;
        for(;i<N_&&fsize>0;i++){
          const x=sbin_[i];
          if(x!==curX){
            if(curX<0){wLo=x-WB;wHi=x+WB;for(let y=wLo;y<=wHi;y++)binIn((y+HB)%HB)}
            else while(curX<x){binOut((wLo+HB)%HB);wLo++;wHi++;binIn((wHi+HB)%HB);curX++}
            curX=x;
          }
          if(jump&&actN===0){
            // no acceptor can exist until the window reaches the next nonempty bin y: skip every target before it at once
            const y=nextBin(wHi+1),xn=y-WB,end=xn>=HB?N_:seqStart_[xn];
            a=(a+Math.imul(end-i,INC))|0;i=end-1;
            if(end<N_){wLo=xn-WB;wHi=y;binIn(y&(HB-1));curX=xn}
            continue;
          }
          const c=seq_[i],best=decide(c);
          if(best===0){a=(a+INC)|0;continue}
          a=placeN(best,c,a);placed++;
        }
        stats.placed.push(placed);stats.skipped.push(i-placed);
        return a;
      };
      // ---------- run ----------
      {const p=(sy+1)*PW+sx+1,c=seq[0],r=c>>>20,g=(c>>>10)&1023,b=c&1023,li=(r+PAD)*L2+(g+PAD)*L1+b+PAD;
       pcol[p]=c;let ec=0;for(let j=0;j<8;j++)if(st[p+NBO[j]]===0)ec++;st[p]=ec+1;
       if(ec){fsize=1;cmap[li]=p;bits[li>>>5]|=1<<(li&31);if(bc1[(r>>2)*B1_2+(g>>2)*B1+(b>>2)]++===0)bc2[(r>>4)*B2_2+(g>>4)*B2+(b>>4)]++}}
      rng=pass0(rng);
      for(let pass=1;fsize>0;pass++){if(pass===1)buildFrontier();rng=passN(rng)}
      // output: unpadded copy into seq's storage (seq is no longer needed)
      const out=seq;
      for(let y=0;y<H;y++)out.set(pcol.subarray((y+1)*PW+1,(y+1)*PW+1+W),y*W);
      return {pcol:out,num,stats};
    }
    let gw=[1920,2880,3840][v.detail];
    if(state.page)gw=[320,480,640][v.detail];   // a page background (the kit): a small grid, the same whatever the page's size
    const gh=gw*9/16,sx=min(gw-1,floor(gw*v.x/100)),sy=min(gh-1,floor(gh*v.y/100)),key=gw+':'+seed+':'+sx+':'+sy;
    let g=paint.allcolors;
    if(!g||g.key!==key){
      paint.allcolors=null;
      const {pcol,num}=grow(gw,gh,(seed^Math.imul(5,0x9e3779b1))>>>0,sx,sy),n=gw*gh,pk=new Uint32Array(n);
      // each cell as hue (1/4096 turn), max and min channel levels: enough to color it any of the three ways
      for(let i=0;i<n;i++){
        const c=pcol[i],r=c>>>20,gr=c>>>10&1023,b=c&1023,mn=min(r,gr,b),mx=max(r,gr,b);
        const d=r===mn?gr-b:(b===mn?r-gr:b-r),h=r===mn?3:(b===mn?1:5);
        pk[i]=(round((h-d/(mx-mn))/6*4096)&4095)<<20|mx<<10|mn;
      }
      g=paint.allcolors={key,pk,k:num-1};
    }
    // A color for every hue: All The Colors' pastel, the pure hue (Every color), or the palette's three middle
    // stops in turn from the origin's color. Low saturation washes it toward a highlight (white, or the palette's
    // last stop) and low value toward a shadow (black, or its first stop), as HSV does.
    const L=4096,base=new Float32Array(3*L),dir=v.reverse?-1:1,q=[p[1],p[2],p[3]].map(rgb);
    const hi=v.tint==2?rgb(p[4]):[255,255,255],lo=v.tint==2?rgb(p[0]):[0,0,0];
    for(let j=0;j<L;j++){
      const deg=((dir*(j/L*360-180)+180+v.shift)%360+360)%360,o=3*j;
      if(v.tint==0){
        const a=deg*rad;
        base[o]=(.47450980392156861+.20392156862745098*cos(a))*255;base[o+1]=(.52352941176470591-.0803921568627451*cos(a))*255;
        base[o+2]=(.47254901960784312+.19411764705882353*cos(a+1.8849555921538759))*255;
      }else if(v.tint==1)for(let ch=0;ch<3;ch++)base[o+ch]=255*sat(abs((deg/60+[0,4,2][ch])%6-3)-1);
      else{
        const t=((deg+180)%360)/120,i0=floor(t),f=smooth(t-i0);
        for(let ch=0;ch<3;ch++)base[o+ch]=mix(q[i0][ch],q[(i0+1)%3][ch],f);
      }
    }
    // On a canvas half the grid's width or less, average whole f x f blocks of cells first (a browser's own
    // scaler may skip cells when it shrinks by much), so the browser never scales by more than about 2.
    const {pk,k}=g,f=max(1,floor(gw/canvas.width)),rw=Math.ceil(gw/f),rh=Math.ceil(gh/f),img=new ImageData(rw,rh),px=img.data,[l0,l1,l2]=lo,[h0,h1,h2]=hi;
    if(f===1)for(let i=0,o=0;i<gw*gh;i++,o+=4){
      const c=pk[i],b=3*(c>>>20),mx=c>>>10&1023,s1=(mx-(c&1023))/mx,v1=mx/k;
      px[o]=l0+(h0+(base[b]-h0)*s1-l0)*v1;px[o+1]=l1+(h1+(base[b+1]-h1)*s1-l1)*v1;px[o+2]=l2+(h2+(base[b+2]-h2)*s1-l2)*v1;px[o+3]=255;
    }else{
      const acc=new Float32Array(3*rw*rh),cnt=new Uint16Array(rw*rh),col=Int32Array.from({length:gw},(_,x)=>x/f|0);
      for(let y=0,i=0;y<gh;y++){
        const row=(y/f|0)*rw;
        for(let x=0;x<gw;x++,i++){
          const c=pk[i],b=3*(c>>>20),mx=c>>>10&1023,s1=(mx-(c&1023))/mx,v1=mx/k,j=row+col[x],a=3*j;
          acc[a]+=l0+(h0+(base[b]-h0)*s1-l0)*v1;acc[a+1]+=l1+(h1+(base[b+1]-h1)*s1-l1)*v1;acc[a+2]+=l2+(h2+(base[b+2]-h2)*s1-l2)*v1;cnt[j]++;
        }
      }
      for(let j=0;j<rw*rh;j++){const m=1/cnt[j];px[4*j]=acc[3*j]*m;px[4*j+1]=acc[3*j+1]*m;px[4*j+2]=acc[3*j+2]*m;px[4*j+3]=255}
    }
    const off=offscreen(rw,rh);off.getContext('2d').putImageData(img,0,0);
    C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';C.drawImage(off,0,0,W,H);
  }
