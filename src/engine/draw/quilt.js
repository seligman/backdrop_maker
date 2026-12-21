  function quilt(){
    const z=v.size,vr=v.variety/100,pr=v.prints/100,pf=v.puff/100,f=random(311),one=(a,r=f)=>a[floor(r()*a.length)];
    const lum=c=>{const q=rgb(c);return q[0]*.3+q[1]*.59+q[2]*.11},flip=lum(p[0])>lum(p[4]),tone=t=>shade(flip?1-t:t);
    const cs=[0,.25,.5,.75,1].map(tone),hue=(k,t)=>t<0?blend(cs[k],cs[0],-t):blend(cs[k],cs[4],t);
    function fabric([k,t],light){
      const r=Array.from({length:20},f),col=hue(k,t+mix(-.04,.04,r[0])),l=lum(col),kind=r[1]<(light?.12:.22)?0:light?[1,2,5,6][floor(r[2]*4)]:1+floor(r[2]*6);
      const ink=blend(col,light?hue(floor(r[3]*3),r[4]*.3):l<110?hue([3,4,4][floor(r[3]*3)],0):r[3]<.5?cs[0]:cs[4],pr*(light?mix(.45,.65,r[5]):mix(.7,1,r[5])));
      const ts=[0,20,11,14,24,34,30][kind]*mix(.85,1.2,r[6])*mix(.8,1.35,pr),ang=kind===3?[0,45,90,135][floor(r[7]*4)]:0,sp=r.slice(8);
      if(!kind||pr<=0)return {col};
      const n=max(2,round(ts*s)),g=offscreen(n,n).getContext('2d',{willReadFrequently:true});
      g.scale(n/ts,n/ts);g.fillStyle=col;g.fillRect(0,0,ts,ts);g.fillStyle=ink;
      const dot=(x,y,r)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){g.beginPath();g.arc(x+i*ts,y+j*ts,r,0,T);g.fill()}};
      if(kind===1){dot(ts*.25,ts*.25,ts*.12);dot(ts*.75,ts*.75,ts*.12)}
      if(kind===2)dot(ts*.5,ts*.5,ts*.17);
      if(kind===3){g.fillRect(0,0,ts,ts*.32);g.fillRect(0,ts*.55,ts,ts*.1)}
      if(kind===4){g.globalAlpha=.55;g.fillRect(0,0,ts,ts/2);g.fillRect(0,0,ts/2,ts)}
      if(kind===5)for(const [x,y] of [[.27,.27],[.77,.73]]){
        for(let k=0;k<5;k++)dot(ts*x+ts*.1*cos(k*T/5),ts*y+ts*.1*sin(k*T/5),ts*.07);
        g.fillStyle=col;dot(ts*x,ts*y,ts*.04);g.fillStyle=ink;
      }
      if(kind===6)for(let k=0;k<6;k++)for(let j=0;j<3;j++)dot(ts*(sp[k*2]+.06*cos(j*2.1)),ts*(sp[k*2+1]+.06*sin(j*2.1)),ts*.04);
      return {col,ang,pat:C.createPattern(g.canvas,'repeat')};
    }
    const area=a=>a.reduce((t,[x,y],i)=>{const [X,Y]=a[(i+1)%a.length];return t+x*Y-X*y},0);
    const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=floor(f()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
    const lights=[[4,0],...shuffle([[3,.78],[2,.8],[1,.84],[0,.86]])].slice(0,1+round(vr*2)).map(c=>fabric(c,1));
    const mids=shuffle([[2,0],[3,0],[1,.35],[0,.22],[3,-.2],[2,.3]]).slice(0,2+round(vr*3)).map(c=>fabric(c,0));
    const darks=shuffle([[0,.06],[1,0],[1,-.3],[2,-.45]]).slice(0,2+round(vr*2)).map(c=>fabric(c,0));
    const way=(r=f)=>[r()<.6?lights[0]:one(lights,r),one(darks,r),one(mids,r),one(r()<.5?darks:mids,r),one(lights,r)];
    const ways=Array.from({length:1+round(vr*5)},way);
    // Blocks in a unit square: [points, fabric role]
    const Q=(a,b,c,d,r)=>[[[a,b],[c,b],[c,d],[a,d]],r];
    const H2=(x,y,h,o,r1,r2)=>o?[[[[x,y],[x+h,y],[x,y+h]],r1],[[[x+h,y],[x+h,y+h],[x,y+h]],r2]]:[[[[x,y],[x+h,y],[x+h,y+h]],r1],[[[x,y],[x+h,y+h],[x,y+h]],r2]];
    const turn=(list,k)=>list.map(([pts,r])=>[pts.map(([x,y])=>{for(let i=0;i<k;i++)[x,y]=[1-y,x];return [x,y]}),r]);
    const four=list=>[0,1,2,3].flatMap(k=>turn(list,k));
    const kinds={
      pinwheel:()=>four(H2(0,0,.5,0,1,0)),
      dishes:()=>[...H2(0,0,.5,1,0,1),...H2(.5,0,.5,0,0,2),...H2(.5,.5,.5,1,1,0),...H2(0,.5,.5,0,2,0)],
      cabin:r=>{
        const n=r()<.5?2:3,c=n===2?.28:.22,w=(1-c)/n/2,out=[];let a=.5-c/2,b=a,A=.5+c/2,B=A;out.push(Q(a,b,A,B,3));
        for(let i=0;i<n;i++){out.push(Q(A,b,A+w,B,1+i%2));A+=w;out.push(Q(a,B,A,B+w,2-i%2));B+=w;out.push(Q(a-w,b,a,B,i%2*4));a-=w;out.push(Q(a,b-w,A,b,4-i%2*4));b-=w}
        return out;
      },
      geese:()=>[0,1].flatMap(c=>[0,1,2,3].flatMap(r=>{const x=c*.5,y=r*.25,m=x+.25;return [[[[x,y+.25],[m,y],[x+.5,y+.25]],1+(r+c)%3],[[[x,y],[m,y],[x,y+.25]],0],[[[m,y],[x+.5,y],[x+.5,y+.25]],0]]})),
      star:()=>[Q(.25,.25,.75,.75,2),...four([Q(0,0,.25,.25,0),[[[.25,0],[.75,0],[.5,.25]],0],[[[.25,0],[.5,.25],[.25,.25]],1],[[[.75,0],[.75,.25],[.5,.25]],1]])],
      nine:()=>[0,1,2].flatMap(i=>[0,1,2].map(j=>Q(i/3,j/3,(i+1)/3,(j+1)/3,(i+j)%2?0:i*j===1?3:1))),
      ohio:()=>{const m=[.5,1/6];return [Q(1/3,1/3,2/3,2/3,2),...four([Q(0,0,1/3,1/3,0),[[[1/3,0],[2/3,0],m],0],[[[2/3,0],[2/3,1/3],m],1],[[[2/3,1/3],[1/3,1/3],m],3],[[[1/3,1/3],[1/3,0],m],1]])]}
    };
    const types=shuffle(Object.keys(kinds)).slice(0,1+round(vr*6));
    // Grid of blocks over the rotated quilt, with optional sashing strips
    const sash=R()<.65,sw=sash?z*.12:0,sf=R()<.3?[one(darks),one(mids)]:[lights[0],one(darks)],ox=960+z*pick(-.5,.5),oy=540+z*pick(-.5,.5);
    const ca=cos(v.tilt*rad),sa=sin(v.tilt*rad),ex=960*abs(ca)+540*abs(sa)+z,ey=960*abs(sa)+540*abs(ca)+z;let pieces=[];
    for(let j=floor((540-ey-oy)/z);j<=(540+ey-oy)/z;j++)for(let i=floor((960-ex-ox)/z);i<=(960+ex-ox)/z;i++){
      const x=ox+i*z,y=oy+j*z,cx=x+z/2-960,cy=y+z/2-540;
      if(abs(cx*ca-cy*sa)>960+z*.75||abs(cx*sa+cy*ca)>540+z*.75)continue;
      const rb=random(5000+(i&127)*128+(j&127)),kind=one(types,rb),cw=rb()<vr*.6?way(rb):one(ways,rb),q=floor(rb()*4),k=z-sw;
      for(const [pts,r] of turn(kinds[kind](rb),q))pieces.push([pts.map(([u,w])=>[x+sw/2+u*k,y+sw/2+w*k]),cw[r]]);
      if(sash){
        const h=sw/2;
        pieces.push([Q(x-h,y-h,x+h,y+h)[0],sf[1]],[Q(x+h,y-h,x+z-h,y+h)[0],sf[0]],[Q(x-h,y+h,x+h,y+z-h)[0],sf[0]]);
      }
    }
    pieces=pieces.filter(([pts])=>{const X=pts.map(([x,y])=>(x-960)*ca-(y-540)*sa),Y=pts.map(([x,y])=>(x-960)*sa+(y-540)*ca);return min(...X)<960&&max(...X)>-960&&min(...Y)<540&&max(...Y)>-540});
    const lx=pick(150,1770),ly=pick(-250,300),L=hypot(lx-960,ly-540),dx=(960-lx)/L,dy=(540-ly)/L;
    const inset=min(9,max(3.5,z*.03)),dark=blend(cs[0],'#1e1008',.6),pale=blend(cs[4],'#fff8e6',.5),B=z*(.02+.08*pf),M=2.7*B+3;
    C.save();rotate(v.tilt);
    rect(dark,-600,-600,W+1200,H+1200);
    const trace=(list,u=0,w=0)=>{C.beginPath();for(const a of list){C.moveTo(a[0][0]+u,a[0][1]+w);for(const [x,y] of a)C.lineTo(x+u,y+w);C.closePath()}};
    for(const fab of new Set(pieces.map(q=>q[1]))){
      trace(pieces.filter(q=>q[1]===fab).map(q=>q[0]));
      if(!fab.pat)fill(fab.col);else{C.save();C.rotate(fab.ang*rad);C.scale(1/s,1/s);fill(fab.pat);C.restore()}
    }
    C.restore();
    // Padding: clipped inner shadows per patch, on a buffer (only that matches across threads); soft, so at most 1280 wide
    if(pf>0){
      const gs=min(s,2/3),gw=round(W*gs),gh=round(H*gs),g=offscreen(gw,gh).getContext('2d',{willReadFrequently:true});
      for(const [col,op,al,bl,k] of [[pale,'screen',.45,1.2,.8],[dark,'multiply',.5,1,-.5]]){
        g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,gw,gh);
        g.setTransform(gs,0,0,gs,0,0);g.translate(960,540);g.rotate(v.tilt*rad);g.translate(-960,-540);
        g.fillStyle='#000';g.shadowColor=alpha(col,al*min(1,pf*2));g.shadowBlur=B*bl*gs;g.shadowOffsetX=k*dx*B*gs;g.shadowOffsetY=k*dy*B*gs;
        for(const [pts] of pieces){
          const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),a=min(...xs)-M,b=min(...ys)-M;
          g.save();g.beginPath();for(const q of pts)g.lineTo(...q);g.clip();
          g.beginPath();g.rect(a,b,max(...xs)+M-a,max(...ys)+M-b);g.moveTo(...pts[0]);for(const q of pts)g.lineTo(...q);g.closePath();g.fill('evenodd');g.restore();
        }
        C.save();C.setTransform(1,0,0,1,0,0);C.globalCompositeOperation=op;C.drawImage(g.canvas,0,0,canvas.width,canvas.height);C.restore();
      }
      C.save();rotate(v.tilt);trace(pieces.map(q=>q[0]));
      C.globalCompositeOperation='multiply';line(dark,max(1.5,B*.15),.3*min(1,pf*2));C.restore();
    }
    if(v.stitches){
      const sets=[[],[]];C.save();rotate(v.tilt);C.setLineDash([max(4,z*.026),max(3,z*.018)]);
      for(const [pts,fab] of pieces){
        const a=area(pts),sg=a>0?1:-1,lines=pts.map((q,i)=>{const e=pts[(i+1)%pts.length],l=hypot(e[0]-q[0],e[1]-q[1]),nx=-(e[1]-q[1])/l*sg,ny=(e[0]-q[0])/l*sg;return [q[0]+nx*inset,q[1]+ny*inset,e[0]-q[0],e[1]-q[1]]});
        const ins=lines.map((m,i)=>{const n=lines[(i+pts.length-1)%pts.length],d=n[2]*m[3]-n[3]*m[2],t=((m[0]-n[0])*m[3]-(m[1]-n[1])*m[2])/d;return [n[0]+n[2]*t,n[1]+n[3]*t]});
        const b=area(ins);
        if(b*a>0&&abs(b)>inset*inset*10)sets[lum(fab.col)>150?0:1].push(ins);
      }
      trace(sets.flat(),dx*ca+dy*sa,dy*ca-dx*sa);line(dark,max(1.5,z*.008),.35);
      trace(sets[0]);line(tone(.2),max(1.5,z*.0075),.5);trace(sets[1]);line(pale,max(1.5,z*.0075),.85);C.restore();
    }
    C.globalCompositeOperation='soft-light';rect(radial(lx,ly,1600,alpha(pale,.5),alpha(pale,0)));
    C.globalCompositeOperation='multiply';rect(radial(lx,ly,2000,alpha(dark,0),[.45,alpha(dark,.05)],alpha(dark,.45)));C.globalCompositeOperation='source-over';
  }
