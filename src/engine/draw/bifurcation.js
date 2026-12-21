  function bifurcation(){
    const kind=v.map|0;
    const horiz=!(v.flip|0),mirror=!!v.mirror;
    const zoom=v.zoom/100,glow=v.glow/100;
    // each map is traced over the range of its parameter that goes from one steady value to chaos
    const lo=[2.9,-.4,1.8][kind],hi0=[4,1,3.2][kind],wa=[0,-1,0][kind],wb=[1,1.4,2.8][kind];
    const hi=hi0-(hi0-lo)*pick(0,.14),flipS=sign()>0,r0=min(hi-(hi-lo)*.2,max(lo,mix(lo,hi-(hi-lo)*.42,zoom*.8)+pick(-.16,.16)*(hi-lo))),po=pick(-.14,.14);
    const f=[
      (r,x)=>r*x*(1-x),
      (r,x)=>exp(-6.2*x*x)-r,
      (r,x)=>x*exp(r*(1-x))
    ][kind];
    // fixed simulation grid: parameter across NR cells, state up NV cells, whatever the canvas size
    // (a page background: a third of the cells each way and of the steps, so each cell gathers about as many)
    const pg=!!state.page,NR=pg?640:1920,NV=pg?360:1080,OW=pg?640:1920,OH=pg?360:1080,key=[seed,kind,v.zoom,pg]+'';
    // the grids depend only on the seed, the map and the zoom: glow, mirror, orientation and colours reuse them
    let S=paint.bifurcation;
    if(!S||S.key!==key){
      paint.bifurcation=null;
      const sub=NR*2,steps=pg?700:2000,dens=new Float32Array(NR*NV),cnt=new Int32Array(16*NV);
      const rj=random(11);
      // the hits of 16 columns at a time are counted in a small block, then copied out a row at a time
      // (each long loop is its own small function: WebKit can leave a long loop written inline in a big function in a slow tier)
      const x00=[.5,.1,1][kind];
      const column=c=>{
        const r=r0+(hi-r0)*(c+.5)/sub;let x=x00+(rj()-.5)*.1;
        for(let i=0;i<300;i++)x=f(r,x);
        const cb=(c>>1)&15;
        for(let i=0;i<steps;i++){
          x=f(r,x);
          const yy=(x-wa)/(wb-wa),j=round((flipS?yy:1-yy)*(NV-1)+(rj()-.5)*1.2);
          if(j>=0&&j<NV)cnt[j*16+cb]++;
        }
      };
      for(let c=0;c<sub;c++){
        column(c);
        if((c&31)===31){const c0=(c>>1)-15;for(let j=0;j<NV;j++)for(let b=0;b<16;b++)dens[j*NR+c0+b]=cnt[j*16+b];cnt.fill(0)}
      }
      const blurV=(src,r,out)=>{
        const wgt=r+1,acc=new Float64Array(NR);
        for(let j=0;j<NV;j++){
          acc.fill(0);
          for(let d=-r;d<=r;d++){const jj=j+d;if(jj<0||jj>=NV)continue;const o=jj*NR,w=wgt-abs(d);for(let i=0;i<NR;i++)acc[i]+=src[o+i]*w}
          const o=j*NR;for(let i=0;i<NR;i++)out[o+i]=acc[i]/(wgt*wgt);
        }
        return out;
      };
      const bl=blurV(dens,pg?1:2,new Float32Array(NR*NV));
      // soft glow: a wide box blur in both directions
      const box=(src,r,tmp,out)=>{
        const inv=1/(2*r+1),acc=new Float64Array(NR);
        for(let j=0;j<NV;j++){let a=0;const o=j*NR;for(let i=-r;i<=r;i++)a+=src[o+min(NR-1,max(0,i))];
          for(let i=0;i<NR;i++){tmp[o+i]=a*inv;a+=src[o+min(NR-1,i+r+1)]-src[o+max(0,i-r)]}}
        // down the columns, a row at a time
        for(let j=-r;j<=r;j++){const o=min(NV-1,max(0,j))*NR;for(let i=0;i<NR;i++)acc[i]+=tmp[o+i]}
        for(let j=0;j<NV;j++){const o=j*NR,o1=min(NV-1,j+r+1)*NR,o0=max(0,j-r)*NR;
          for(let i=0;i<NR;i++){out[o+i]=acc[i]*inv;acc[i]+=tmp[o1+i]-tmp[o0+i]}}
        return out;
      };
      const gr=pg?2:7,tmp=new Float32Array(NR*NV),gl=box(box(bl,gr,tmp,dens),gr,tmp,dens);
      const peaks=()=>{
        let mx=0,mg=0,top=0;for(let i=0;i<bl.length;i+=3){if(bl[i]>mx)mx=bl[i];if(gl[i]>mg)mg=gl[i]}
        for(let i=0;i<bl.length;i++)if(bl[i]>top)top=bl[i];
        return {key,bl,gl,mx,mg,top};
      };
      S=paint.bifurcation=peaks();
    }
    const {bl,gl,mx,mg,top}=S,wq=pg?4:9;
    const lm=Math.log(1+mx*.3),lg=Math.log(1+mg*.3),b0=rgb(p[0]),b1=rgb(blend(p[0],p[1],.7));
    // bl is always a whole number k of ninths (quarters on a page), stored as a float: its tone terms come from tables by k
    const nk=round(top*wq)+1,t3=new Float64Array(nk),tk=new Float64Array(nk);
    for(let k=0;k<nk;k++){const t=Math.log(1+Math.fround(k/wq)*.3)/lm;t3[k]=.3*t;tk[k]=pow(t,.62)}
    const cu=new Float64Array(NR),cgi=new Int32Array(NR);
    for(let rc=0;rc<NR;rc++){const u=rc/NR;cu[rc]=.2+po+.48*u;cgi[rc]=round(512*sat(.3+po+.5*u))}
    const img=offscreen(OW,OH),X=img.getContext('2d'),id2=X.createImageData(OW,OH),dd=id2.data;
    const shadeRow=py=>{for(let px=0,k=4*py*OW;px<OW;px++,k+=4){
      const fv=horiz?(py+.5)/OH:(px+.5)/OW,mv=mirror?.5*abs(2*fv-1):fv;
      const vr=min(NV-1,floor(mv*NV)),rc=horiz?px:min(NR-1,floor((py+.5)*NR/OH)),q=vr*NR+rc;
      const ux=(px+.5-OW*.55)/OW,uy=(py+.5-OH/2)/OH,vg=sat(1-sqrt(ux*ux+uy*uy)*.9);
      const bq=bl[q],gq=gl[q];
      if(bq===0&&(gq===0||!glow)){for(let m=0;m<3;m++)dd[k+m]=b0[m]+(b1[m]-b0[m])*vg;dd[k+3]=255;continue}
      const kb=round(bq*wq),c=rgbRamp[round(512*sat(cu[rc]+t3[kb]))],cg=rgbRamp[cgi[rc]];
      const kk=tk[kb],kg=glow?min(1,pow(Math.log(1+gq*.3)/lg,.9)*glow*1.15):0;
      for(let m=0;m<3;m++){
        let a=b0[m]+(b1[m]-b0[m])*vg;
        a+=(cg[m]-a)*kg;
        a+=(c[m]-a)*kk;
        dd[k+m]=a;
      }
      dd[k+3]=255;
    }};
    for(let py=0;py<OH;py++)shadeRow(py);
    X.putImageData(id2,0,0);
    C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';
    C.drawImage(img,0,0,W,H);
  }
