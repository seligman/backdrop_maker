  function rainwindow(){
    const cw=canvas.width,ch=canvas.height,fog=v.fog/100;
    rect(vertical(0,H,blend(p[0],p[1],.35),p[0],blend(p[0],p[1],.6)));
    const lr=random(11),nl=v.lights;
    for(let i=0;i<nl;i++){
      const x=lr()*W,y=H*(.35+.65*lr()**.8),r=lr()**2.2*38+8,c=shade(.55+.45*lr()),a=.55+.45*lr();
      halo(x,y,r*2.4,c,a*.6);
      C.fillStyle=radial(x,y,r,alpha(c,a),[.8,alpha(c,a*.9)],alpha(c,0));C.fillRect(x-r,y-r,2*r,2*r);
    }
    for(let i=0,n=round(nl*.15);i<n;i++){
      const x=lr()*W,y=H*(.55+.4*lr()),w=lr()*3+2,l=60+lr()*220,c=shade(.7+.3*lr());
      C.fillStyle=linear(x,y,x,y+l,alpha(c,0),alpha(c,.5),alpha(c,0));C.fillRect(x,y,w,l);
    }
    for(let i=0,n=round(nl*.7);i<n;i++){
      const x=lr()*W,y=H*(.3+.5*lr()),c=shade(.6+.4*lr());
      halo(x,y,14,c,.5);circle(x,y,2+lr()*3.5,alpha(c,1));
    }
    // the fogged glass: a Gaussian blur (standard deviation br) of the picture so far, worked out in JS so that every
    // browser draws the same (Safari has no ctx.filter, and its one-step shrink samples rather than averages, leaving
    // square blocks). The picture is summed into k x k cells, blurred by three boxes each way and stretched back over itself
    const br=(5+17*fog)*s;
    C.save();C.setTransform(1,0,0,1,0,0);
    const A=offscreen(cw,ch);A.getContext('2d').drawImage(canvas,0,0);   // the sharp copy the drops show
    let k=1;while(k*4<=br)k*=2;   // br is 2 to 4 cells (or k is 1), so the stretch leaves no trace of them
    // each box has fractional ends, so the three give exactly the variance left after the shrink and the stretch
    const v3=(br*br-(k*k-1)/4)/(k*k)/3,r=floor((sqrt(1+12*v3)-1)/2),al=(2*r+1)*(r*(r+1)/3-v3)/(2*(v3-(r+1)*(r+1))),nm=1/(2*r+1+2*al);
    // a border of pd empty cells takes the spread past the edges, as a ctx.filter blur over a transparent ground does
    const sw=Math.ceil(cw/k),sh=Math.ceil(ch/k),pd=4*r+4,SW=sw+2*pd,SH=sh+2*pd,f=new Float32Array(SW*SH*3),g=new Float32Array(SW*SH*3),cx=new Int32Array(cw);
    for(let x=0;x<cw;x++)cx[x]=((x/k|0)+pd)*3;
    // read in strips of about 4 million pixels, so a huge export never reads all of them at once
    for(let y0=0,sy=k*Math.ceil((1<<22)/cw/k);y0<ch;y0+=sy){
      const hh=min(sy,ch-y0),d=C.getImageData(0,y0,cw,hh).data;
      for(let y=0,i=0;y<hh;y++){const o=(((y0+y)/k|0)+pd)*SW*3;for(let x=0;x<cw;x++,i+=4){const j=o+cx[x];f[j]+=d[i];f[j+1]+=d[i+1];f[j+2]+=d[i+2]}}
    }
    // one box over len items of m values each, from a[o] into b; the first and last r+1 items are left as they are
    const run=(a,b,o,len,m,acc)=>{
      acc.fill(0);for(let t=0;t<=2*r;t++)for(let c=0,q=o+t*m;c<m;c++)acc[c]+=a[q+c];
      for(let i=r+1;i<len-r-1;i++){
        const p=o+i*m,u=p-(r+1)*m,w=p+r*m,x=w+m;
        for(let c=0;c<m;c++){const t=acc[c]+=a[w+c]-a[u+c];b[p+c]=(t+al*(a[u+c]+a[x+c]))*nm}
      }
    };
    const a3=new Float64Array(3),aR=new Float64Array(SW*3),a1=new Float64Array(1);
    for(let t=0;t<3;t++){for(let y=0;y<SH;y++)run(f,g,y*SW*3,SW,3,a3);run(g,f,0,SH,SW*3,aR)}
    // how many pixels each cell holds (k x k, fewer at the far edges), blurred the same way: one row and one column do
    const cnt=(n,full,len)=>{let q=new Float32Array(len),z=new Float32Array(len);for(let i=0;i<n;i++)q[i+pd]=min(k,full-i*k);for(let t=0;t<3;t++){run(q,z,0,len,1,a1);[q,z]=[z,q]}return q};
    const bx=cnt(sw,cw,SW),by=cnt(sh,ch,SH);
    const S=offscreen(sw,sh),Sc=S.getContext('2d'),im=Sc.createImageData(sw,sh),dd=im.data,kk=255/(k*k);
    for(let y=0,i=0;y<sh;y++)for(let x=0;x<sw;x++,i+=4){
      const j=((y+pd)*SW+x+pd)*3,n=bx[x+pd]*by[y+pd],u=n>0?1/n:0;
      dd[i]=f[j]*u;dd[i+1]=f[j+1]*u;dd[i+2]=f[j+2]*u;dd[i+3]=n*kk;
    }
    Sc.putImageData(im,0,0);
    C.imageSmoothingEnabled=true;C.imageSmoothingQuality='low';
    C.drawImage(S,0,0,sw,sh,0,0,sw*k,sh*k);
    C.restore();
    const veil=blend(p[1],p[2],.4);
    rect(vertical(0,H,alpha(veil,.04+.1*fog),alpha(veil,.08+.2*fog)));
    const dr=random(21);
    const drop=(x,y,r,k,hl)=>{
      const ry=r*1.28;
      C.save();C.beginPath();C.ellipse(x,y,r,ry,0,0,T);C.clip();
      C.translate(x,y);C.scale(1,-1);
      const hw=r*1.05/k,hh=ry*1.05/k;
      C.drawImage(A,(x-hw)*s,(y-hh)*s,2*hw*s,2*hh*s,-r*1.05,-ry*1.05,2.1*r,2.1*ry);
      C.restore();
      C.save();C.beginPath();C.ellipse(x,y,r,ry,0,0,T);C.clip();
      C.fillStyle=linear(x,y-ry,x,y+ry,alpha(p[0],.35),alpha(p[0],0),alpha(p[4],.16));C.fillRect(x-r,y-ry,2*r,2*ry);
      C.restore();
      C.beginPath();C.ellipse(x,y,r,ry,0,0,T);line(p[0],max(.8,r*.12),.5);
      if(hl&&r>3){C.beginPath();C.ellipse(x-r*.25,y-ry*.35,r*.45,ry*.4,0,P*1.05,P*1.6);line(p[4],max(.8,r*.16),.75)}
    };
    const ts=[];
    for(let i=0;i<v.trails;i++){ts.push([dr()*W,H*(.2+.75*dr()),9+dr()*7,80+dr()*340,dr()*T,dr()*T])}
    for(const [x,y,r,len,ph,ph2] of ts){
      const w=1.6+r*.17,pts=[];
      for(let t=0;t<=len;t+=8){pts.push([x+sin(t*.03+ph)*3+sin(t*.011+ph2)*4,y-t])}
      const L=pts.map(q=>[q[0]-w,q[1]]),Rr=pts.map(q=>[q[0]+w,q[1]]).reverse();
      C.save();path(L.concat(Rr),true);C.clip();
      C.drawImage(A,0,0,W,H);
      C.restore();
      path(pts);line(p[4],.8,.12);
      for(let t=30;t<len;t+=22+dr()*30){const q=pts[floor(t/8)];if(q)drop(q[0]+(dr()-.5)*5,q[1],1+dr()*1.4,2,false)}
    }
    for(let i=0;i<v.rain;i++){
      const u=dr(),r=3+11*u**3.2,x=dr()*W,y=H*(.04+.96*dr());
      drop(x,y,r,1.7,true);
    }
    for(const [x,y,r] of ts)drop(x,y,r,1.7,true);
    rect(radial(W/2,H/2,hypot(W,H)*.55,alpha(p[0],0),[.6,alpha(p[0],.05)],alpha(p[0],.55)));
  }
