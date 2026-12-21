  function meteors(){
    const dark=rgb(p[0]).reduce((a,b)=>a+b)<430,q=dark?p:[...p].reverse();
    const hy=H*.78,cnt=round(v.count),diag=hypot(W,H),lenK=v.length/100,rj=random(21),rm=random(22),rd=random(23);
    const rx=([.2,.5,.8][v.radiant|0]+pick(-.05,.05))*W,ry=pick(-.35,-.1)*H;
    rect(vertical(0,H,q[0],[.55,blend(q[0],q[1],.9)],[.9,blend(q[1],q[2],.55)],blend(q[1],q[2],.7)));
    // milky way
    C.globalCompositeOperation='lighter';
    if(v.milky){
      const ang=pick(-.5,-.2),r2=random(9);
      for(let i=0;i<260;i++){
        const t=r2(),d=(r2()+r2()+r2()-1.5)*150,x=W*(-.05+1.1*t)+sin(ang)*d,y=H*(.75-.6*t)+cos(ang)*d*.9+noise(t*5)*60;
        const f=.5+.5*fbm(x*.004,y*.004);
        halo(x,y,mix(60,170,r2()),r2()<.3?q[3]:q[2],.035+.04*f);
      }
    }
    C.globalCompositeOperation='source-over';
    const rs=random(482);
    for(let i=0;i<650;i++){
      const x=rs()*W,y=rs()*hy*.97,k=rs(),z=rs(),big=k>.992;
      star(x,y,(.4+1.4*pow(k,6)+(big?1:0)),z<.25?q[3]:q[4],big,.3+.6*z);
    }
    // meteors, each drawn along the line from the radiant through its head
    C.globalCompositeOperation='lighter';
    for(let i=0;i<cnt;i++){
      const px=mix(.03,.97,rm())*W,py=mix(.02,.74,rm())*H,dx=px-rx,dy=py-ry,dist=hypot(dx,dy),ux=dx/dist,uy=dy/dist;
      const L=(80+500*dist/diag)*mix(.5,1.1,rm())*lenK,wd=mix(1,3.2,rm())*(.6+.4*dist/diag),k=mix(.55,1,rm()),hr=mix(8,20,rm())*k;
      const tx=px-ux*L,ty=py-uy*L;
      const g=C.createLinearGradient(px,py,tx,ty);g.addColorStop(0,alpha(q[4],k));g.addColorStop(.25,alpha(q[3],k*.6));g.addColorStop(1,alpha(q[3],0));
      C.strokeStyle=g;C.lineWidth=wd;C.beginPath();C.moveTo(px,py);C.lineTo(tx,ty);C.stroke();
      C.lineWidth=wd*.4;C.strokeStyle=alpha(q[3],.12*k);C.beginPath();C.moveTo(px,py);C.lineTo(px-ux*L*1.6+uy*3,py-uy*L*1.6-ux*3);C.stroke();
      halo(px,py,hr,q[4],.55*k);
    }
    C.globalCompositeOperation='source-over';
    // airglow
    rect(vertical(hy-160,hy+20,alpha(q[2],0),alpha(blend(q[2],q[3],.4),.22)),0,hy-160,W,200);
    // ridge
    const d1=blend(q[0],'#000000',.65),d2=blend(q[0],'#000000',.85),o=pick(0,50);
    const ridge=x=>hy-70-90*(.5+.5*fbm(x*.0028+o,2.5,4))-20*sin(x*.004+o);
    terrain(ridge,blend(q[0],q[1],.2),3,0,W);
    terrain(x=>ridge(x)+55+30*noise(x*.006+o,9),d1,3,0,W);
    const base=x=>hy+8+10*noise(x*.01,4);
    terrain(base,d2,3,0,W);
    // pines
    for(let i=0;i<160;i++){
      const x=rd()*W*1.02,hh=18+rd()*rd()*90,y=base(x)+4,tiers=3+floor(hh/18);
      C.fillStyle=d2;
      for(let t=0;t<tiers;t++){
        const yy=y-hh*t/tiers*.9,ww=hh*.28*(1-t/tiers*.7)+2;
        C.beginPath();C.moveTo(x,yy-hh/tiers*1.5);C.lineTo(x+ww,yy);C.lineTo(x-ww,yy);C.fill();
      }
      C.fillRect(x-1,y-4,2,8);
    }
    // foreground meadow: faint sky-tinted ground, tufts and rocks so the lower frame is not empty
    const gd=blend(q[1],'#000000',.72);
    rect(vertical(hy+10,H,blend(d2,gd,.5),[.45,blend(d2,gd,.8)],blend(d2,q[0],.15)),0,hy+10,W,H);
    const rg=random(31);
    for(let i=0;i<150;i++){
      const x=rg()*W,y=mix(hy+40,H,pow(rg(),.8)),s=mix(.5,1.6,(y-hy)/(H-hy)),g=mix(10,34,rg())*s;
      C.strokeStyle=alpha(blend(q[2],'#000000',.55),.6);C.lineWidth=1.2*s;
      for(let b=-1;b<=1;b++){C.beginPath();C.moveTo(x+b*3*s,y);C.quadraticCurveTo(x+b*5*s,y-g*.6,x+b*9*s,y-g);C.stroke()}
    }
    for(let i=0;i<9;i++){
      const x=rg()*W,y=mix(hy+80,H-20,rg()),s=mix(14,46,rg())*(.5+(y-hy)/(H-hy));
      C.fillStyle=blend(d2,q[2],.1);C.beginPath();C.ellipse(x,y,s,s*.45,0,P,0);C.fill();
      C.fillStyle=alpha(q[3],.07);C.beginPath();C.ellipse(x,y-s*.12,s*.8,s*.25,0,P,0);C.fill();
    }
    if(v.cabin){
      const cx=pick(.15,.4)*W,cy=base(cx)+14,k=2;
      C.globalCompositeOperation='lighter';halo(cx,cy-20,230,'#ffb347',.28);halo(cx,cy+22,150,'#ffb347',.22);C.globalCompositeOperation='source-over';
      C.fillStyle=blend(d2,'#000000',.4);C.beginPath();C.moveTo(cx-22*k,cy);C.lineTo(cx-22*k,cy-18*k);C.lineTo(cx,cy-32*k);C.lineTo(cx+22*k,cy-18*k);C.lineTo(cx+22*k,cy);C.fill();
      C.fillStyle='#ffc866';C.fillRect(cx-9*k,cy-14*k,8*k,7*k);C.fillRect(cx+3*k,cy-14*k,6*k,7*k);
      C.fillStyle=alpha('#ffb347',.18);C.beginPath();C.moveTo(cx-9*k,cy);C.lineTo(cx-30*k,cy+60);C.lineTo(cx+30*k,cy+60);C.lineTo(cx+9*k,cy);C.fill();
    }
  }
