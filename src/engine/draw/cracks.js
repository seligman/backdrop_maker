  function cracks(){
    const S0=v.size,warp=v.wobble/100*(14+S0*.13),relief=v.relief/100,hair=v.hair/100,cw=v.crack;
    const ox=pick(0,100),oy=pick(0,100),rt=random(9);
    // a layer is a jittered grid of plate centres; the bisector distance gives true crack distance
    const makeLayer=(S,st)=>{
      const r=random(st),pad=3,nx=floor(W/S)+2*pad+2,ny=floor(H/S)+2*pad+2,X=new Float32Array(nx*ny),Y=new Float32Array(nx*ny),Tn=new Float32Array(nx*ny);
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        const k=j*nx+i;X[k]=(i-pad+.1+.8*r())*S;Y[k]=(j-pad+.1+.8*r())*S;Tn[k]=r();
      }
      return {S,pad,nx,ny,X,Y,Tn};
    };
    const A=makeLayer(S0,31),B=makeLayer(S0*.42,32);
    const lx=-.62,ly=-.78;
    // returns [distance to nearest crack, plate id tone, direction from plate centre x, y]
    const res=[0,0,0,0];
    const cell=(L,x,y)=>{
      const S=L.S,ci=floor(x/S)+L.pad,cj=floor(y/S)+L.pad;
      let best=1e9,bk=0;
      for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
        const k=(cj+b)*L.nx+ci+a,dx=x-L.X[k],dy=y-L.Y[k],d=dx*dx+dy*dy;
        if(d<best){best=d;bk=k}
      }
      const ax=L.X[bk],ay=L.Y[bk];let e=1e9;
      for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
        const k=(cj+b)*L.nx+ci+a;if(k===bk)continue;
        const bx=L.X[k],by=L.Y[k],dd=hypot(bx-ax,by-ay)||1;
        const d=((x-bx)*(x-bx)+(y-by)*(y-by)-best)/(2*dd);
        if(d<e)e=d;
      }
      res[0]=e;res[1]=L.Tn[bk];res[2]=x-ax;res[3]=y-ay;
    };
    // dpx only sets the antialias edge width of the crack lines (sub-pixel), so it cannot change the picture's layout
    const dpx=W/canvas.width;
    const r0=rgbRamp[0],r1=rgbRamp[512],dark=(r0[0]+r0[1]+r0[2]<=r1[0]+r1[1]+r1[2])?r0:r1;
    field((x,y)=>{
      const wx=x+warp*fbm(x/100+ox,y/100+oy,1),wy=y+warp*fbm(x/100+oy+7,y/100+ox+3,1);
      cell(A,wx,wy);
      const e=res[0],tone=res[1],dirx=res[2],diry=res[3],dl=hypot(dirx,diry)||1;
      // plate surface: own tone, a mottled glaze and a gentle tilt per plate
      const ph=tone*6.28;
      let t=.4+.09*(tone-.5)+.04*fbm(x/140+ox,y/140+oy,3)+.075*fbm(x/700+oy,y/700+ox+5,2)+.05*(tone>.5?1:-1)*(tone-.5)*(tone-.5)*4+relief*.03*((dirx*cos(ph)+diry*sin(ph))/S0);
      // raised plate: edges roll down and catch the light from the upper left
      const bevel=7+S0*.06,u=sat(1-e/bevel);
      const facing=(dirx*lx+diry*ly)/dl;
      t+=relief*(.2*facing*u*u-.09*u*u*u)+relief*.05*sat(e/(S0*.4));
      // crack: dark core, antialiased in design units
      const w=cw*(.7+.6*noise(x/90+ox,y/90)*.5+.3)*.5;
      let crack=1-smooth(sat((e-w)/(dpx*.8)+.5));
      // fine craquelure: a second, smaller network inside the plates
      let hl=0;
      if(hair>0&&e>1.5){cell(B,wx*1.0+31,wy*1.0+17);const e2=res[0];hl=hair*1.3*(1-smooth(sat((e2-cw*.22)/(dpx*.8)+.5)))*sat(e/10)}
      const c=rgbRamp[round(512*sat(t))],d=dark,k=sat(crack+hl*.6)*(crack>0?1:.7);
      const o=sat(crack+hl*.6);
      return [mix(c[0],d[0],o*.92),mix(c[1],d[1],o*.92),mix(c[2],d[2],o*.92)];
    });
  }
