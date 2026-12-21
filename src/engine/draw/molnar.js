  function molnar(){
    field((x,y)=>.025+.035*(noise(x*.9+seed%50,y*.9)*.5+.5)+.03*(noise(x*.0045+seed%31,y*.0045)*.5+.5)-.03*hypot((x-W/2)/1300,(y-H/2)/800)**2);
    const cols=v.cols,cw=W/cols,rows=Math.ceil(H/cw-.3),ch=cw,gy=(H-rows*ch)/2,rj=random(81),rw=random(82),rg=random(83);
    const wob=v.wobble*.01,gap=wob*.5,tilt=v.tilt*rad;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const cx=(i+.5)*cw+(rj()-.5)*.12*cw,cy=gy+(j+.5)*ch+(rj()-.5)*.12*ch;
      const n=floor(mix(max(3,v.rings-3),v.rings+.99,rj())),h0=min(cw,ch)*.43;
      // hue drifts slowly across the grid, so neighbours are close cousins
      const hue=sat(.05+1.05*(noise(i*.45+4,j*.45+9)*.5+.5)),acc=rg()<.12,base=(rj()-.5)*tilt;
      let ox=0,oy=0,rot=base;
      C.save();C.translate(cx,cy);C.rotate(base);
      poly([[-h0,-h0],[h0,-h0],[h0,h0],[-h0,h0]],alpha(p[1],.14+.3*hue));
      C.restore();
      for(let k=0;k<n;k++){
        const hs=h0*(1-k/n);
        ox+=(rw()*2-1)*.075*wob*h0*k;oy+=(rw()*2-1)*.075*wob*h0*k;rot+=(rw()*2-1)*.075*wob*k*.7;
        if(k>1&&rg()<gap*.35)continue;
        const col=acc&&k%3==0?shade(1):shade(.3+.5*hue+.18*(k/n)),open=rg()<gap?floor(rg()*4):-1;
        C.save();C.translate(cx+ox,cy+oy);C.rotate(rot);
        const c4=[[-hs,-hs],[hs,-hs],[hs,hs],[-hs,hs]];
        C.beginPath();
        for(let e=0;e<4;e++){if(e==open)continue;C.moveTo(...c4[e]);C.lineTo(...c4[(e+1)%4])}
        line(col,v.line*(1.3-.5*k/n)*(acc&&k%3==0?1.3:1),.92);
        C.restore();
      }
    }
  }
