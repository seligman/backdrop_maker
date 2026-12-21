  function asanoha(){
    const L=v.size,hh=L*sqrt(3)/2,lw=v.line,shift=v.shift/100,cloth=v.cloth/100,filled=v.fill;
    const rt=random(5),rows=Math.ceil(H/hh)+3,cols=Math.ceil(W/L)+4;
    const tris=[];
    for(let r=-1;r<rows;r++)for(let c=-2;c<cols;c++){
      const a0=2*c+(r&1),x0=c*L+(r&1?L/2:0),y0=r*hh;
      tris.push([[x0,y0],[x0+L,y0],[x0+L/2,y0+hh],a0,a0+2,a0+1]);
      tris.push([[x0+L/2,y0+hh],[x0+L*1.5,y0+hh],[x0+L,y0],a0+1,a0+3,a0+2]);
    }
    const cl=a=>((a%3)+3)%3,vig=(x,y)=>{const dx=(x-W/2)/(W*.62),dy=(y-H/2)/(H*.7);return sat(1-.5*(dx*dx+dy*dy))};
    const cent=t=>[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3];
    if(filled){
      for(const t of tris){
        const g=cent(t),mot=(noise(g[0]*.0042,g[1]*.0042)*.16+(rt()-.5)*.05)*cloth;
        const grad=((g[0]/W-.5)*.7+(g[1]/H-.5)*.3)*shift*.5;
        for(let i=0;i<3;i++){
          const opp=cl(t[3+(i+2)%3]),base=opp===0?.5:.33;
          const tone=sat((base+mot+grad)*(.45+.55*vig(g[0],g[1]))+.03);
          path([t[i],t[(i+1)%3],g],true);C.fillStyle=shade(tone);C.fill();
        }
      }
    }
    C.beginPath();
    for(const t of tris){
      const g=cent(t);
      for(let i=0;i<3;i++){C.moveTo(t[i][0],t[i][1]);C.lineTo(g[0],g[1])}
      C.moveTo(t[0][0],t[0][1]);C.lineTo(t[1][0],t[1][1]);C.lineTo(t[2][0],t[2][1]);C.closePath();
    }
    line(filled?p[3]:shade(.7+shift*.25),lw,filled?.5:.9);
    if(filled)rect(radial(W/2,H/2,W*.72,alpha(p[0],0),alpha(p[0],0),alpha(p[0],.5)));
  }
