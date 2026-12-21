  function hilbert(){
    const order=floor(v.order),kind=floor(v.curve),wk=v.width/100,bands=v.bands,depth=v.shading/100;
    const d2xy=(n,d)=>{let x=0,y=0,t=d;for(let s=1;s<n;s*=2){const rx=1&(t>>1),ry=1&(t^rx);if(ry===0){if(rx===1){x=s-1-x;y=s-1-y}const q=x;x=y;y=q}x+=s*rx;y+=s*ry;t>>=2}return [x,y]};
    const hil=o=>{const n=1<<o,out=[];for(let d=0;d<n*n;d++)out.push(d2xy(n,d));return out};
    const peano=l=>{
      if(l===0)return [[.5,.5]];
      const sub=peano(l-1),out=[];
      for(let k=0;k<9;k++){
        const i=floor(k/3),jj=k%3,j=i%2===0?jj:2-jj;
        for(const [x,y] of sub)out.push([(i+(j%2?1-x:x))/3,(j+(i%2?1-y:y))/3]);
      }
      return out;
    };
    let pts,closed=false;
    if(kind===0){const n=1<<order;pts=hil(order).map(q=>[(q[0]+.5)/n,(q[1]+.5)/n])}
    else if(kind===1){
      const M=1<<(order-1),N=2*M,h=hil(order-1);pts=[];
      for(const [x,y] of h)pts.push([M-1-y,x]);
      for(const [x,y] of h)pts.push([M-1-y,x+M]);
      for(const [x,y] of h)pts.push([y+M,M-1-x+M]);
      for(const [x,y] of h)pts.push([y+M,M-1-x]);
      pts=pts.map(q=>[(q[0]+.5)/N,(q[1]+.5)/N]);closed=true;
    }
    else pts=peano(order-1);
    const cells=kind===2?pow(3,order-1):(1<<order);
    const S=W*1.04,cell=S/cells,mirror=R()<.5,ox=pick(-.5,.5)*cell,oy=pick(-.5,.5)*cell,ph=R();
    const sc=pts.map(q=>[W/2+ox+((mirror?1-q[0]:q[0])-.5)*S,H/2+oy-(q[1]-.5)*S]);
    if(closed)sc.push(sc[0]);
    const L=sc.length,lw=cell*wk,chunk=4;
    C.fillStyle=vertical(0,H,blend(p[0],p[1],.15),blend(p[0],p[1],.6));C.fillRect(0,0,W,H);
    const colAt=i=>shade(.2+.8*(.5-.5*cos(T*(i/L*bands+ph))));
    // chunks are cut at segment midpoints with butt caps, so a colour change is a straight cut across the tube (the
    // offset passes cut on the same line). Each runs on a pixel and a half past its cut, under the next chunk, which hides
    // the seam. The open curve's two ends stay round
    const cut=(a,b,t,dx,dy)=>{const vx=b[0]-a[0],vy=b[1]-a[1],k=t-(dx*vx+dy*vy)/(vx*vx+vy*vy);return [a[0]+vx*k+dx,a[1]+vy*k+dy]};
    const ov=.5+min(.25,1.5/s/cell);
    const pass=(w,fn,dx,dy)=>{
      C.lineCap='butt';C.lineJoin='round';
      for(let i=0;i<L-1;i+=chunk){
        const e=min(L-1,i+chunk),nx=e<L-1?sc[e+1]:closed?sc[1]:null;let seen=false;
        for(let j=i;j<=min(L-1,e+1);j++){const q=sc[j];if(q[0]>-lw&&q[0]<W+lw&&q[1]>-lw&&q[1]<H+lw){seen=true;break}}
        if(!seen)continue;
        const a=i||closed?cut(sc[i],sc[i+1],.5,dx,dy):[sc[0][0]+dx,sc[0][1]+dy],col=fn(i);
        C.beginPath();C.moveTo(a[0],a[1]);
        for(let j=i+1;j<=e;j++)C.lineTo(sc[j][0]+dx,sc[j][1]+dy);
        if(nx){const b=cut(sc[e],nx,ov,dx,dy);C.lineTo(b[0],b[1])}
        line(col,w);
        if(!closed&&!i)circle(sc[0][0]+dx,sc[0][1]+dy,w/2,col);
        if(!nx)circle(sc[e][0]+dx,sc[e][1]+dy,w/2,col);
      }
    };
    C.beginPath();C.moveTo(sc[0][0]+lw*.12,sc[0][1]+lw*.2);for(let i=1;i<L;i++)C.lineTo(sc[i][0]+lw*.12,sc[i][1]+lw*.2);
    line(p[0],lw*1.22,.3*(.4+depth));                       // soft shadow on the ground
    pass(lw*1.06,i=>blend(colAt(i),p[0],.5+.15*depth),0,0);  // edge
    pass(lw*.88,i=>blend(colAt(i),p[4],.12),0,0);                           // body
    pass(lw*.56,i=>blend(colAt(i),p[4],.2*depth),-lw*.07,-lw*.09);
    pass(lw*.2,i=>blend(colAt(i),p[4],.55*depth),-lw*.15,-lw*.18);
  }
