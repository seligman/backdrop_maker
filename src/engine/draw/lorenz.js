  function lorenz(){
    const dark=rgb(p[0]).reduce((a,b)=>a+b)<430,sys=v.system|0,NT=round(v.trails),glow=!!v.glow;
    const yaw=(v.angle+pick(-15,15))*rad,pitch=(v.tilt+pick(-8,8))*rad,side=sign(),offx=pick(.05,.12)*side,rt=random(14);
    const F=[
      (x,y,z,o)=>{o[0]=10*(y-x);o[1]=x*(28-z)-y;o[2]=x*y-8/3*z},
      (x,y,z,o)=>{o[0]=(z-.7)*x-3.5*y;o[1]=3.5*x+(z-.7)*y;o[2]=.6+.95*z-z*z*z/3-(x*x+y*y)*(1+.25*z)+.1*z*x*x*x},
      (x,y,z,o)=>{o[0]=Math.sin(y)-.19*x;o[1]=Math.sin(z)-.19*y;o[2]=Math.sin(x)-.19*z}
    ][sys],dt=[.01,.012,.09][sys],STEPS=[34000,34000,12000][sys];
    const k1=[0,0,0],k2=[0,0,0],k3=[0,0,0],k4=[0,0,0],tr=[];
    // (Each long loop is its own small function: WebKit can leave a long loop written inline in a big function in a slow tier.)
    let mx=0,my=0,mz=0;
    const trail=(x,y,z)=>{
      const a=new Float32Array(STEPS*3);let sx=mx,sy=my,sz=mz;
      for(let i=-1500;i<STEPS;i++){
        F(x,y,z,k1);F(x+dt/2*k1[0],y+dt/2*k1[1],z+dt/2*k1[2],k2);F(x+dt/2*k2[0],y+dt/2*k2[1],z+dt/2*k2[2],k3);F(x+dt*k3[0],y+dt*k3[1],z+dt*k3[2],k4);
        x+=dt/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]);y+=dt/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1]);z+=dt/6*(k1[2]+2*k2[2]+2*k3[2]+k4[2]);
        if(i>=0){a[3*i]=x;a[3*i+1]=y;a[3*i+2]=z;sx+=x;sy+=y;sz+=z}
      }
      mx=sx;my=sy;mz=sz;tr.push(a);
    };
    for(let t=0;t<NT;t++){
      if(sys===0)trail(1+rt()*.3,1+rt()*.3,1+rt()*.3);else if(sys===1)trail(.1+rt()*.05,rt()*.05,rt()*.05);else trail(1+rt()*.5,rt()*.5,rt()*.5);
    }
    const cnt=NT*STEPS;mx/=cnt;my/=cnt;mz/=cnt;
    // rotate and project, then fit the whole attractor into the frame
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,d0=1e9,d1=-1e9;
    const turn=a=>{
      let X0=x0,X1=x1,Y0=y0,Y1=y1,D0=d0,D1=d1;
      for(let i=0;i<STEPS;i++){
        const A=a[3*i]-mx,B=a[3*i+1]-my,Cc=a[3*i+2]-mz;
        const u=A*cy+B*sy,w=-A*sy+B*cy,px=u,py=w*cp+Cc*sp,pz=-w*sp+Cc*cp;
        a[3*i]=px;a[3*i+1]=py;a[3*i+2]=pz;
        if(px<X0)X0=px;if(px>X1)X1=px;if(py<Y0)Y0=py;if(py>Y1)Y1=py;if(pz<D0)D0=pz;if(pz>D1)D1=pz;
      }
      x0=X0;x1=X1;y0=Y0;y1=Y1;d0=D0;d1=D1;
    };
    for(const a of tr)turn(a);
    // Everything below happens on a grid of g cells per unit: 1920 x 1080 cells for a canvas up to 1920 wide (a smaller
    // canvas gets the same picture, scaled down), the canvas's own size up to 2560 above that, 640 x 360 for a page background
    // (which draws the trails through every other point, and splats along them every .9 cells rather than every .6).
    const sk=state.page?2:1,gap=state.page?.9:.6,GW=state.page?640:canvas.width>W?min(2560,canvas.width):W,GH=round(GW*9/16),g=GW/W;
    const sc=min(W*.6/(x1-x0),H*.84/(y1-y0))*g,ox=(W*(.5+offx)-(x0+x1)/2*sc/g)*g,oy=(H/2+(y0+y1)/2*sc/g)*g;
    const N=GW*GH,DD=new Float32Array(2*N);   // per cell: density, then density times depth
    const splat=a=>{
      let lx=a[0]*sc+ox,ly=oy-a[1]*sc,ld=a[2];
      for(let i=sk;i<STEPS;i+=sk){
        const px=a[3*i]*sc+ox,py=oy-a[3*i+1]*sc,dn=((a[3*i+2]+ld)/2-d0)/(d1-d0),wt=.2+.8*dn*dn;
        const len=hypot(px-lx,py-ly),m=Math.ceil(len/gap)||1,ws=wt*len/m*.5;
        for(let q=1;q<=m;q++){
          const t=q/m,ux=lx+(px-lx)*t,uy=ly+(py-ly)*t,ix=floor(ux),jy=floor(uy);
          if(ix<0||jy<0||ix>=GW-1||jy>=GH-1)continue;
          const fx=ux-ix,fy=uy-jy,k=2*(jy*GW+ix),k2=k+2*GW,wa=(1-fx)*(1-fy)*ws,wb=fx*(1-fy)*ws,wc=(1-fx)*fy*ws,wd=fx*fy*ws;
          DD[k]+=wa;DD[k+2]+=wb;DD[k2]+=wc;DD[k2+2]+=wd;
          DD[k+1]+=wa*dn;DD[k+3]+=wb*dn;DD[k2+1]+=wc*dn;DD[k2+3]+=wd*dn;
        }
        lx=px;ly=py;ld=a[3*i+2];
      }
    };
    for(const a of tr)splat(a);
    // A finer grid than 1920 makes up for its smaller cells with a slight 3-tap blur, so filaments keep their width in units.
    if(g>1){
      const a=(g*g-1)/12,b=1-2*a,row=new Float64Array(2*GW),col=new Float64Array(2*GW);
      const across=j=>{
        const o=2*j*GW;row.set(DD.subarray(o,o+2*GW));
        for(let i=0;i<2*GW;i++)DD[o+i]=b*row[i]+a*((i>1?row[i-2]:0)+(i<2*GW-2?row[i+2]:0));
      },down=j=>{
        const o=2*j*GW;
        for(let i=0;i<2*GW;i++){const c=DD[o+i];DD[o+i]=b*c+a*(col[i]+(j<GH-1?DD[o+2*GW+i]:0));col[i]=c}
      };
      for(let j=0;j<GH;j++)across(j);
      for(let j=0;j<GH;j++)down(j);
    }
    // a box blur of every st-th value of src into out (which may be src when st is 1)
    const blur=(src,st,r,tmp,out)=>{
      const inv=1/(2*r+1),acc=new Float64Array(GW);
      for(let j=0;j<GH;j++){let a=0;const o=j*GW;for(let i=-r;i<=r;i++)a+=src[st*(o+min(GW-1,max(0,i)))];
        for(let i=0;i<GW;i++){tmp[o+i]=a*inv;a+=src[st*(o+min(GW-1,i+r+1))]-src[st*(o+max(0,i-r))]}}
      // down the columns, a row at a time
      for(let j=-r;j<=r;j++){const o=min(GH-1,max(0,j))*GW;for(let i=0;i<GW;i++)acc[i]+=tmp[o+i]}
      for(let j=0;j<GH;j++){const o=j*GW,o1=min(GH-1,j+r+1)*GW,o0=max(0,j-r)*GW;
        for(let i=0;i<GW;i++){out[o+i]=acc[i]*inv;acc[i]+=tmp[o1+i]-tmp[o0+i]}}
      return out;
    };
    const br=round(9*g),gl=glow?new Float32Array(N):null;
    if(glow){const tm=new Float32Array(N);blur(DD,2,br,tm,gl);blur(gl,1,br,tm,gl)}
    const smp=new Float32Array(Math.ceil(N/7));let ns=0;for(let i=0;i<N;i+=7)if(DD[2*i]>1e-3)smp[ns++]=DD[2*i];smp.subarray(0,ns).sort();
    const ref=smp[floor(ns*.85)]||1,kk=pow(NT/8,.8)/ref,gk=glow?kk*60:0;
    const b0=rgb(p[0]),b1=rgb(blend(p[0],p[1],.55)),cxs=GW*(.5+offx);
    const id2=C.createImageData(GW,GH),dd=id2.data;
    const shadeRow=j=>{for(let i=0,q=j*GW,k=4*q;i<GW;i++,k+=4,q++){
      const ux=i-cxs,uy=j-GH/2,e=sat(sqrt(ux*ux+uy*uy)/(1150*g)),bb=1-e*e,dq=DD[2*q];
      // nothing here and no glow: just the background
      if(dq===0&&(!glow||gl[q]===0)){for(let m=0;m<3;m++)dd[k+m]=b0[m]+(b1[m]-b0[m])*bb;dd[k+3]=255;continue}
      const dn=dq>1e-4?DD[2*q+1]/dq:.5;
      const t=sat(1-exp(-dq*kk*1.1)),gg=glow?sat(1-exp(-gl[q]*gk)):0;
      const c=rgbRamp[round(512*sat(.3+.62*dn+.12*t))];
      for(let m=0;m<3;m++){
        let a=b0[m]+(b1[m]-b0[m])*bb;
        a+=(c[m]-a)*gg*.45;
        dd[k+m]=a+(c[m]-a)*t;
      }
      dd[k+3]=255;
    }};
    for(let j=0;j<GH;j++)shadeRow(j);
    if(GW===canvas.width&&GH===canvas.height){C.putImageData(id2,0,0);return}
    const img=offscreen(GW,GH);img.getContext('2d').putImageData(id2,0,0);
    C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';
    C.drawImage(img,0,0,W,H);
  }
