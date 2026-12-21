  function standardmap(){
    // Orbits are traced in map space and binned on a grid of at least 1280 x 720 cells (up to 2560 x 1440 on a larger
    // canvas, so big exports stay sharp), then scaled to the canvas. A page background draws the first 40% of the orbits
    // (600 at most), every other step of each, on a 640 x 360 grid.
    const pv=!!state.page,aw=pv?640:min(2560,max(1280,canvas.width)),ah=round(aw*9/16),ag=W/aw,per=1080*v.zoom*.01,pg=per/ag;
    const DH=new Float32Array(aw*ah*2);   // per cell: orbit weight, then weight times hue
    const rs=random(53),offx=rs()*pg,offy=rs()*pg,Kk=v.kick*.01*(.95+.1*rs()),orbits=pv?min(600,round(v.orbits*.4)):v.orbits,steps=2600,sk=pv?2:1,G=40,seen=new Uint8Array(G*G);
    const tx=new Float32Array(steps),ty=new Float32Array(steps),ro=random(52);
    const mist=v.mist*.01,byOrbit=v.color===0,cx0=offx+aw/2,cy0=offy+ah/2;
    // (Each long loop is its own small function: WebKit can leave a long loop written inline in a big function in a slow tier.)
    const orbit=()=>{
      let th=ro()*T,pp=(ro()-.5)*T,mp=0;
      seen.fill(0);let cells=0;
      for(let s=0;s<steps;s++){
        // both wraps move by at most one turn, so a comparison does what subtracting T*floor(x/T) did, without the division
        pp+=Kk*sin(th);if(pp+P<0)pp+=T;else if(pp+P>=T)pp-=T;
        th+=pp;if(th<0)th+=T;else if(th>=T)th-=T;
        tx[s]=th;ty[s]=pp;mp+=abs(pp);
        const g=((th/T*G)|0)*G+(((pp+P)/T*G)|0);if(!seen[g]){seen[g]=1;cells++}
      }
      const chaotic=cells>G*G*.2,hue=chaotic?.1+.4*mist:byOrbit?.35+.65*ro():.3+.7*sat(mp/steps/P*1.1),wt=chaotic?(.5+mist*1.6):1,hw=hue*wt;
      bin(wt,hw);
    };
    const bin=(wt,hw)=>{
      for(let s=0;s<steps;s+=sk){
        const X=cx0+(tx[s]-P)/T*pg,Y=cy0+ty[s]/T*pg;
        // the copies one period apart, left to right and top to bottom: stop at the first past the far edge
        for(let ky=-1;ky<=1;ky++){
          const yy=(Y+ky*pg)|0;if(yy>=ah)break;if(yy<0)continue;
          const r=yy*aw;
          for(let kx=-2;kx<=2;kx++){
            const xx=(X+kx*pg)|0;if(xx>=aw)break;
            if(xx>=0){const q=2*(r+xx);DH[q]+=wt;DH[q+1]+=hw}
          }
        }
      }
    };
    for(let o=0;o<orbits;o++)orbit();
    // Each cell gathers the points in a square 4.5 units wide around it (3 x 3 cells on the 1280 grid). A page gathers 10.5
    // units (3.5 cells): kd below keeps the sea's tone, and its fewer rings come out about as bright as the studio's, only wider.
    // A finer grid widens that by a second, averaging box, standing in for the 1280 grid's own 1.5-unit cells, so that
    // single points stay soft dots. The weights wk go along each row into a ring of rows, then down the rows.
    const box=(w,f)=>{const r=w/2-.5,n=floor(r+1e-9),e=r-n>1e-9?r-n:0,o=[];for(let k=-n-(e?1:0);k<=n+(e?1:0);k++)o.push((abs(k)>n?e:1)*f);return o};
    const bs=pv?10.5:4.5,xs=sqrt(max(0,2.25-ag*ag))/ag;let wk=box(bs/ag,1);
    if(xs>1){const b2=box(xs,1/xs),c=Array(wk.length+b2.length-1).fill(0);wk.forEach((s,i)=>b2.forEach((u,j)=>c[i+j]+=s*u));wk=c}
    wk=Float64Array.from(wk);
    const m=(wk.length-1)/2,RN=2*m+1,ring=new Float64Array(RN*2*aw),kd=.034*(1800/orbits)*(4.5/bs)**2*sk;
    const hrow=j=>{
      const o=j*aw*2,b=(j%RN)*2*aw;
      for(let i=0;i<aw;i++){
        let d=0,a=0;
        for(let k=-m;k<=m;k++){const x=i+k;if(x>=0&&x<aw){const w=wk[k+m],q=o+2*x;d+=w*DH[q];a+=w*DH[q+1]}}
        ring[b+2*i]=d;ring[b+2*i+1]=a;
      }
    };
    const ex=new Float64Array(aw),ey=new Float64Array(ah);
    for(let i=0;i<aw;i++){const u=((i+.5)*ag-W/2)/1000;ex[i]=exp(-2*u*u)}
    for(let j=0;j<ah;j++){const u=((j+.5)*ag-H/2)/650;ey[j]=exp(-2*u*u)}
    const img=C.createImageData(aw,ah),dat=img.data,acc=new Float64Array(2*aw);
    for(let j=-m;j<m;j++)if(j>=0&&j<ah)hrow(j);
    const shadeRow=j=>{
      if(j+m<ah)hrow(j+m);
      acc.fill(0);
      for(let t=-m;t<=m;t++){
        const y=j+t;if(y<0||y>=ah)continue;
        const w=wk[t+m],b=(y%RN)*2*aw;
        for(let i=0;i<2*aw;i++)acc[i]+=w*ring[b+i];
      }
      const ej=ey[j];
      for(let i=0,k=4*j*aw;i<aw;i++,k+=4){
        const d=acc[2*i],bg=.05+.07*ex[i]*ej;
        const c=rgbRamp[round(512*sat(d?bg+(1-exp(-d*kd))*(.06+.9*pow(acc[2*i+1]/d,1.6)):bg))];
        dat[k]=c[0];dat[k+1]=c[1];dat[k+2]=c[2];dat[k+3]=255;
      }
    };
    for(let j=0;j<ah;j++)shadeRow(j);
    if(aw===canvas.width&&ah===canvas.height){C.putImageData(img,0,0);return}
    const oc=offscreen(aw,ah);oc.getContext('2d').putImageData(img,0,0);
    C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';
    C.drawImage(oc,0,0,W,H);
  }
