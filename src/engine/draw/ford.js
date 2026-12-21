  function ford(){
    const dust=random(51),pr=random(52);
    // no 1/2, 1/3, 2/3 (the mirror image of 1/3), 3/5 or 5/8 (next to the golden ratio), nor 2/5, 3/7 or 4/9: a mirror
    // image flips jit, so those can line up with the golden ratio's mirror image or with 1/2's. At the default window
    // width or narrower, a seed's seeded fraction never repeats its picture of a fixed option, nor that one's mirror image
    const fr=[[1,4],[3,4],[5,6],[1,5],[0,1],[2,7],[1,7],[6,7]][floor(pr()*8)],tint=floor(pr()*4),jit=(pr()-.5)*.14;
    const c=+v.focus===0?fr[0]/fr[1]:[0,.5,1/3,.6180339887][+v.focus];
    const w=v.zoom*.01,x0=c-w/2+jit*w,s=W/w,base=H*.66;
    C.fillStyle=vertical(0,base,p[0],blend(p[0],p[1],.8),p[1]);C.fillRect(0,0,W,base+1);
    C.save();C.translate(W/2,base);C.scale(1,.22);halo(0,0,W*.7,p[2],.55);C.restore();
    C.fillStyle=vertical(base,H,blend(p[1],p[2],.4),blend(p[0],p[1],.5),p[0]);C.fillRect(0,base,W,H-base);
    const gcd=(a,b)=>b?gcd(b,a%b):abs(a);
    const Q=floor(sqrt(s/2)),cir=[];
    for(let q=1;q<=Q;q++){
      const r=s/(2*q*q);
      for(let pp=floor(x0*q)-1;pp<=Math.ceil((x0+w)*q)+1;pp++){
        if(gcd(pp,q)!==1)continue;
        const x=(pp/q-x0)*s;
        if(x<-r||x>W+r)continue;
        cir.push([x,r,q]);
      }
    }
    const colFor=q=>q===1?p[3]:q===2?p[2]:[p[2],p[3],p[4],p[1]][(q+1+tint)%4];
    const bubble=(x,y,r,q,refl)=>{
      const col=colFor(q);
      if(r<1.8){circle(x,y,max(.6,r),alpha(refl?p[2]:col,refl?.4:.8));return}
      C.beginPath();C.arc(x,y,r,0,T);
      C.fillStyle=stops(C.createRadialGradient(x-r*.35,y-r*.4,r*.04,x,y,r),[[0,alpha(p[4],.42)],[.55,alpha(col,.3)],[.9,alpha(col,.5)],[1,alpha(col,.66)]]);
      C.fill();
      C.lineWidth=max(.8,min(2,r*.02));C.strokeStyle=alpha(p[4],.5);C.stroke();
      if(r>5){C.beginPath();C.arc(x,y,r*.88,P*1.1,P*1.55);C.lineWidth=max(1,r*.03);C.strokeStyle=alpha(p[4],.35);C.stroke()}
    };
    // reflection
    if(v.mirror){
      C.save();C.beginPath();C.rect(0,base,W,H-base);C.clip();
      C.translate(0,base);C.scale(1,-.62);C.translate(0,-base);
      C.globalAlpha=.35;
      for(const [x,r,q] of cir)bubble(x,base-r,r,q,true);
      C.restore();C.globalAlpha=1;
      C.fillStyle=vertical(base,base+H*.2,alpha(p[1],0),alpha(p[0],.7));
      C.fillRect(0,base,W,H-base);
    }
    C.beginPath();C.moveTo(0,base);C.lineTo(W,base);line(p[3],1.2,.35);
    // Farey arcs: a semicircle joins each pair of neighbouring fractions
    if(v.arcs){
      const Ql=floor(sqrt(s/1.2));
      C.beginPath();
      const arc=(a,b,cc,d)=>{
        const xa=(a/b-x0)*s,xb=(cc/d-x0)*s,rr=(xb-xa)/2;
        if(xb<-10||xa>W+10||rr<1.5)return;
        C.moveTo(xb,base);C.arc((xa+xb)/2,base,rr,0,-P,true);
        if(b+d<=Ql){arc(a,b,a+cc,b+d);arc(a+cc,b+d,cc,d)}
      };
      for(let n=floor(x0)-1;n<=Math.ceil(x0+w)+1;n++)arc(n,1,n+1,1);
      line(p[3],1.1,.3);
    }
    for(const [x,r,q] of cir)bubble(x,base-r,r,q,false);
    for(let i=0;i<260;i++)circle(dust()*W,base-dust()*H*.62,.6+dust(),alpha(p[4],.15+.35*dust()));
  }
