  function mondrian(){
    const lum=c=>{const q=rgb(c);return .2126*q[0]+.7152*q[1]+.0722*q[2]};
    const light=lum(p[4])>lum(p[0])?p[4]:p[0],ink=light===p[4]?p[0]:p[4];
    const cream=blend(light,p[2],.1),LW=v.line,texK=v.texture/100;
    const rt=random(1),rc=random(2),rb=random(3),rl=random(4);
    const maxD=floor(v.depth),leaves=[];
    const split=(x,y,w,h,d)=>{
      const big=w*h>W*H*.28&&min(w,h)>=300;
      if(!big&&(d>=maxD||(d>=2&&rt()<.24)||min(w,h)<150)){leaves.push([x,y,w,h]);return}
      const vert=w===h?rt()<.5:w>h*(rt()<.72?1:.6);
      const t=big?mix(.4,.6,rt()):rt()<.4?(rt()<.5?.382:.618):mix(.3,.7,rt());
      if(vert){split(x,y,w*t,h,d+1);split(x+w*t,y,w*(1-t),h,d+1)}
      else{split(x,y,w,h*t,d+1);split(x,y+h*t,w,h*(1-t),d+1)}
    };
    split(0,0,W,H,0);
    // colour: weights 3:2:1 on three palette tones, never more than one big block
    const amount=v.color/100,fills=leaves.map(()=>cream),area=l=>l[2]*l[3];
    const order=leaves.map((l,i)=>i).sort((a,b)=>area(leaves[b])-area(leaves[a]));
    let big=0;
    const tones=[p[1],p[2],p[3]];
    leaves.forEach((l,i)=>{
      const r=rc(),k=rc();
      if(r>=amount*.7)return;
      if(area(l)>W*H*.2){if(big)return;big=1}
      fills[i]=tones[k<.5?0:k<.83?1:2];
    });
    if(amount>.15){
      let have=fills.filter(f=>f!==cream).length;
      for(let j=1;have<2&&j<order.length;j++){fills[order[j]]=tones[have%3];have++}
    }
    rect(blend(light,ink,.05));
    leaves.forEach(([x,y,w,h],i)=>{
      const r=random(300+i),col=fills[i];
      const tint=col===cream?blend(col,r()<.5?p[2]:ink,r()*.05):blend(col,r()<.5?light:ink,r()*.08);
      C.fillStyle=tint;C.fillRect(x-1,y-1,w+2,h+2);
      C.save();C.beginPath();C.rect(x,y,w,h);C.clip();
      const horiz=r()<.62,lt=blend(tint,light,.7),dk=blend(tint,ink,.4),span=horiz?h:w,len=horiz?w:h;
      if(texK>0)for(let off=-r()*10;off<span+20;){
        const sw=pick(14,30),nb=floor(sw/2.4),sx=-r()*30,ex=len+r()*30;
        for(let bi=0;bi<nb;bi++){
          const pos=off+bi*sw/nb+r()*1.4,w0=sx+r()*40,w1=ex-r()*40,bd=(r()-.5)*2.4;
          C.beginPath();
          if(horiz){C.moveTo(x+w0,y+pos);C.quadraticCurveTo(x+(w0+w1)/2,y+pos+bd,x+w1,y+pos+(r()-.5)*1.4)}
          else{C.moveTo(x+pos,y+w0);C.quadraticCurveTo(x+pos+bd,y+(w0+w1)/2,x+pos+(r()-.5)*1.4,y+w1)}
          line(r()<.5?lt:dk,1+r()*1.6,(.07+.2*r())*texK);
        }
        // ridge of paint where the brush stopped
        for(const [dd,cc,aa] of [[0,dk,.34],[3,lt,.4]]){
          C.beginPath();
          if(horiz){C.moveTo(x,y+off+dd);C.lineTo(x+len,y+off+dd+(r()-.5)*2)}else{C.moveTo(x+off+dd,y);C.lineTo(x+off+dd+(r()-.5)*2,y+len)}
          line(cc,2.4,aa*texK);
        }
        off+=sw;
      }
      C.restore();
    });
    // canvas weave
    if(texK>0){
      for(const [col,al,off] of [[ink,.11,0],[light,.12,3]]){
        C.beginPath();
        for(let x=off;x<W;x+=6){C.moveTo(x,0);C.lineTo(x,H)}
        for(let y=off;y<H;y+=6){C.moveTo(0,y);C.lineTo(W,y)}
        line(col,1.5,al*texK);
      }
    }
    // dividers: hand-painted, a little uneven, with a lit and a shaded edge
    const edge=(x1,y1,x2,y2,k)=>{
      const hz=y1===y2,r=random(900+k),len=hypot(x2-x1,y2-y1),seg=max(2,floor(len/70));
      const e=LW/2,ax=hz?-e:0,ay=hz?0:-e,bx=hz?e:0,by=hz?0:e;
      const pts=[];
      for(let j=0;j<=seg;j++){const t=j/seg,o=(r()-.5)*LW*.12;pts.push([x1+(x2-x1)*t+(hz?0:o)+(j===0?ax:j===seg?bx:0),y1+(y2-y1)*t+(hz?o:0)+(j===0?ay:j===seg?by:0)])}
      const trace=(dx,dy)=>{C.beginPath();pts.forEach((q,j)=>j?C.lineTo(q[0]+dx,q[1]+dy):C.moveTo(q[0]+dx,q[1]+dy))};
      const wd=LW*(.94+r()*.12);
      C.lineCap='butt';
      trace(0,0);line(ink,wd,1);
      const nx=hz?0:1,ny=hz?1:0,o=wd*.4;
      trace(-nx*o,-ny*o);line(light,max(1,wd*.1),.16*(.4+texK));
      trace(nx*o,ny*o);line(p[2],max(1,wd*.12),.0+.2*texK);
    };
    let k=0;
    leaves.forEach(([x,y,w,h])=>{
      if(x>0)edge(x,y,x,y+h,k++);
      if(y>0)edge(x,y,x+w,y,k++);
    });
    C.lineCap='round';
    if(v.frame){
      const fw=max(40,LW*2.8);
      C.fillStyle=ink;C.fillRect(0,0,W,fw);C.fillRect(0,H-fw,W,fw);C.fillRect(0,0,fw,H);C.fillRect(W-fw,0,fw,H);
      C.strokeStyle=alpha(light,.35);C.lineWidth=2;C.strokeRect(fw+1,fw+1,W-2*fw-2,H-2*fw-2);
      C.strokeStyle=alpha(p[2],.5);C.lineWidth=2;C.strokeRect(fw*.5,fw*.5,W-fw,H-fw);
    }
    // a faint warm wash from the upper left, as if lit from a window
    C.fillStyle=radial(W*.25,H*.1,W*.9,alpha(light,.1),alpha(ink,.0));C.fillRect(0,0,W,H);
  }
