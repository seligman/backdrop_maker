  function miura(){
    const a=v.cell,b=a*.8,theta0=v.fold*rad,warp=v.warp/100,la=v.light*rad,el=52*rad;
    const sk=a*.4*(.55+v.fold/100),nx=Math.ceil(W/a)+8,ny=Math.ceil(H/b)+8;
    const ph=pick(0,T),ph2=pick(0,T),L1=pick(520,720),L2=pick(380,560);
    const Lv=[cos(la)*cos(el),sin(la)*cos(el),sin(el)];
    const vert=(i,j)=>{
      const X0=(i-4)*a,Y0=(j-4)*b+((i&1)?sk:0);
      return [X0+warp*52*sin(Y0/L1+ph),Y0*(1-.07*warp)+warp*44*sin(X0/L2+ph2)];
    };
    rect(vertical(0,H,p[0],blend(p[0],p[1],.7)));
    const jr=random(9),faces=[];
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
      const A=vert(i,j),B=vert(i+1,j),Cc=vert(i+1,j+1),D=vert(i,j+1);
      const cx=(A[0]+B[0]+Cc[0]+D[0])/4,cy=(A[1]+B[1]+Cc[1]+D[1])/4;
      if(cx<-a*2||cx>W+a*2||cy<-b*2||cy>H+b*2)continue;
      const sa=((i+j)&1)?1:-1,sb=(i&1)?1:-1;
      // the fold angle swells and relaxes across the sheet, so the paper reads as curved
      const th=theta0*(1+.32*sin(cx/830+ph2)*cos(cy/610+ph));
      const n=[sa*sin(th),sb*sin(th)*.32,cos(th)],nl=hypot(n[0],n[1],n[2]);
      const d=(n[0]*Lv[0]+n[1]*Lv[1]+n[2]*Lv[2])/nl-sin(el);
      const t=sat(.5+d*.95+(jr()-.5)*.04);
      faces.push([A,B,Cc,D,t,sa,sb]);
    }
    for(const [A,B,Cc,D,t,sa,sb] of faces){
      C.beginPath();C.moveTo(...A);C.lineTo(...B);C.lineTo(...Cc);C.lineTo(...D);C.closePath();
      C.fillStyle=shade(.14+.68*t);C.fill();
      // each facet is brighter towards the crease it leans on
      C.save();C.clip();
      C.fillStyle=linear(A[0],A[1],Cc[0],Cc[1],alpha(p[4],.07*t*2),alpha(p[0],.2*(1-t)+.04));
      C.fillRect(A[0]-a*2,A[1]-b*2,a*4,b*4);C.restore();
    }
    // creases: lit edges on the side facing the light, shadowed on the other, with a thin soft shadow in the valley
    for(const [A,B,Cc,D,t] of faces){
      C.beginPath();C.moveTo(...D);C.lineTo(...A);C.lineTo(...B);line(alpha(p[4],1),1.1,.08+.24*t);
      C.beginPath();C.moveTo(...B);C.lineTo(...Cc);C.lineTo(...D);line(p[0],1.6,.08+.24*(1-t));
    }
    halo(W*.2,H*.08,1250,p[4],.2);
    rect(radial(W/2,H/2,1250,alpha(p[0],0),alpha(p[0],.4)));
    const gr=random(3);
    for(let i=0;i<7000;i++){const x=gr()*W,y=gr()*H;C.fillStyle=alpha(gr()<.5?p[4]:p[0],.04+gr()*.06);C.fillRect(x,y,1,1)}
  }
