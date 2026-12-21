  function sierpinski(){
    const n=v.order,lay=round(v.layout),size=v.size,gl=v.glow/100,dark=rgb(p[0]).reduce((a,b)=>a+b)<430;
    C.fillStyle=radial(W/2,H*.55,W*.75,blend(p[0],p[1],.8),p[0]);C.fillRect(0,0,W,H);
    // Arrowhead curve, normalised so the base runs (0,0) to (1,0) and the triangle rises toward negative y.
    let s='A';
    for(let i=0;i<n;i++){let o='';for(const ch of s)o+=ch==='A'?'B-A-B':ch==='B'?'A+B+A':ch;s=o}
    let x=0,y=0,ang=0;const raw=[[0,0]];
    for(const ch of s){
      if(ch==='+')ang+=P/3;else if(ch==='-')ang-=P/3;
      else{x+=cos(ang);y+=sin(ang);raw.push([x,y])}
    }
    const L=hypot(x,y),ra=-Math.atan2(y,x),cr=cos(ra),sr=sin(ra);
    let tpl=raw.map(q=>[(q[0]*cr-q[1]*sr)/L,(q[0]*sr+q[1]*cr)/L]);
    if(tpl.reduce((a,q)=>a+q[1],0)>0)tpl=tpl.map(q=>[q[0],-q[1]]);
    const K=1/.8660254;
    // Map the template onto a triangle: base A to B, apex Cp.
    const map=(A,B,Cp)=>{
      const mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2,ex=B[0]-A[0],ey=B[1]-A[1],hx=Cp[0]-mx,hy=Cp[1]-my;
      return tpl.map(q=>[A[0]+q[0]*ex-q[1]*K*hx,A[1]+q[0]*ey-q[1]*K*hy]);
    };
    C.lineCap='round';C.lineJoin='round';
    const stroke=(pts,col,w,a,sk)=>{C.beginPath();C.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){if(sk!=null&&abs(pts[i][1]-sk)<.01&&abs(pts[i-1][1]-sk)<.01)C.moveTo(pts[i][0],pts[i][1]);else C.lineTo(pts[i][0],pts[i][1])}line(col,w,a)};
    const comp=dark?'lighter':'source-over',ga=dark?1:.7;
    const holes=(a,b,c,d,cap)=>{
      if(d>cap)return;
      const m=(u,w)=>[(u[0]+w[0])/2,(u[1]+w[1])/2],ab=m(a,b),bc=m(b,c),ca=m(c,a);
      poly([ab,bc,ca],alpha(shade(.3+.12*d),.2-.02*d));
      holes(a,ab,ca,d+1,cap);holes(ab,b,bc,d+1,cap);holes(ca,bc,c,d+1,cap);
    };
    const wl=a=>Math.max(.9,a);
    if(lay===1||lay===2){
      const tris=[];
      if(lay===1){
        const side=H*.8*K*size/300,hw=side/2,cx=W/2,top=H/2-side*.866*.5;
        tris.push([[cx-hw,top+side*.866],[cx+hw,top+side*.866],[cx,top],0]);
      }else{
        const side=H*.62*size/300,r0=H*.17*size/300;
        for(let k=0;k<3;k++){
          const a=k*T/3,ca=cos(a),sa=sin(a),pt=(px,py)=>[W/2+px*ca-py*sa,H/2+px*sa+py*ca];
          const hw=side/2,hh=side*.866;
          tris.push([pt(-hw,hh*.5-r0),pt(hw,hh*.5-r0),pt(0,-hh*.5-r0),k]);
        }
      }
      for(const [A,B,Cp,k] of tris){
        if(v.tint)holes(Cp,A,B,0,4);
        const pts=map(A,B,Cp),cc=lay===2?[.95,.55,.78][k]:null;
        C.globalCompositeOperation=comp;
        halo(W/2,H/2+60,lay===2?420:560,p[2],(lay===2?.1:.22)*gl*ga);
        const w=wl(side0(A,B)/Math.pow(2,n)*.5);
        stroke(pts,p[2],w*3.2,.1*gl*ga);
        const chunks=90,N=pts.length;
        for(let c=0;c<chunks;c++){
          const i0=floor(c*(N-1)/chunks),i1=floor((c+1)*(N-1)/chunks);
          C.beginPath();C.moveTo(pts[i0][0],pts[i0][1]);for(let i=i0+1;i<=i1;i++)C.lineTo(pts[i][0],pts[i][1]);
          line(cc===null?shade(.4+.5*abs(sin((c+.5)/chunks*T))):shade(cc-.25+.4*abs(sin((c+.5)/chunks*T))),w,.65);
        }
        stroke(pts,p[4],wl(w*.3),.8);
        C.globalCompositeOperation='source-over';
      }
    }else{
      const S=300*size/300*H/1080,h=S*.866,no=random(41),ox=no()*100,oy=no()*100;
      const rows=Math.ceil(H/h)+2,cols=Math.ceil(W/S)+rows;
      const w=wl(S/Math.pow(2,n)*.3);
      const tiles=[];
      for(let j=-1;j<rows;j++)for(let i=-Math.ceil(rows/2)-1;i<cols;i++){
        const bx=(i+j*.5)*S-S*.25,by=(j+1)*h-h*.5;
        tiles.push([[bx,by],[bx+S,by],[bx+S/2,by-h]]);
        {const dn=[[bx+1.5*S,by-h],[bx+.5*S,by-h],[bx+S,by]];dn.dn=true;tiles.push(dn)}
      }
      const vis=tiles.filter(t=>{const cx=(t[0][0]+t[1][0]+t[2][0])/3,cy=(t[0][1]+t[1][1]+t[2][1])/3;return cx>-S&&cx<W+S&&cy>-S&&cy<H+S});
      for(const t of vis){
        const cx=(t[0][0]+t[1][0]+t[2][0])/3,cy=(t[0][1]+t[1][1]+t[2][1])/3;
        const q=sat(.5+1.1*fbm(cx*.0016+ox,cy*.0016+oy,3)),d=hypot(cx-W/2,cy-H/2)/1100;
        t.push(q,d);
        if(v.tint)poly(t.slice(0,3),alpha(shade(.2+.5*q),.16*(1-.5*d)));
      }
      C.globalCompositeOperation=comp;
      for(const t of vis){
                const pts=map(t[0],t[1],t[2]),col=shade(.3+.6*t[3]*(1-.3*t[4]));
        stroke(pts,col,w*3.4,.06*gl*ga,t.dn?t[0][1]:null);
        stroke(pts,col,w,dark?.85:.9,t.dn?t[0][1]:null);
        stroke(pts,p[4],wl(w*.3),(dark?.45:.5),t.dn?t[0][1]:null);
      }
      C.globalCompositeOperation='source-over';
    }
    function side0(A,B){return hypot(B[0]-A[0],B[1]-A[1])}
  }
