  function octagonal(){
    // de Bruijn's multigrid: n families of parallel lines give a quasi-periodic tiling of rhombi (n = 4 is the eightfold, Ammann-Beenker kind).
    const n=[4,6,7][v.order],sc=v.size,bevel=v.bevel,byDir=v.color===1,seam=v.seam;
    const rot=R()*T,ox=W/2+pick(-260,260),oy=H/2+pick(-110,110);
    const g=Array.from({length:n},()=>(R()-.5)*.1);
    const e=Array.from({length:n},(_,k)=>[cos(P*k/n),sin(P*k/n)]);
    const Rp=(hypot(W,H)/2+300)/(sc*n/2)+1,Kr=Math.ceil(Rp)+1,tiles=[];
    for(let j=0;j<n;j++)for(let k=j+1;k<n;k++){
      const det=e[j][0]*e[k][1]-e[j][1]*e[k][0];
      for(let Kj=-Kr;Kj<=Kr;Kj++)for(let Kk=-Kr;Kk<=Kr;Kk++){
        const a=Kj-g[j],b=Kk-g[k],Px=(a*e[k][1]-b*e[j][1])/det,Py=(e[j][0]*b-e[k][0]*a)/det;
        if(hypot(Px,Py)>Rp)continue;
        let bx=0,by=0;
        for(let m=0;m<n;m++){if(m===j||m===k)continue;const L=Math.ceil(Px*e[m][0]+Py*e[m][1]+g[m]);bx+=L*e[m][0];by+=L*e[m][1]}
        const V=(da,db)=>[bx+(Kj+da)*e[j][0]+(Kk+db)*e[k][0],by+(Kj+da)*e[j][1]+(Kk+db)*e[k][1]];
        tiles.push({j,k,pts:[V(0,0),V(1,0),V(1,1),V(0,1)]});
      }
    }
    const cr=cos(rot),sr=sin(rot),T2=pt=>[ox+sc*(pt[0]*cr-pt[1]*sr),oy+sc*(pt[0]*sr+pt[1]*cr)];
    rect(radial(W/2,H/2,1200,blend(p[0],p[1],.3),p[0]));
    const rr=random(31),lx=-.6,ly=-.8;
    for(const t of tiles){
      const q=t.pts.map(T2),cx=(q[0][0]+q[2][0])/2,cy=(q[0][1]+q[2][1])/2;
      if(cx<-140||cx>W+140||cy<-140||cy>H+140)continue;
      const fat=sin(P*(t.k-t.j)/n);
      let lt=byDir?.28+.34*(.5+.5*cos(2*P*(t.j+t.k)/n)):.2+.4*fat*fat;
      lt+=(rr()-.5)*.05+.1*(1-hypot(cx-ox,cy-oy)/1100);
      const col=shade(lt);
      path(q,true);C.fillStyle=bevel?linear(q[0][0],q[0][1],q[2][0],q[2][1],blend(col,p[4],.16),col,blend(col,p[0],.22)):col;C.fill();
      if(seam>0){path(q,true);line(p[0],seam,.7)}
      if(bevel){
        const mx0=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4,my0=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;
        for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],nx=a[1]-b[1],ny=b[0]-a[0],l=hypot(nx,ny)||1;
          const sgn=(nx*((a[0]+b[0])/2-mx0)+ny*((a[1]+b[1])/2-my0))>0?1:-1,lit=sgn*(nx*lx+ny*ly)/l;
          C.beginPath();C.moveTo(a[0],a[1]);C.lineTo(b[0],b[1]);
          line(lit>0?p[4]:p[0],1.8,.25+.4*abs(lit)*(lit>0?1:.5));
        }
      }
    }
  }
