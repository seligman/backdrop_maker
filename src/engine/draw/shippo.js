  function shippo(){
    const S=v.size,rk=pick(.94,1.12),r=S/Math.SQRT2*rk,ph=pick(0,100),mode=v.fill|0,spread=v.spread/100,lw=v.line,studs=!!v.studs;
    const rot=pick(-.45,.45),fx=pick(.2,.8)*W,fy=pick(.2,.8)*H,ramp0=pick(0,.25),dir=pick(0,T),dxv=cos(dir),dyv=sin(dir);
    rect(vertical(0,H,p[0],blend(p[0],p[1],.5)));
    const ext=Math.ceil(hypot(W,H)/S/2)+2,cx0=W/2,cy0=H/2;
    C.save();C.translate(cx0,cy0);C.rotate(rot);C.translate(-pick(0,S),-pick(0,S));
    // tint field: a smooth sweep across the sheet plus a bright focus, in sheet coordinates
    const world=(x,y)=>{const a=cos(rot),b=sin(rot),X=cx0+x*a-y*b,Y=cy0+x*b+y*a;return [X,Y]};
    const drift=(x,y)=>{
      const [X,Y]=world(x,y),sweep=sat(.5+((X-W/2)*dxv+(Y-H/2)*dyv)/hypot(W,H)*1.3);
      const foc=sat(1-hypot(X-fx,Y-fy)/(W*.7));
      return sat(.65*sweep+.55*foc*foc);
    };
    const tone=(i,j,x,y)=>{
      const k=(((i+j+floor((noise(i*.3+ph,j*.3)+1)*1.5))%3)+3)%3;
      return sat(.18+ramp0+.12*k*(.4+.6*spread)+.55*spread*drift(x,y)+.04*noise(i*.9,j*.9));
    };
    const ring=(i,j)=>{C.beginPath();C.arc(i*S,j*S,r,0,T)};
    if(mode===0){
      for(let j=-ext;j<=ext;j++)for(let i=-ext;i<=ext;i++){
        const x=i*S,y=j*S;ring(i,j);C.globalAlpha=.3+.4*drift(x,y)*spread+.12;C.fillStyle=shade(tone(i,j,x,y));C.fill();
      }
    }else if(mode===1){
      for(let j=-ext;j<=ext;j++)for(let i=-ext;i<=ext;i++){
        for(let d=0;d<2;d++){
          const a=[i,j],b=d?[i,j+1]:[i+1,j],cx=(a[0]+b[0])*S/2,cy=(a[1]+b[1])*S/2;
          C.save();C.beginPath();C.arc(a[0]*S,a[1]*S,r,0,T);C.clip();
          C.beginPath();C.arc(b[0]*S,b[1]*S,r,0,T);
          C.globalAlpha=.55+.3*drift(cx,cy)*spread;C.fillStyle=shade(tone(i,j,cx,cy)+.08*d);C.fill();C.restore();
        }
      }
    }
    C.globalAlpha=1;
    for(let j=-ext;j<=ext;j++)for(let i=-ext;i<=ext;i++){
      const dr=drift(i*S,j*S);
      ring(i,j);C.lineWidth=lw*(.8+.5*dr);C.strokeStyle=alpha(blend(p[3],p[4],.3+.7*dr),.55+.4*dr);C.stroke();
    }
    if(studs){
      const d=max(6,S*.12);
      for(let j=-ext;j<=ext;j++)for(let i=-ext;i<=ext;i++){
        const x=(i+.5)*S,y=(j+.5)*S;
        C.beginPath();C.moveTo(x,y-d);C.lineTo(x+d,y);C.lineTo(x,y+d);C.lineTo(x-d,y);C.closePath();C.fillStyle=alpha(p[4],.9);C.fill();
        C.lineWidth=1.2;C.strokeStyle=alpha(p[0],.6);C.stroke();
        circle(i*S,j*S,max(3,S*.045),alpha(p[4],.95));
      }
    }
    C.restore();
    rect(radial(W/2,H/2,1250,alpha(p[0],0),[.6,alpha(p[0],.1)],alpha(p[0],.55)));
  }
