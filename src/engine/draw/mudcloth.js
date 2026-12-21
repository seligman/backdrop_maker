  function mudcloth(){
    const bands=[],rb=random(13),bs=v.band/100,wear=v.wear/100,wob=v.wobble/50;
    const sets=[['zigzag','dots','crosses','ladder','diamonds','chevron','triangles'],['zigzag','chevron','ladder','zigzag'],['dots','crosses','dots','ladder'],['diamonds','triangles','diamonds','chevron']];
    const mot=sets[v.mix];
    // plan bands top to bottom
    let y=pick(30,60)*bs,last='';
    while(y<H-20){
      const h=floor(pick(100,170)*bs),m=(()=>{let q,t=0;do{q=v.mix===2?['crosses','dots','crosses','ladder'][bands.length%4]:mot[floor(R()*mot.length)]}while(v.mix!==2&&q===last&&++t<20);return q})();
      bands.push({y,h,m});last=m;y+=h+34*bs;
    }
    const ox=pick(0,300),oy=pick(0,300);
    // dyed ground: mottled with fibre grain
    field((x,y)=>{
      const m=fbm(x/260+ox,y/200+oy,4)*.5+.5*fbm(x/60+9,y/60,3),f=noise(x*.9,y*.04)*.5+noise(x*.05,y*.8)*.5;
      return .06+.11*(m+.5)+.025*f;
    });
    const hw=()=>(rb()-.5)*4.4*wob;
    const stroke=(pts,w,a,col)=>{
      C.lineWidth=w;C.strokeStyle=alpha(col,a);
      C.beginPath();C.moveTo(pts[0][0]+hw(),pts[0][1]+hw());
      for(let i=1;i<pts.length;i++)C.lineTo(pts[i][0]+hw(),pts[i][1]+hw());C.stroke();
    };
    const ink=shade(.9);
    const fade=(x,y)=>{
      const n=sat((noise(x/80+3,y/80+ox)*.5+.5)*1.2),f=noise(x/17+5,y/17+oy)*.5+.5;
      return max(.3,sat(1-wear*(1.15*(1-n)+.35*f)));
    };
    const rule=(yy)=>{
      for(const d of [-6,6]){
        const pts=[];for(let x=-20;x<W+40;x+=34)pts.push([x,yy+d]);
        stroke(pts,6.6,fade(W/2,yy),ink)
      }
    };
    for(const b of bands){
      const {y:by,h,m}=b,cy=by+h/2,half=h/2-14*bs;
      rule(by-17*bs);
      if(m==='zigzag'){
        for(let r=0;r<2;r++){const yy=cy+(r?1:-1)*half*.42,amp=half*.4,per=70;
          let pts=[];for(let x=-30;x<W+60;x+=per/2){pts.push([x,yy+((floor(x/(per/2))&1)?amp:-amp)])}
          for(let i=0;i<pts.length-1;i++)stroke([pts[i],pts[i+1]],7+rb()*1.5,fade(pts[i][0],yy),ink)}
      }else if(m==='dots'){
        const rows=h>135?3:2;
        for(let r=0;r<rows;r++){const yy=by+h*(r+.5)/rows;for(let x=-20+(r&1)*18;x<W+30;x+=36){circle(x+hw()*.6,yy+hw()*.6,6.5+rb()*2,alpha(ink,fade(x,yy)))}}
      }else if(m==='crosses'){
        for(let x=30;x<W;x+=78){const xx=x+(rb()-.5)*3,s=half*.55;
          stroke([[xx-s,cy],[xx+s,cy]],7.5,fade(x,cy),ink);stroke([[xx,cy-s],[xx,cy+s]],7.5,fade(x,cy),ink)}
      }else if(m==='ladder'){
        for(const yy of [cy-half*.45,cy+half*.45]){const pts=[];for(let x=-20;x<W+40;x+=34)pts.push([x,yy]);stroke(pts,6.4,fade(W/2,yy),ink)}
        for(let x=18;x<W;x+=44)stroke([[x,cy-half*.45],[x,cy+half*.45]],6.5,fade(x,cy),ink);
      }else if(m==='diamonds'){
        for(let x=60;x<W;x+=150){for(let n=0;n<3;n++){const s=half*(1-n*.3);
          stroke([[x,cy-s],[x+s,cy],[x,cy+s],[x-s,cy],[x,cy-s]],6.8,fade(x,cy),ink)}
          circle(x,cy,4.5,alpha(ink,fade(x,cy)))}
      }else if(m==='chevron'){
        for(let r=0;r<3;r++){const yy=cy+(r-1)*half*.6,amp=half*.28,per=80;
          const pts=[];for(let x=-40;x<W+80;x+=per/2)pts.push([x,yy+((floor(x/(per/2))&1)?amp:-amp)*.8]);
          for(let i=0;i<pts.length-1;i++)stroke([pts[i],pts[i+1]],6,fade(pts[i][0],yy),ink)}
      }else{
        for(let x=20;x<W;x+=70){const s=half*.85,up=((x/70)|0)&1;
          const tri=up?[[x,cy+s*.7],[x+s*.55,cy-s*.7],[x+s*1.1,cy+s*.7]]:[[x,cy-s*.7],[x+s*.55,cy+s*.7],[x+s*1.1,cy-s*.7]];
          tri.push(tri[0]);stroke(tri,5,fade(x,cy),ink)}
      }
    }
    const lb=bands[bands.length-1];
    rule(lb.y+lb.h+17*bs);
    // speckle
    const rs=random(70);C.globalAlpha=.4;
    for(let i=0;i<9000;i++){C.fillStyle=rs()<.5?p[0]:shade(.25);C.fillRect(rs()*W,rs()*H,1.6,1.6)}C.globalAlpha=1;
  }
