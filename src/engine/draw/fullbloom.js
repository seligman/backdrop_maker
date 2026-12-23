  function fullbloom(){
    // Thin sheets stand on one point, the foot. Seen from above they are nested loops in a disc, the plan, folded by fingers pushed in from
    // its edge and by eddies. A point of a sheet is a point of its loop and a height h, 0 at the foot: how the plan is folded there, and where
    // that is in space, depends on the place and on h alone, one rule for all sheets, and one to one. So no two sheets ever cross, wherever
    // their rims are cut. They are drawn as triangles into a depth buffer, with ss x ss samples per pixel. Then come the rims, the soft shade,
    // the gold, and last the colours and the backdrop, pixel by pixel.
    // px: samples per unit of the scene, which is the picture at zoom 100. cu: samples per unit of the canvas, for the camera and the last loop.
    // A web page's background (state.page) is shown soft and small, so it gets one sample per pixel and a coarser mesh. Very large pictures get one too.
    const {ceil,atan2}=Math,h=canvas.height,w=canvas.width,pg=!!state.page,ss=s>3.5||s*v.zoom>600||pg?1:2;
    const zm=v.zoom/100,cu=s*ss,px=cu*zm,n=round(v.folds),plain=v.back===2,matte=v.coloring>0;
    // nr rows and nw places along the rim, from which the columns are spread
    const nr=pg?12:px<4?16:px<9?20:24,nw=pg?80:px<1.6?220:px<9?500:800,dt=1/nr;
    const r=random(51),u=(a,b)=>mix(a,b,r()),any=a=>u(-a,a),flip=r()<.35?-1:1;
    const el=(36+any(3))*rad,ce=cos(el),se=sin(el),D=4.6,lb=v.lobes/50,curl=v.curl/100;
    // Plan: x to the right, y away from us, radius about 1. All loops nearly touch at its front (0,-1). It is folded by pushes [x,y,1/r^2,dx,dy,part
    // left at the foot]: each moves what's inside its circle, by (dx,dy) in the middle and less and less towards the edge, and never by more than half
    // of r, so it is one to one. The fade is a cube: with a square the shade of every sheet would have a crease at the edge.
    // The numbers, here called the drawing, were fitted to the rims of a picture of such a flower: a head that leans to the right, a lobe under it, open
    // petals on the left, and the bundle of sheets between them. FREE: single pushes, some before the fingers and the rest after them. FINGERS [from
    // x,y, by way of x,y, to x,y, radius] are pushed in from the edge in short steps, and the loops wrap around them: one between the petals at the
    // upper left and the head, one between the upper and the lower petals on the left, and the deep cleft between head and lobe
    const FREE=[
      [-.75,.09,.57,.176,-.05],[.38,-.82,.79,.17,.089],[-.37,.46,.69,-.037,.186],[-.04,-.98,.5,.153,-.029],[.05,.71,.8,.058,.209],[-.86,.45,.43,-.126,-.061],
      [-.48,.04,.31,-.026,-.043],[.5,.21,.61,-.195,.003],[-.58,.27,.44,.145,.024],[.26,.65,.71,.171,.126],[.82,.47,.61,.032,-.083],[.86,.02,.8,-.18,-.112],
      [.38,-.98,.8,.202,-.039],[-.04,-.08,.71,-.183,-.074],[-.48,.64,.52,-.075,.12],[.81,-.36,.38,.108,-.028],[-.59,-.36,.51,.101,.134],[.94,-.59,.8,.108,.136],
      [1.02,-.43,.8,.009,.173],[.01,-.07,.32,-.116,-.012],[-.8,.41,.7,-.132,-.135],[-.78,-.6,.8,-.177,.006],[-.53,.09,.69,.192,.052],[-.13,-.19,.25,-.011,.043],
      [.21,-.32,.67,-.014,-.195],[-.53,.73,.8,-.057,.136],[-.16,-.23,.25,.037,-.072],[.07,.2,.69,.003,.15]],
      FINGERS=[
      [-.27,1.36,-.53,1.15,-.85,.71,.45],[-.92,.12,-.61,.04,-.1,-.2,.44],[.99,.45,.53,.13,.09,-.14,.44]];
    // the list of pushes, each moved a little by the seed (w: 1), or as they are in the drawing (0). (cx,cy): the end of the cleft
    let cx=0,cy=0;
    const fold=w=>{
      const out=[],vary=a=>w*any(a),add=(x,y,r,dx,dy,k)=>{const l=min(1,.5*r/(hypot(dx,dy)+1e-9));out.push(x,y,1/r/r,dx*l,dy*l,k)};
      const loose=([x,y,r,dx,dy])=>{
        const t=vary(.15),g=(1+vary(.16))*mix(1,min(1,.6+.4*curl),w),c=cos(t)*g,l=sin(t)*g;
        add(x+vary(.04),y+vary(.04),r,dx*c-dy*l,dy*c+dx*l,u(0,.06))};
      FREE.slice(0,14).forEach(loose);
      for(const e of FINGERS){
        const [X,Y,mx,my,x,y,r]=e.map((q,i)=>q+vary(i<4?.08:i<6?.06:.03)),k=u(.03,.1),l=7;let px=X,py=Y;
        for(let i=1;i<=l;i++){const t=i/l,e=1-t,a=e*e*X+2*e*t*mx+t*t*x,b=e*e*Y+2*e*t*my+t*t*y;add(px,py,r,a-px,b-py,k);px=a;py=b}
        cx=x;cy=y;
      }
      FREE.slice(14).forEach(loose);return Float64Array.from(out)};
    const drawing=fold(0),push=fold(1);
    // eddies [x,y,1/r^2,angle,part left at the foot] turn what's inside their circles: a wide one, which Curl winds up, and small ones
    const E=[[0,.15,1/1.44,(curl-1)*.9+any(.2),.3]];
    for(let i=0;i<4;i++){const a=u(-.6,3.6),l=u(.35,.75);E.push([l*cos(a),l*sin(a),1/u(.4,.7)**2,any(.65)*curl,u(.1,.5)])}
    // The height of the rims: a slope and lumps [x,y,radius,height] on the drawing, fitted too, and four more that the seed adds
    const G=[
      [.26,-.39,.39,.29],[.23,-.79,.9,-.16],[-.57,.52,.29,.39],[.4,.2,.25,-.2],[.63,-.81,.77,-.22],[-.53,-.62,.54,-.14],[.21,-.32,.43,.14],[-.46,-.07,.24,.27],
      [.86,0,.28,.29],[.3,.96,.41,.22],[-1.16,.67,.24,-.25],[-.74,-.08,.24,.26],[-.12,-.91,.86,-.23],[.5,-.08,.27,.4],[-.52,.68,.24,-.52],[.03,-.17,.39,.23],
      [-.25,.25,.24,.2],[.15,-.06,.24,-.34],[-.96,-.32,.24,.2]].map(([x,y,r,z])=>[x,y,1/r/r,z*(1+any(.08))]);
    for(let i=0;i<4;i++)G.push([any(1),u(-.3,1),1/u(.35,.6)**2,any(.15)]);
    // back: how far the foot stands in front of the middle of the plan. rec: how much lower the rim of a sheet is
    const back=.55,rec=[];
    let F=1,K=1,CX=0,CY=0,X3=0,Y3=0,Z3=0,sX=0,sY=0,sZ=0,PX=0,PY=0,id=0;const eye=()=>{const z=Z3-.5,d=D+Y3*ce-z*se;sX=CX+K*X3/d;sY=CY-F*(Y3*se+z*ce)/d;sZ=-d};
    // The loop of size q at the angle a (seen from the front of the disc), folded as it is at the height h: in full at the rim and a good way down.
    // Towards the front the loops draw together to 15% of their spacing, so that the foot is calm.
    function plan(q,a,h,P=push){
      const c=cos(a),l=2*c*mix(.6,q,mix(.15,1,smooth(sat(c/.6)))),t=h<1?(h*(2-h)+smooth(h))/2:1;let x=l*sin(a),y=l*c-.9-.1*q;
      for(let i=0;i<P.length;i+=6){
        const X=x-P[i],Y=y-P[i+1],f=1-(X*X+Y*Y)*P[i+2];if(f>0){const k=P[i+5],g=f*f*f*(k+(1-k)*t);x+=P[i+3]*g;y+=P[i+4]*g}}
      if(P===push)for(const e of E){const X=x-e[0],Y=y-e[1],f=1-(X*X+Y*Y)*e[2];if(f>0){const A=e[3]*f*f*f*(e[4]+(1-e[4])*t),c=cos(A),k=sin(A);x=e[0]+X*c-Y*k;y=e[1]+X*k+Y*c}}
      PX=x;PY=y;
    }
    // the height of the rim of sheet i there: any smooth height will do. It is taken from the place on the drawing, so that the rims stay as smooth as they
    // are there. Lobes: how far it departs from a plain one. Some sheets are lower in places
    function top(i,a){
      plan(sizeAt(i,a),a,1,drawing);let L=.733+.303*PY;
      for(const e of G){const X=PX-e[0],Y=PY-e[1];L+=e[3]*exp(-(X*X+Y*Y)*e[2])}
      L+=(lb-1)*.45*(L-.06-.9*smooth(sat((PY+1)/.9)));
      L*=1-rec[i]*(.5+.8*min(1,2*cos(a))*noise(i*7.3+.5,a*1.7+9));
      return L<.3?.05+.25*exp((L-.3)/.25):L;
    }
    // a point of a sheet in space (x right, y away, z up) and on the canvas: rays from the foot, bent into a bowl by one rule for each height
    function pos(q,a,h){plan(q,a,h);const g=h*pow((h+.05)/1.05,-.6);X3=PX*g*flip;Y3=(PY+back)*g;Z3=h;eye()}
    // The loops' sizes, large to small: Q[0] on the right, Q[1] at the upper left, Q[2] in the big petal below that. At the left the large ones are far
    // apart, so that each makes a petal of its own. The first ten sheets take the ten sizes of the drawing, more or less, and the others lie between two of them,
    // on the left close to one of the two
    const am=P/2,rj=random(77),us=[],Q=[
      [.963,.889,.824,.776,.761,.666,.617,.471,.401,.312],
      [.959,.895,.86,.843,.83,.821,.811,.801,.513,.467],
      [.981,.918,.752,.742,.733,.725,.715,.702,.688,.656]],
      at=(q,u)=>{const i=min(8,floor(u));return mix(q[i],q[i+1],u-i)};let x0=9,x1=-9,y0=9,y1=-9,fx=0;
    for(let i=0,o=rj();i<n;i++){
      us.push(i<10?i+(i%9?.3*rj()-.15:0):i%3===1?7.1+.8*((i*.206+o)%1):9.5*((i*.618034+o)%1));rec.push(.2*rj()**2)}
    us.sort((a,b)=>b-a);
    const [qr,ql,qc]=Q.map((q,j)=>{let l=0;return us.map(u=>l=max(l+.005,at(q,u>9?u:mix(u,floor(u)+smooth(smooth(u%1)),[.7,.6,.95][j]))))});
    // the size of sheet i at the angle a
    const sizeAt=(i,a)=>{
      const d=a/rad,e=smooth(sat(3+d/30));return mix(mix(qr[i],ql[i],smooth(sat(.5-d/50))*e),qc[i],smooth(sat((-36-d)/16))*e)};
    // fit: 868 units tall, standing at y=958, and a wide one squeezed a little. wide: half its width, tall: its height, foot: where it stands
    const spots=[];                                                                    // points of the rims [sheet,angle,x,y,z on the canvas,x,y in the plan]
    for(let i=0;i<n;i++)for(let a=-60;a<=60;a++)for(let j=0,b=a/60*am,t=top(i,b);j<2;j++){
      pos(sizeAt(i,b),b,t*(1-j*.4));if(!j)spots.push([i,b,sX,sY,sZ,PX,PY]);x0=min(x0,sX);x1=max(x1,sX);y0=min(y0,sY);if(sY>y1){y1=sY;fx=sX}}
    F=min(868/(y1-y0),1060/(x1-x0))*px;K=min(F,930/(x1-x0)*px);
    // lean: how much farther each sample up the picture is, for the whole flower. The soft shade leaves that out
    const sum=f=>spots.reduce((z,q)=>z+f(q[3],q[4]),0)/spots.length,ym=sum(y=>y),zm0=sum((y,z)=>z);
    const lean=sum((y,z)=>(y-ym)*(z-zm0))/sum(y=>(y-ym)**2)/F;
    const wide=(x1-x0)*K/px/2,tall=(y1-y0)*F/px,foot=960+(fx-(x0+x1)/2)*K/px;
    // Camera: the point (X,Y) of the scene is at (vx+zm*X, vy+zm*Y) of the canvas. Up to 100% the foot keeps its height, above that the top does, nearly.
    // At the ends of the two moves an edge of the flower is about at the middle of the canvas. In a corner they reach less far: the flower is round.
    const mx=v.panx/100,my=v.pany/100,head=958-tall,vx=960*(1-zm)+mx*(1-.3*my*my)*(.9*wide*zm+200/zm);
    let vy=zm<1?958*(1-zm):head*(1-zm)+140*(1-1/zm);
    vy+=abs(my)*(1-.3*mx*mx)*(my>0?540-60/zm-(vy+zm*958):540+60/zm-(vy+zm*head));
    // the flower's box in samples, fw x fh at (fox,foy), and the part of it that we work on, cw x ch at (ox,oy): what's on the canvas, and a margin
    // round it, since the soft shade near the canvas's edge depends on the sheets just outside
    const fw=ceil(2*wide*px+40*px),fh=ceil(tall*px+40*px),fox=round(((vx+960*zm)*cu-fw/2)/ss)*ss,foy=round(((vy+978*zm)*cu-fh)/ss)*ss;
    const pad=ceil(60*px/ss)*ss,ox=max(-pad,fox),oy=max(-pad,foy),cw=max(ss,min(w*ss+pad,fox+fw)-ox),ch=max(ss,min(h*ss+pad,foy+fh)-oy),off=80*px;
    CX=fox-ox+fw/2-K*(x0+x1)/2;CY=foy-oy+fh-20*px-F*y1;
    // now the samples: nearness Z (-20: nothing there), shade S, the sheet's number B; then the vertices of a sheet
    const Z=new Float32Array(cw*ch).fill(-20),S=new Float32Array(cw*ch),B=new Uint8Array(cw*ch),cap=(nr+6)*1500,buf=()=>new Float32Array(cap);
    const VX=buf(),VY=buf(),VZ=buf(),VS=buf(),qx=buf(),qy=buf(),qz=buf(),see=new Uint8Array(cap),tt=[],rims=[];
    const wt=new Float64Array(nw+1),U=new Float64Array(1500),tops=new Float64Array(1500);
    const la=v.light*rad,sl=sin(la),lx=sl*.44,ly=-.9,lz=cos(la)*.44,hl=1/hypot(lx,ly-ce,lz+se);
    // Hidden patches of the sheets are left out, and only those. T0: the least nearness so far in each tile of tl x tl samples, which is that of the
    // sample low. M: the least of a tile and the eight around it. So a piece of a sheet in the tile that is farther than M all over, and not longer than
    // a tile with its rim line (rw to each side), is hidden
    const rw=max(1.3,(matte?.6:1.15)*px),tl=ceil(4+2*px),mw=ceil(cw/tl),mh=ceil(ch/tl),T0=new Float32Array(mw*mh).fill(-20),T1=T0.slice(),M=T0.slice();
    const low=Int32Array.from(T0,(_,i)=>floor(i/mw)*tl*cw+i%mw*tl);
    function tiles(){
      for(let j=0,k=0;j<mh;j++)for(let i=0;i<mw;i++,k++)if(Z[low[k]]!==T0[k]){              // if not, that sample is still the least: Z only grows
        let m=9;for(let y=j*tl;y<min(ch,j*tl+tl);y++)for(let o=y*cw+i*tl,e=min(o+tl,y*cw+cw);o<e;o++)if(Z[o]<m){m=Z[o];low[k]=o}
        T0[k]=m}
      for(let j=0,k=0;j<mh;j++)for(let i=0;i<mw;i++,k++)T1[k]=min(T0[i?k-1:k],T0[k],T0[i<mw-1?k+1:k]);
      for(let j=0,k=0;j<mh;j++)for(let i=0;i<mw;i++,k++)M[k]=min(T1[j?k-mw:k],T1[k],T1[j<mh-1?k+mw:k]);
    }
    const near=(x,y)=>x>=0&&y>=0&&x<cw&&y<ch?M[(y/tl|0)*mw+(x/tl|0)]:x<-off||y<-off||x>cw+off||y>ch+off?9:-20;   // well off the canvas: hidden
    for(id=0;id<n;)sheet();
    // Sheet number id: its vertices, which of its patches may show, the shade of those, and then their triangles
    function sheet(){
      const thick=min(1,px*.9)*(matte?.3:1),gp=tl-rw;let nt=2;
      // columns: spread along the rim by its length and turning; rows: three close to the rim, then the shared parts tt of the way down
      for(let a=0,x=0,y=0,d=0;a<=nw;a++){
        const b=(2*a/nw-1)*am;pos(sizeAt(id,b),b,top(id,b));const dx=sX-x,dy=sY-y,l=sqrt(dx*dx+dy*dy),e=atan2(dy,dx),q=abs(e-d);
        wt[a]=a?wt[a-1]+l+(a>1?min(q,T-q,1)*min(l,20*px)*4:0):0;x=sX;y=sY;d=e}
      const nu=min(1498,max(20,round(wt[nw]/((pg?22:10)+1.2*px))));
      for(let a=0,j=0;a<=nu;a++){const g=a/nu*wt[nw];while(j<nw-1&&wt[j+1]<g)j++;U[a]=((j+min(1,(g-wt[j])/(wt[j+1]-wt[j]||1)))*2/nw-1)*am}
      tt[0]=0;tt[1]=.016;tt[2]=.045;for(let j=1;j<=nr;j++){if(j>nr-2)tt[++nt]=(j-.5)*dt;if(j*dt>tt[2]+.008)tt[++nt]=j*dt}
      const row=nt+1,rim=new Float32Array((nu+1)*7);rims.push(rim);see.fill(0,0,(nu+1)*row);
      for(let a=0,o=0;a<=nu;a++){
        const t=tops[a]=top(id,U[a]),k=sizeAt(id,U[a]);for(let j=0;j<=nt;j++,o++){pos(k,U[a],t*(1-tt[j]));qx[o]=X3;qy[o]=Y3;qz[o]=Z3;VX[o]=sX;VY[o]=sY;VZ[o]=sZ}}
      // The small loops come first, and hide most of the rest. A patch is drawn (see: 2, and 1 for its corners) if one of its m x l pieces may show:
      // near is taken at the middle of the piece, and more is how much nearer than its middle a piece can be
      if(id)tiles();
      for(let a=0,b=0;a<nu;a++,b++)look:for(let j=0;j<nt;j++,b++){
        const c=b+row,x0=VX[b],y0=VY[b],z0=VZ[b],x1=VX[b+1],y1=VY[b+1],z1=VZ[b+1],x2=VX[c],y2=VY[c],z2=VZ[c],x3=VX[c+1],y3=VY[c+1],z3=VZ[c+1];
        const m=ceil(max(abs(x2-x0),abs(y2-y0),abs(x3-x1),abs(y3-y1),1)/gp),l=ceil(max(abs(x1-x0),abs(y1-y0),abs(x3-x2),abs(y3-y2),1)/gp);
        const more=(max(abs(z0-z2),abs(z1-z3))/m+max(abs(z0-z1),abs(z2-z3))/l)/2+.0005;
        for(let i=0;i<m;i++)for(let e=0,t=(i+.5)/m;e<l;e++){
          const u=(e+.5)/l,up=u>t,z=up?z0+u*(z1-z0)+t*(z3-z1):z0+t*(z2-z0)+u*(z3-z2);
          if(!(near(up?x0+u*(x1-x0)+t*(x3-x1):x0+t*(x2-x0)+u*(x3-x2),up?y0+u*(y1-y0)+t*(y3-y1):y0+t*(y2-y0)+u*(y3-y2))>z+more)){
            see[b]=3;see[b+1]|=1;see[c]|=1;see[c+1]|=1;continue look}
        }
      }
      for(let a=0,o=0;a<=nu;a++){
        const b0=a>0?row:0,b1=a<nu?row:0,X=qx[o],Y=qy[o],Q=qz[o],far=hypot(X,Y,Q),front=exp(-8*(X*X+Y*Y+Q*Q)),k=sizeAt(id,U[a]);let g0=0,g1=0;
        if(see.subarray(o,o+row).some(e=>e)){                // g0, g1: how far the next sheets inside and outside are. front: near the foot
          pos(k+.003,U[a],tops[a]);const x=X3-X,y=Y3-Y,z=Z3-Q;pos(k,U[a]+.003,tops[a]);
          const i=X3-X,j=Y3-Y,l=Z3-Q,f=(x*i+y*j+z*l)/(i*i+j*j+l*l+1e-12),open=hypot(.2,hypot(x-f*i,y-f*j,z-f*l)/.003);
          g0=open*(id?k-sizeAt(id-1,U[a]):9);g1=open*(id<n-1?sizeAt(id+1,U[a])-k:9);
        }
        rim.set([VX[o],VY[o],VZ[o],-1,VX[o+1]-VX[o],VY[o+1]-VY[o],VZ[o+1]-VZ[o]],a*7);
        for(let j=0;j<=nt;j++,o++)if(see[o]){
          const e=o-b0,f=o+b1,j0=j>0?o-1:o,j1=j<nt?o+1:o,x=qx[o],y=qy[o],z=qz[o],dep=tt[j]*far;
          const ax=qx[f]-qx[e],ay=qy[f]-qy[e],az=qz[f]-qz[e],bx=qx[j1]-qx[j0],by=qy[j1]-qy[j0],bz=qz[j1]-qz[j0];
          // the normal, turned to the eye (which way it turned tells which neighbour stands in front), and shorter where edge-on, so that both
          // faces meet in one shade
          let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=1/(sqrt(nx*nx+ny*ny+nz*nz)||1);
          const nv=nz*(.5+D*se-z)-nx*x-ny*(D*ce+y),up=nv>0?1:-1;l*=up*min(1,abs(nv)*l*2.5);nx*=l;ny*=l;nz*=l;
          // ao: the depth below the rim against the width g of the fold. side: the light falls off across the flower. Then a soft lamp, which a sheet
          // loses a little way below its rim (less on the faces that look out of the flower, g>1), and its satin gloss. A rim shows less in a tight bundle
          const g=up*flip>0?g0:g1,ao=1/(1+pow(.3*dep/(g*(1-tt[j])+.004+.3*front),1.2));
          const side=mix(.34,.96,smooth(sat(.62+.6*x*sl+.1*(z-.6-y))));
          const lamp=mix(pow(sat(.5+.5*(nx*lx+ny*ly+nz*lz)),1.8),.45,.7*front)*(.25+.75*ao)*mix(1,exp(-dep*7),g>1?.2:.46-.28*front);
          const gloss=(matte?.06:.32)*pow(max(0,nx*lx+ny*(ly-ce)+nz*(lz+se))*hl,8)*(.2+.8*ao);
          const q=side*(.21+1.12*lamp+gloss+.03*exp(-dep*16))*(.62+.38*ao)+.34*exp(-4*z)*sat(.3-ny);
          VS[o]=q<.6?q:.6+.36*(1-exp((.6-q)/.36));if(!j)rim[a*7+3]=min(1,VS[o]+thick*side*(.05+.24*VS[o])*min(1,.2+g*K/D/px/5,2*far));
        }
      }
      id++;for(let a=0,b=0;a<nu;a++,b++)for(let j=0;j<nt;j++,b++)if(see[b]>1){tri(b,b+1,b+row+1);tri(b,b+row+1,b+row)}
    }
    // one triangle, depth tested (of two that all but touch, the first one stays). With al it is a piece of a rim line of that shade instead, and
    // VS runs -1..1 across the line
    function tri(a,b,c,al){
      const x0=VX[a],y0=VY[a],x1=VX[b],y1=VY[b],x2=VX[c],y2=VY[c],ya=max(0,ceil(min(y0,y1,y2)-.5)),yb=min(ch-1,floor(max(y0,y1,y2)-.5)),det=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);
      const z0=VZ[a],e1=(VZ[b]-z0)/det,e2=(VZ[c]-z0)/det,s0=VS[a],d1=(VS[b]-s0)/det,d2=(VS[c]-s0)/det;if(ya>yb||abs(det)<1e-9)return;
      const zx=e1*(y2-y0)-e2*(y1-y0),zy=e2*(x1-x0)-e1*(x2-x0),tx=d1*(y2-y0)-d2*(y1-y0),ty=d2*(x1-x0)-d1*(x2-x0);
      for(let y=ya;y<=yb;y++){
        const Y=y+.5,g=ss<2?.5:y&1?.75:.25;let lo=1e9,hi=-1e9,x;                  // odd rows sample half a step aside: smoother steep edges
        if((y0<=Y)!==(y1<=Y)){x=x0+(Y-y0)*(x1-x0)/(y1-y0);if(x<lo)lo=x;if(x>hi)hi=x}
        if((y1<=Y)!==(y2<=Y)){x=x1+(Y-y1)*(x2-x1)/(y2-y1);if(x<lo)lo=x;if(x>hi)hi=x}
        if((y2<=Y)!==(y0<=Y)){x=x2+(Y-y2)*(x0-x2)/(y0-y2);if(x<lo)lo=x;if(x>hi)hi=x}
        const xa=max(0,ceil(lo-g)),e=y*cw+min(cw-1,ceil(hi-g)-1);
        let o=y*cw+xa,z=z0+(xa+g-x0)*zx+(Y-y0)*zy,q=s0+(xa+g-x0)*tx+(Y-y0)*ty;
        if(al===undefined)for(;o<=e;o++,z+=zx,q+=tx){if(z>Z[o]+.0004){Z[o]=z;S[o]=q;B[o]=id}}
        else for(;o<=e;o++,z+=zx,q+=tx){
          const f=min(1,(1-abs(q))*1.6),d=Z[o];                                      // past the outline the cover f is kept as the depth f-20
          if(d<-9){if(f-20>d){Z[o]=f-20;S[o]=al}}else if(z>d-(B[o]===id?.0015:.0001)){S[o]+=(al-S[o])*f;if(z>d&&v.coloring<2)Z[o]+=(z-d)*f}
        }
      }
    }
    // Where a sheet turns away, a sliver of its far side shows along the edge, less than a pixel wide and often darker: the two samples there take the
    // shade from further in
    if(!pg)for(let y=3;y<ch-3;y++)for(let e=y*cw+3,l=e+cw-6;e<l;e++){
      const z=Z[e]-.02,b=B[e];if(z>-9)for(let d=1;;d=cw){
        if(z>Z[e-d]){if(B[e+3*d]===b)S[e]=S[e+d]=S[e+3*d]}else if(z>Z[e+d]&&B[e-3*d]===b)S[e]=S[e-d]=S[e-3*d];if(d>1)break}
    }
    // rim lines: soft strips along each top edge, sloping in depth as the sheet does there (the plane through the rim and the next row)
    for(id=1;id<=n;id++){
      const r=rims[id-1],c=r.length/7;
      for(let a=0;a<c;a++){
        const b=max(0,a-1)*7,e=min(c-1,a+1)*7,q=a*7,o=a*2,dx=r[e]-r[b],dy=r[e+1]-r[b+1],dz=r[e+2]-r[b+2],l=rw/(sqrt(dx*dx+dy*dy)||1),u=r[q+4],y=r[q+5];
        const g=min(.02,max(-.02,l*(r[q+6]*(dx*dx+dy*dy)-dz*(u*dx+y*dy))/(y*dx-u*dy||1e-9)));
        VX[o]=r[q]-dy*l;VY[o]=r[q+1]+dx*l;VX[o+1]=r[q]+dy*l;VY[o+1]=r[q+1]-dx*l;VZ[o]=r[q+2]+g;VZ[o+1]=r[q+2]-g;VS[o]=1;VS[o+1]=-1;
      }
      // each piece has one shade: where it changes from one vertex to the next, the stretch is cut into m pieces, at the vertices from d on
      for(let a=0,d=2*c;a<c-1;a++)for(let i=0,o=a*2,s=r[a*7+3],e=r[a*7+10],p=s<0?e:s,q=e<0?s:e,m=p<0?0:min(8,ceil(abs(q-p)*70+.01));i<m;i++){
        for(let k=0;k<4;k++){const e=o+(k&1),t=(i+(k>>1))/m;VX[d+k]=mix(VX[e],VX[e+2],t);VY[d+k]=mix(VY[e],VY[e+2],t);VZ[d+k]=mix(VZ[e],VZ[e+2],t);VS[d+k]=VS[e]}
        const al=mix(p,q,(i+.5)/m);tri(d,d+1,d+3,al);tri(d,d+3,d+2,al);
      }
    }
    // soft shade: the depths averaged over cells of 4 units (8 for a page), blurred narrowly (N1) and widely (N2). What lies behind its surroundings is shaded
    const cell=(pg?8:4)*px,gw=ceil(cw/cell)+2,gh=ceil(ch/cell)+2,N0=new Float32Array(gw*gh),cnt=new Float32Array(gw*gh),st=max(1,floor(cell/4));
    for(let y=0;y<ch;y+=st)for(let x=0;x<cw;x+=st){const i=floor(y/cell+.5)*gw+floor(x/cell+.5),z=Z[y*cw+x];N0[i]+=z>-9?z+D+.5-lean*(y-CY):0;cnt[i]++}
    for(let i=0;i<gw*gh;i++)N0[i]=N0[i]/max(1,cnt[i])-D-.5;
    const box=(a,r,d,n,m,e)=>{                                                         // the mean of 2r+1 cells along m lines of n cells, d apart
      const b=new Float32Array(a.length);
      for(let j=0;j<m;j++){const at=i=>a[j*e+min(n-1,max(0,i))*d];let q=0;for(let i=-r;i<=r;i++)q+=at(i);for(let i=0;i<n;i++){b[j*e+i*d]=q/(2*r+1);q+=at(i+r+1)-at(i-r)}}
      return b};
    const blur=(a,r)=>{for(let i=0;i<2;i++)a=box(box(a,r,1,gw,gh,gw),r,gw,gh,gw,1);return a},N1=blur(N0,pg?3:5),N2=blur(N1,pg?6:12);
    const get=(N,x,y)=>{
      x=min(gw-1.01,max(0,x/cell));y=min(gh-1.01,max(0,y/cell));const i=floor(x),j=floor(y),a=x-i,k=j*gw+i;
      return mix(mix(N[k],N[k+1],a),mix(N[k+gw],N[k+gw+1],a),y-j)};
    // GOLD, and the mottling of matte sheets: a solid texture fills the space around the flower and the sheets cut through it, so it is foreshortened
    // with a sheet and bends with it. Lengths are in units of the scene: x to the right, y up, z away from the eye. Each sheet has a part of the
    // texture to itself.
    const kz=K/D/px,flecks=v.coloring>1,leaf=v.coloring===3,rg=random(91),salt=floor(rg()*2**31),rich=Array.from({length:n+1},()=>.65+.6*rg());
    const zones=[],imul=Math.imul;
    const hash=(i,j,k)=>{let h=imul(i,0x27d4eb2d)^imul(j,0x165667b1)^imul(k,0x1b873593)^salt;h=imul(h^h>>>15,0x2c1b3c6d);h=imul(h^h>>>12,0x297a2d39);return h^h>>>15};
    function solid(x,y,z){                                                             // smooth noise in space, -1..1
      const N=noiseData,i=floor(x),j=floor(y),k=floor(z),a=smooth(x-i),b=smooth(y-j),o=i+j*251+k*7919;
      const row=o=>{const p=N[o&65535];return p+(N[o+1&65535]-p)*a},A=row(o),C=row(o+7919),E=A+(row(o+251)-A)*b;
      return E+(C+(row(o+8170)-C)*b-E)*smooth(z-k)}
    // Zones [x,y,z,1/size squared] where the dust thickens into leaf, more on some sheets than on others (rich). Each is at the rim nearest to a point:
    // two points of the plan, at the end of the cleft and up its far side, where the sheets are bundled, and three of the flower's box (-1..1), the loops
    // on one side, the lobe on the other, and anywhere. In front if there is a choice.
    if(flecks)for(const [x,y,size,box] of [[cx,cy,95],[cx+.2,cy+.4,62],[-.8*flip,.05,96,1],[.7*flip,-.05,78,1],[2*rg()-1,rg()-.7,60,1]]){
      const X=(x0+x1+(x+.3*rg()-.15)*(x1-x0))/2,Y=(y0+y1+(y+.4*rg()-.2)*(y1-y0))/2;let d=1e9,o;
      for(const q of spots){const e=(box?hypot((q[2]-X)*K,(q[3]-Y)*F)/px:400*hypot(q[5]-x,q[6]-y))-.4*(q[4]+D)*kz;if(e<d){d=e;o=q}}
      pos(sizeAt(o[0],o[1]),o[1],top(o[0],o[1])*.95);const q=-sZ/D/px;zones.push([(sX-CX)*q,(CY-sY)*q,-(sZ+D)*kz,1/size/size]);
    }
    // gild() looks at the sample e of the sheet k, at (x,y), and finds how much of it is gold (gc), the tone of that (gt: 0 bronze, 1 rich, 2 pale) and
    // the mottling (gm). It leaves for drops() the place in the texture (tu,tv,tw), the width of a pixel there (g, and gs on the slope of the sheet),
    // the slope (zx,zy), and the grain (f1)
    let gc=0,gt=0,gm=1,tu=0,tv=0,tw=0,g=0,gs=0,zx=0,zy=0,f1=0;
    function gild(e,x,y,k){
      const z=Z[e],q=-z/D/px,X=(x-CX)*q,Y=(CY-y)*q,V=-(z+D)*kz,sx=X+k*137.3,sy=Y+k*71.9;
      g=ss*q;zx=B[e+1]===k?(z-Z[e+1])*kz*ss:0;zy=B[e+cw]===k?(z-Z[e+cw])*kz*ss:0;gs=min(3*g,sqrt(g*g+zx*zx+zy*zy));
      tu=sx*.8+sy*.6+400;tv=sy*.8-sx*.6+400;tw=V+k*13.7;gc=0;gt=1;
      const w2=solid(tu/19,tv/19,tw/19),f3=gs<.8?solid(tu/.6,tv/.6,tw/.6)*sat(2-gs/.4):0;f1=gs<6?solid(tu/3.3,tv/3.3,tw/3.3)*sat(2-gs/3):0;
      gm=1+.07*f1+.035*w2+.05*f3;if(!flecks)return;
      const w1=solid(sx/60,sy/60,tw/60);let l=0;
      for(const o of zones){const a=X-o[0],b=Y-o[1],c=V-o[2],d=(a*a+b*b+c*c)*o[3];if(d<5)l+=1.7*exp(-d)}
      const m=(w1*.36+w2*.18-.12+min(1.5,l*(rich[k]+.55*w1)))*(leaf?1:.45),dense=smooth(sat(m*1.15+.2));
      if(leaf&&m>-.2){                                                                 // leaf: where zone and grain add up to enough, in a haze of bronze
        const f2=gs<2.4?solid(tu/1.4,tv/1.4,tw/1.4)*sat(2-gs/1.2):0,a=sat((m-.7+.4*f1+.45*f2+.2*f3)*(1.2+min(6,1/g))+.5);
        gc=a+(1-a)*.3*smooth(sat(m*1.4+.2));gt=a?a/gc*(.95+.45*f1+.75*f2+.5*f3+.45*w2):0}
      drops(2.6,.05+.95*dense,.2,.48,1);drops(6.2,.05+.65*dense,.14,.44,1.2);drops(15,.27+.4*dense,.11,.44,1.65);drops(38,.75,.12,.32,1.65);
    }
    // Drops: a grid of cells c wide, and a share p of them holds one ball of r0 to r1 cells, wholly inside its cell: so one look at one cell is enough
    function drops(c,p,r0,r1,tone){
      const far=sat((gs/c-.45)*2.5);                                                   // too fine for the pixels: the balls' share of the space as a tint instead
      if(far){const a=p*1.05*(r0+r1)*(r0*r0+r1*r1)*far;gt+=(tone-gt)*a;gc+=(1-gc)*a;if(far===1)return}
      const x=tu/c,y=tv/c,z=tw/c,i=floor(x),j=floor(y),l=floor(z),h=hash(i,j,l+c*64|0);if((h&4095)>p*4096)return;
      const h2=imul(h,0x5bd1e995)^h>>>13,t=(h>>>12&255)/255,r=r0+(r1-r0)*t*t,k=(1-2*r)/1023;
      const a=x-i-r-k*(h2&1023),b=y-j-r-k*(h2>>>10&1023),e=z-l-r-k*(h2>>>20&1023),d2=a*a+b*b+e*e;if(d2>(r+gs/c)**2)return;
      // w: the width of a pixel across the edge, in cells. The edge is a little uneven. Then each drop has its own cover and tone
      const d=sqrt(d2)+1e-6,w=hypot((.8*a-.6*b)*g+e*zx,e*zy-(.6*a+.8*b)*g)/d/c+1e-6;
      const f=sat((r*(1-(h>>>20&7)*.026*(1+f1))-d)/w+.5)*min(1,9*r*r/w/w)*(1-far)*(.65+(h>>>27)/31*.35);
      gt+=(tone+(h>>>23&15)/15*1.1-.55+.35*f1-gt)*f;gc+=(1-gc)*f;
    }
    // backdrop: a pale wall that darkens to the corners, a floor from 78% of the height, the flower's soft shadow on it
    // pl: the palette from its dark end to its light one
    const lum=c=>{const a=rgb(c);return a[0]*.3+a[1]*.59+a[2]*.11},pl=lum(p[0])>lum(p[4])?p.slice().reverse():p;
    const im=C.createImageData(w,h),out=im.data,dark=v.back===1,ink='#000000',tone=(a,b,t,c,u)=>rgb(blend(blend(a,b,t),c??a,u??0));
    const wall=dark?tone(pl[0],pl[1],.4):tone(pl[4],'#ffffff',.17),edge=dark?tone(pl[0],ink,.35):tone(pl[4],pl[3],.22,pl[0],.15);
    const flr=dark?tone(pl[0],pl[1],.14):tone(pl[4],pl[3],.26,pl[0],.46),deep=dark?tone(pl[0],ink,.3):tone(pl[0],pl[3],.12,pl[2],.18),blk=tone(pl[0],ink,.5),p0=rgb(pl[0]);
    // rp: the sheets' colours, dark to bright, in 1024 steps, the stops softened. gr: gold in 128 steps, bronze, pl[3], pl[4]
    const rp=new Float32Array(3075),gr=new Float32Array(387),gp=[blend(pl[3],pl[0],.55),pl[3],pl[4]].map(rgb),stop=matte?[0,.24,.6,.86,1]:[0,.4,.62,.86,1];
    const pal=(matte?[pl[0],pl[0],pl[1],pl[2],blend(pl[2],pl[4],.35)]:[plain?pl[0]:blend(pl[0],ink,.4),pl[1],pl[2],pl[3],blend(pl[3],'#ffffff',.42)]).map(rgb);
    for(let i=0;i<3075;i++)for(let j=-3;j<=3;j++){
      const e=sat(floor(i/3)/1024+j*.015);let k=0;while(k<3&&e>stop[k+1])k++;
      rp[i]+=mix(pal[k][i%3],pal[k+1][i%3],(e-stop[k])/(stop[k+1]-stop[k]))/7}
    for(let i=0;i<387;i++){const e=floor(i/3)/64,k=e<1?0:1;gr[i]=mix(gp[k][i%3],gp[k+1][i%3],e-k)}
    // with one sample per pixel, a pixel on an edge (its neighbours lie on another sheet, or much nearer or farther) takes its eight neighbours in too
    const tent=[1,2,1,2,4,2,1,2,1],step=(a,d)=>B[a-d]!==B[a]||B[a+d]!==B[a]||abs(Z[a-d]+Z[a+d]-2*Z[a])>.02;
    const edgy=(x,y,a)=>ss<2&&x>0&&y>0&&x<cw-1&&y<ch-1&&(step(a,1)||step(a,cw));
    // one line of the picture; a function of its own, which browsers speed up sooner than a loop in here
    const xc=(foot+960)/2,lit=max(-1,min(1,-2*sl)),rs=ceil(rw),vig=.75*min(1,zm)**1.2;
    function scan(y){
      const Y=((y+.5)/s-vy)/zm,by=y*ss-oy,ka=mix(.28,.73,smooth(sat((950-Y)/320))),up=smooth(sat((Y-838)/80))*.93,hw=wide*(.52+(Y-870)*.0017);
      const soft=1/(.3+max(0,Y-860)*.0016),cd=((Y-953)/(Y<953?9:26))**2,fl=1+min(0,Y-1000)*.0012,sh=.3*exp(-(((Y-992)/9)**2));
      for(let x=0,o=y*w*4,had=-9,wr=0,wg=0,wb=0;x<w;x++,o+=4){
        // the plain backdrop, the cover c and shade q of the sheets, the cover and tone of gold, and the samples' weight. j: a fine even dither, against bands
        let c=0,q=0,r=p0[0],g=p0[1],b=p0[2],au=0,tn=0,ns=ss*ss;const bx=x*ss-ox,i=x*.7548776662+y*.569840291,j=(i-floor(i)-.5)*.99;
        if(bx>=0&&by>=0&&bx<=cw-ss&&by<=ch-ss)for(let i=0,n1=-9,n2=0,was=0,a=by*cw+bx,soft=edgy(bx,by,a),m=soft?9:ns;i<m;i++){
          const X=soft?i%3-1:i&1,Y=soft?floor(i/3)-1:i>>1,e=a+Y*cw+X,z=Z[e],f=(soft?tent[i]:1)*min(1,z+20);if(soft)ns=16;if(f<=0)continue;
          if(z>-9&&n1===-9){n1=get(N1,bx+lx*28*px,by-10*px);n2=get(N2,bx+lx*70*px,by-25*px);
            n1+=lean*(by-CY);n2+=lean*(by-CY)}
          let l=S[e]*(z>-9?(1-ka*smooth(sat((n1-z)*9)))*(1-ka*smooth(sat((n2-z)*4.5))):1);c+=f;
          if(matte&&l>.1){                                                           // the strip past the outline takes after the sheet beside it
            const a=z>-9?e:e+(B[e+rs]?rs:B[e-rs]?-rs:B[e+rs*cw]?rs*cw:B[e-rs*cw]?-rs*cw:0);
            if(B[a]!==was)gild(a,bx+X,by+Y,was=B[a]);if(was){l*=gm;au+=f*gc;tn+=f*gc*gt}}
          q+=f*l;
        }
        if(!plain&&c<ns-.001)if(pg&&x&1&&had===x-1){r=wr;g=wg;b=wb}else{                         // a page takes each colour twice
          const X=((x+.5)/s-vx)/zm,dx=(X-960)/1000,dy=(Y-600)/640,t=sat((dx*dx+dy*dy)*vig),e=t*(1.6-.6*t),fy=(Y-818-dx*dx*22)/62;
          r=mix(wall[0],edge[0],e);g=mix(wall[1],edge[1],e);b=mix(wall[2],edge[2],e);
          if(fy>0){                                                                    // the floor is paler on the side the light comes from
            const l=smooth(min(1,fy))*mix(.25,1,smooth(sat(.5+dx*lit*1.1)))*fl,d=up*smooth(sat((1-abs(X-xc)/hw)*soft+.5));
            const ex=((X-foot)/(wide*.36))**2,k=.94*exp(-ex-cd),m=sh*exp(-ex*1.6);
            const lay=(c,i)=>mix(mix(mix(mix(c,flr[i],l),deep[i],d),blk[i],k),flr[i],m);r=lay(r,0);g=lay(g,1);b=lay(b,2);
          }
          wr=r;wg=g;wb=b;had=x;
        }
        if(c>0){
          const v=q/c,e=round(sat(v)*1024)*3,f=c/ns;let cr=rp[e],cg=rp[e+1],cb=rp[e+2];
          if(au>.002){                                                                 // gold: the light of its sheet, a bit brighter
            const a=au/c,k=round(min(2,max(0,tn/au))*64)*3,l=min(1.15,1.5*pow(max(0,v-.1),1.2));
            cr+=(p0[0]+(gr[k]-p0[0])*l-cr)*a;cg+=(p0[1]+(gr[k+1]-p0[1])*l-cg)*a;cb+=(p0[2]+(gr[k+2]-p0[2])*l-cb)*a}
          r+=(cr-r)*f;g+=(cg-g)*f;b+=(cb-b)*f}
        out[o]=r+j;out[o+1]=g+j;out[o+2]=b+j;out[o+3]=255;
      }
    }
    for(let y=0;y<h;y++)scan(y);
    C.putImageData(im,0,0);
  }
