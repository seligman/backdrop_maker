  function sandpile(){
    const soft=v.soft*.01,tones=[[0,.34,.62,.92],[0,.16,.66,1],[.92,.62,.34,0]][+v.tones];
    const tc=tones.map(t=>rgbRamp[round(512*t)]);
    // Abelian sandpile of M grains on one eighth of the plane (x >= y); the other seven are its mirror images.
    // A cell on the diagonal is its own mirror image, so it feeds only two cells, and a cell next to the diagonal
    // feeds it twice (once for itself, once for its mirror). Toppling order doesn't change an abelian pile.
    function heights(M){
      const r=sqrt(M/(P*2.125)),Q=Math.ceil(r*1.15)+4,S=Q+2,h=new Int32Array(S*S);
      h[0]=M;
      let hi=new Int32Array(Q+2).fill(-1),nhi=new Int32Array(Q+2);hi[0]=1;hi[1]=1;
      for(;;){
        nhi.fill(-1);let any=false;
        for(let y=0;y<Q;y++){
          const b=min(Q-1,hi[y]);if(b<y)continue;
          let th=-1;const o=y*S;
          for(let x=y;x<=b;x++){
            const i=o+x,q=h[i];
            if(q>=4){
              const t=q>>2;h[i]=q&3;th=x;
              h[i+1]+=t;
              if(x===y){if(x>=1)h[i-S]+=x===1?2*t:t}
              else{
                if(x===y+1){h[i+S]+=2*t;h[i-1]+=x===1?4*t:2*t}else{h[i+S]+=t;h[i-1]+=t}
                if(y>=1)h[i-S]+=y===1?2*t:t;
              }
            }
          }
          if(th>=0){
            any=true;
            for(let rr=max(0,y-1);rr<=y+1&&rr<Q;rr++)if(th+1>nhi[rr])nhi[rr]=th+1;
          }
        }
        if(!any)break;
        const tmp=hi;hi=nhi;nhi=tmp;
      }
      for(let y=0;y<Q;y++)for(let x=y+1;x<Q;x++)h[x*S+y]=h[y*S+x];
      return {h,Q,S,r};
    }
    // colour per cell, with an optional 3x3 blur so two-cell checker regions read as flat tones
    function pile({h,Q,S,r}){
      const out=[new Float32Array(Q*Q),new Float32Array(Q*Q),new Float32Array(Q*Q)];
      const at=(x,y)=>tc[h[(y<0?-y:min(Q-1,y))*S+(x<0?-x:min(Q-1,x))]&3];
      for(let y=0;y<Q;y++)for(let x=0;x<Q;x++){
        const c=tc[h[y*S+x]&3],i=y*Q+x;
        let a=0,b=0,d=0;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
          const cc=at(x+dx,y+dy),w=(2-abs(dx))*(2-abs(dy));a+=cc[0]*w;b+=cc[1]*w;d+=cc[2]*w;
        }
        out[0][i]=mix(c[0],a/16,soft);out[1][i]=mix(c[1],b/16,soft);out[2][i]=mix(c[2],d/16,soft);
      }
      return {a:out,Q,r};
    }
    const k=7-5.8*soft,R0=H*.47*v.size*.01,ang=v.rot*rad,ca=cos(ang),sa=sin(ang);
    const sr=random(61),gr=random(62),cut=state.page?.4:1;
    // The seed adds up to 4999 grains (less than one step of the control), which redraws the lace. A page background
    // grows 40% of the grains, in cells about 1.6 times the size. The main pile's heights are kept on paint.
    const MM=round((v.grains*1000+floor(gr()*5000))*cut);
    let hm=paint.sandpile&&paint.sandpile.M===MM?paint.sandpile.hm:null;
    if(!hm){paint.sandpile=null;hm=heights(MM);paint.sandpile={M:MM,hm}}
    const main=pile(hm),meds=[{s:main,x:W/2,y:H/2,rad:R0}];
    if(v.sides){
      const fit=(W/2-36-R0)/2;
      for(const d of [-1,1]){
        const ratio=.14+.12*sr(),rs=max(40,min(R0*sqrt(ratio),fit)),off=R0+rs+10;
        meds.push({s:pile(heights(v.grains*1000*rs*rs/(R0*R0)*cut)),x:W/2+d*off,y:H/2+(sr()-.5)*H*.2,rad:rs});
      }
    }
    for(const m of meds){m.cell=m.rad/m.s.r;m.r2=m.rad*m.rad}
    const ground=tc[0],w=canvas.width,hh=canvas.height,img=C.createImageData(w,hh),dd=img.data;
    for(let j=0,o=0;j<hh;j++){
      const y=(j+.5)*H/hh,vy=(y/H-.5)*1.5;
      for(let i=0;i<w;i++,o+=4){
        const x=(i+.5)*W/w,vx=(x/W-.5)*1.1,vig=1-.4*(vx*vx+vy*vy);
        let c0=ground[0],c1=ground[1],c2=ground[2];
        for(const m of meds){
          const dx=x-m.x,dy=y-m.y,Q=m.s.Q;if(dx*dx+dy*dy>=m.r2)continue;
          const ax=abs(dx*ca+dy*sa)/m.cell,ay=abs(-dx*sa+dy*ca)/m.cell;
          const rr=sqrt(ax*ax+ay*ay)/m.s.r;
          if(ax>=Q-1||ay>=Q-1||rr>=1)continue;
          const i0=floor(ax),j0=floor(ay),fx=smooth(sat((ax-i0-.5)*k+.5)),fy=smooth(sat((ay-j0-.5)*k+.5));
          const fade=smooth(sat((1-rr)/.14)),a=m.s.a,q=j0*Q+i0;
          c0=mix(ground[0],mix(mix(a[0][q],a[0][q+1],fx),mix(a[0][q+Q],a[0][q+Q+1],fx),fy),fade);
          c1=mix(ground[1],mix(mix(a[1][q],a[1][q+1],fx),mix(a[1][q+Q],a[1][q+Q+1],fx),fy),fade);
          c2=mix(ground[2],mix(mix(a[2][q],a[2][q+1],fx),mix(a[2][q+Q],a[2][q+Q+1],fx),fy),fade);
          break;
        }
        dd[o]=c0*vig;dd[o+1]=c1*vig;dd[o+2]=c2*vig;dd[o+3]=255;
      }
    }
    C.putImageData(img,0,0);
  }
