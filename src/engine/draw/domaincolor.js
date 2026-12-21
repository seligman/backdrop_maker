  function domaincolor(){
    const nz=round(v.zeros),np=round(v.poles),S=2.25*100/v.zoom,twist=v.twist/100,rings=!!v.rings,lines=!!v.lines;
    const cx=pick(-.4,.4),cy=pick(-.3,.3),zr=[],pl=[],rp=random(3);
    // zeros and poles sit on a loose ring of radius .3 to 1.6, kept apart so no knot swallows another
    const place=(list,n)=>{
      for(let i=0;i<n;i++){
        for(let tries=0;tries<30;tries++){
          const a=rp()*T,r=mix(.3,1.6,rp()),q=[cos(a)*r,sin(a)*r];
          if(list.every(o=>hypot(o[0]-q[0],o[1]-q[1])>.45)||tries===29){list.push(q);break}
        }
      }
    };
    place(zr,nz);place(pl,np);
    const cr=pick(-.12,.12)*twist,ci=pick(.25,.55)*sign()*twist;
    const b0=rgb(p[0]),b1=rgb(blend(p[0],p[1],.45));
    // evaluated at every output pixel, where field() samples, so exports stay sharp; the knots' log and atan2 terms
    // fold into products, so a pixel costs one log and one atan2 however many knots there are
    const w=canvas.width,h=canvas.height,img=C.createImageData(w,h),dd=img.data,k0=nz*2,kn=k0+np*2,kx=new Float64Array(kn);
    for(let q=0;q<nz;q++){kx[2*q]=zr[q][0];kx[2*q+1]=zr[q][1]}
    for(let q=0;q<np;q++){kx[k0+2*q]=pl[q][0];kx[k0+2*q+1]=pl[q][1]}
    const Lg=Math.log,At=Math.atan2,R2=W/2,H2=H/2,xs=new Float64Array(w),ds=new Float64Array(w);
    for(let i=0;i<w;i++){const px=(i+.5)*W/w;xs[i]=(px-R2)/540*S+cx;ds[i]=(px-R2)*(px-R2)}
    for(let j=0,k=0;j<h;j++){
      const py=(j+.5)*H/h,y=(py-H2)/540*S+cy,dy2=(py-H2)*(py-H2);
      for(let i=0;i<w;i++,k+=4){
        const x=xs[i];
        // re + i im: the product of each (z - zero) and conj(z - pole), its angle the phases' sum; mz, mp: squared moduli
        let re=1,im=0,mz=1,mp=1;
        for(let q=0;q<k0;q+=2){const a=x-kx[q],b=y-kx[q+1],r=re*a-im*b;im=re*b+im*a;re=r;mz*=a*a+b*b+1e-12}
        for(let q=k0;q<kn;q+=2){const a=x-kx[q],b=y-kx[q+1],r=re*a+im*b;im=im*a-re*b;re=r;mp*=a*a+b*b+1e-12}
        const lm=cr*x-ci*y+.5*Lg(mz/mp),ph=ci*x+cr*y+At(im,re);
        const t=((ph/T)%1+1)%1,u=.5+.5*cos(T*t);
        const ring=rings?.6+.4*cos(T*lm*.9):.85,ph2=abs((t*10)%1-.5);
        const line=lines?.84+.16*smooth(sat(ph2*9)):1;
        const f=sat(1-abs(lm)/9);
        const c=rgbRamp[round(512*sat(u*.85+.1))];
        const vg=sat(1-sqrt(ds[i]+dy2)/1250),e=sat((.55+.45*ring)*line*(.55+.45*f)*(.6+.4*vg));
        for(let m=0;m<3;m++){
          const bgm=b1[m]+(b0[m]-b1[m])*(1-vg);
          dd[k+m]=bgm+(c[m]-bgm)*e;
        }
        dd[k+3]=255;
      }
    }
    C.putImageData(img,0,0);
  }
