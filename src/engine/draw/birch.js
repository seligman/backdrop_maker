  function birch(){
    const dens=v.trunks/100,leafAmt=v.leaves/100,mist=v.mist/100,nb=round(v.beams),season=v.season;
    const leafA=[p[2],season===1?p[3]:season===2?blend(p[1],p[2],.5):p[3]],leafB=[p[3],season===1?p[4]:season===2?p[2]:p[2]];
    rect(vertical(0,H,p[1],blend(p[0],p[1],.5),p[0]));
    halo(W*pick(.4,.6),H*.28,900,p[3],.32);
    const layers=[[8,.4],[6,.7],[4,1],[3,1.6]];
    if(nb){
      const br=random(2);
      C.globalCompositeOperation='lighter';
      for(let i=0;i<nb;i++){const x=300+br()*1300,w=80+br()*120;C.beginPath();C.moveTo(x,0);C.lineTo(x+w,0);C.lineTo(x+w-360,H);C.lineTo(x-360-w*.3,H);C.closePath();C.fillStyle=alpha(p[4],.085);C.fill()}
      C.globalCompositeOperation='source-over';
    }
    layers.forEach(([n0,sc],li)=>{
      const depth=li/(layers.length-1),lr=random(5+li);
      const n=max(1,round(n0*dens));
      // uneven spacing: jittered slots with a random shuffle of widths
      for(let i=0;i<n;i++){
        const x=(i+.5+(lr()-.5)*1.3)/n*W,w=(26+lr()*46)*sc*(.8+.4*(1-dens*.3)),lean=(lr()-.5)*.04;
        C.save();C.translate(x,H);C.rotate(lean);
        const edge=blend(p[2],p[1],.4+.3*(1-depth)),lit=blend(p[4],p[2],.1+.3*(1-depth));
        C.fillStyle=linear(-w/2,0,w/2,0,edge,[.35,lit],[.7,blend(p[4],p[3],.15)],blend(p[3],p[2],.3));
        C.fillRect(-w/2,-H*1.2,w,H*1.3);
        for(let y=-30;y>-H*1.05;y-=30+lr()*70*sc){
          const sw=w*(.3+.6*lr()),sx=-w/2+lr()*(w-sw),sh=(3+lr()*7)*sc;
          C.beginPath();C.ellipse(sx+sw/2,y,sw/2,sh/2,0,0,T);C.fillStyle=alpha(p[0],.75);C.fill();
          if(lr()<.12){const kx=sx+sw*.5,ky=y-sh*3;C.beginPath();C.ellipse(kx,ky,w*.07,w*.05,0,0,T);C.fillStyle=alpha(p[0],.85);C.fill();line(alpha(p[4],.5),1,1)}
        }
        C.restore();
      }
      rect(alpha(p[1],.06+.3*mist));
      halo(W/2,H*.7,1200,p[2],.03+.12*mist);
      const cnt=floor((600+900*(li/3))*leafAmt*1.2),lf=random(60+li);
      for(let i=0;i<cnt;i++){
        const x=lf()*W,y=lf()*H*.45;
        const d=.5+fbm(x/260+li*9,y/260,3)*1.6;
        const pr=lf(),r0=lf(),rot=lf()*T,al=lf();
        if(pr>d*.9)continue;
        const r=(5+r0*7)*(.6+li*.3);
        C.save();C.translate(x,y);C.rotate(rot);
        C.beginPath();C.ellipse(0,0,r,r*.6,0,0,T);C.fillStyle=alpha(al<.5?leafA[1]:leafB[1],.4+lf()*.5);C.fill();C.restore();
      }
    });
    const fr=random(77);
    for(let i=0;i<70*leafAmt;i++){const x=fr()*W,y=H*.3+fr()*H*.6,r=5+fr()*6;C.save();C.translate(x,y);C.rotate(fr()*T);C.beginPath();C.ellipse(0,0,r,r*.55,0,0,T);C.fillStyle=alpha(leafB[1],.5+fr()*.4);C.fill();C.restore()}
    rect(vertical(H*.82,H,alpha(p[0],0),alpha(p[0],.85)),0,H*.82,W,H*.18);
    const gr=random(88);
    for(let i=0;i<500;i++){const x=gr()*W,y=H*.9+gr()*H*.1,h=10+gr()*26;C.beginPath();C.moveTo(x,y);C.quadraticCurveTo(x+(gr()-.5)*16,y-h*.6,x+(gr()-.5)*28,y-h);line(alpha(p[2],.7),1.4,.7)}
  }
