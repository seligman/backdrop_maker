  function lewitt(){
    field((x,y)=>.05+.1*(fbm(x*.004,y*.004,3)+.4)+.03*noise(x*.2,y*.2)+.05*(1-hypot(x-W/2,y-H/2)/1100));
    const lr=random(91),cols=v.cols,rows=v.rows,ink=v.ink/100,ia=.3+.65*ink,LW=2.2;
    const lum=c=>{const q=rgb(c);return .2126*q[0]+.7152*q[1]+.0722*q[2]};
    const bgL=lum(shade(.12));
    const far=bgL>128?'#000000':'#ffffff';
    const inks=p.map(c=>[Math.abs(lum(c)-bgL),c]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(e=>{let k=e[1];for(let n=0;n<3&&Math.abs(lum(k)-bgL)<150;n++)k=blend(k,far,.4);return k});
    const xs=[0],ys=[0];
    for(let i=1;i<cols;i++)xs.push(W*(i/cols+(lr()-.5)*.03));
    for(let i=1;i<rows;i++)ys.push(H*(i/rows+(lr()-.5)*.03));
    xs.push(W);ys.push(H);
    const rules=v.arcs?['v','h','d1','d2','cross','arc','wob','tri']:['v','h','d1','d2','cross','tri'];
    const deck=rules.map(r=>[lr(),r]).sort((a,b)=>a[0]-b[0]).map(e=>e[1]);
    const inset=26;let ri=0;
    const stroke=(ax,ay,bx,by,col)=>{
      const j=()=>(lr()-.5)*3;
      C.beginPath();C.moveTo(ax+j(),ay+j());C.lineTo(bx+j(),by+j());line(col,LW,ia);
    };
    const hatch=(x0,y0,x1,y1,ang,gap,col)=>{
      const cxp=(x0+x1)/2,cyp=(y0+y1)/2,L=hypot(x1-x0,y1-y0)/2+10,dx=cos(ang),dy=sin(ang),nx=-dy,ny=dx;
      for(let t=-L;t<=L;t+=gap){
        const ox=cxp+nx*t,oy=cyp+ny*t;
        stroke(ox-dx*L,oy-dy*L,ox+dx*L,oy+dy*L,col);
      }
    };
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x0=xs[i]+inset,x1=xs[i+1]-inset,y0=ys[j]+inset,y1=ys[j+1]-inset,pw=x1-x0,ph=y1-y0;
      const rule=deck[ri++%deck.length],gap=v.gap*(.85+.3*lr()),col=inks[(i*3+j*2+ri)%3];
      C.save();C.beginPath();C.rect(x0,y0,pw,ph);C.clip();
      if(rule=='v')hatch(x0,y0,x1,y1,P/2,gap,col);
      else if(rule=='h')hatch(x0,y0,x1,y1,0,gap,col);
      else if(rule=='d1')hatch(x0,y0,x1,y1,P/4,gap,col);
      else if(rule=='d2')hatch(x0,y0,x1,y1,-P/4,gap,col);
      else if(rule=='cross'){hatch(x0,y0,x1,y1,P/2,gap,col);hatch(x0,y0,x1,y1,0,gap,col)}
      else if(rule=='arc'){
        const cx=lr()<.5?x0:x1,cy=lr()<.5?y0:y1,mr=hypot(pw,ph);
        for(let r=gap;r<mr;r+=gap){C.beginPath();C.arc(cx,cy,r+(lr()-.5)*1.4,0,T);line(col,LW,ia)}
      }else if(rule=='wob'){
        for(let y=y0;y<y1;y+=gap){
          C.beginPath();const ph0=lr()*T;
          for(let x=x0;x<=x1;x+=5)C.lineTo(x,y+sin(x*.07+ph0)*4);
          line(col,LW,ia);
        }
      }else{
        const mx=(x0+x1)/2,my=(y0+y1)/2;
        const tris=[[[x0,y0],[x1,y0],[mx,my]],[[x1,y0],[x1,y1],[mx,my]],[[x1,y1],[x0,y1],[mx,my]],[[x0,y1],[x0,y0],[mx,my]]];
        tris.forEach((t,k)=>{
          C.save();path(t,true);C.clip();
          hatch(x0,y0,x1,y1,[0,P/2,P/4,-P/4][k],gap*.9,inks[(k+i)%3]);C.restore();
        });
      }
      C.restore();
      C.beginPath();C.rect(x0,y0,pw,ph);line(inks[0],1.6,.5*ia);
    }
  }
