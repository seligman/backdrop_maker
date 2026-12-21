  function tenprint(){
    // The classic maze of slashes, with the slash direction biased by a smooth field so it forms drifting patches.
    const cs=v.cell,lw=cs*v.weight/100,patch=v.patch/100,spread=v.tone/100,gaps=v.gaps/100;
    const ph1=R()*T,ph2=R()*T,off=R()*50,rc=random(2);
    rect(vertical(0,H,blend(p[0],p[1],.22),p[0]));
    const nx=Math.ceil(W/cs)+2,ny=Math.ceil(H/cs)+2,cells=[];
    for(let j=-1;j<ny;j++)for(let i=-1;i<nx;i++){
      const x=i*cs,y=j*cs,cx=x+cs/2,cy=y+cs/2;
      const q=.5+patch*(.5*sin(cx*.0014+ph1)*cos(cy*.0019+ph2)+1.1*noise(cx*.0017+off,cy*.0021+off*.3));
      const slash=rc()<sat(q),empty=rc()<gaps;
      const t=.5+.7*noise(cx*.001+off+30,cy*.0012+20)+.1*sin((cx+cy)*.0006+ph1);
      cells.push([x,y,slash,empty,t]);
    }
    const draw=(dx,dy,wd,cf,al)=>{for(const [x,y,sl,em,t] of cells){if(em)continue;
      C.beginPath();if(sl){C.moveTo(x+dx,y+cs+dy);C.lineTo(x+cs+dx,y+dy)}else{C.moveTo(x+dx,y+dy);C.lineTo(x+cs+dx,y+cs+dy)}
      line(cf(t),wd,al)}};
    const tone=t=>.42+(sat(t)-.5)*spread*.8;
    draw(lw*.2,lw*.28,lw+lw*.3,()=>p[0],.5);
    draw(0,0,lw,t=>shade(tone(t)),1);
    draw(-lw*.1,-lw*.14,lw*.28,t=>shade(tone(t)+.16),.5);
  }
