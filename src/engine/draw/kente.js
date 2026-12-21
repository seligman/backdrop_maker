  function kente(){
    const lum=c=>{const a=rgb(c);return a[0]*.3+a[1]*.59+a[2]*.11},pl=lum(p[0])>lum(p[4])?p.slice().reverse():p;
    const NS=Math.max(1,Math.round(W/v.width)),SW=W/NS,r=random(8),soft=v.contrast/100;
    const tone=c=>blend(blend(pl[0],pl[1],.15),c,soft),cols=[pl[1],pl[2],pl[3],pl[4],blend(pl[0],pl[1],.5)].map(tone),gold=tone(pl[3]),base=blend(pl[0],pl[1],.35),dark=pl[0];
    const orders=[[0,1,2,3,0,2,1,3,2,0,1,3,0,3],[1,3,1,0,1,3,1,2],[2,3,2,0,2,3,2,1],[3,3,0,3,3,3,1,3,3,2,3,3]];
    const order=orders[v.motifs],cellN=r()<.5?4:3,triN=r()<.5?4:3;
    function makeType(){
      const bands=[];let y=-mix(0,120,r());
      while(y<H+40){
        const kind=order[floor(r()*order.length)],h=kind===3?mix(80,170,r()):mix(110,260,r());
        const c1=cols[1+floor(r()*4)],c2=cols[floor(r()*5)];
        bands.push({kind,y,h,c1,c2:c2===c1?base:blend(c1,c2,.72),c3:cols[1+floor(r()*4)],stripes:Array.from({length:floor(mix(3,6,r()))},()=>[mix(.5,2,r()),cols[floor(r()*5)]]),cell:SW/cellN,tri:SW/triN});
        y+=h;
      }
      return bands;
    }
    const types=Array.from({length:6},makeType);
    for(let s=0;s<NS;s++){
      const x0=s*SW,bands=types[(s*5+floor(s/3))%6],mirror=(s*7+floor(s/2))%3===0;
      C.save();C.beginPath();C.rect(x0,0,SW,H);C.clip();
      rect(base,x0,0,SW,H);
      for(const b of bands){
        const y=mirror?H-b.y-b.h:b.y,h=b.h;
        if(b.kind===0){
          const tot=b.stripes.reduce((a,e)=>a+e[0],0);let xx=x0;
          for(const [w,c] of b.stripes){const ww=w/tot*SW;rect(c===dark?b.c1:c,xx,y,ww,h);xx+=ww}
          if(v.thread)for(let yy=y;yy<y+h;yy+=3)segment(x0,yy,x0+SW,yy,dark,.6,.05);
        }else if(b.kind===1){
          const cs=b.cell,n=Math.ceil(SW/cs);rect(b.c1,x0,y,SW,h);
          for(let q=0;q*cs<h;q++)for(let c=0;c<n;c++)if((q+c)%2===0)rect(b.c2,x0+c*cs,y+q*cs,cs,min(cs,h-q*cs));
        }else if(b.kind===2){
          const tz=b.tri;rect(b.c1,x0,y,SW,h);
          for(let q=0;q*tz<h;q++){
            const yy=y+q*tz,col=q%2?b.c2:b.c3,hh=min(tz,h-q*tz);
            for(let xx=x0-(q%2?tz/2:0);xx<x0+SW;xx+=tz)poly([[xx,yy+hh],[xx+tz/2,yy],[xx+tz,yy+hh]],col);
          }
        }else{
          rect(gold,x0,y,SW,h);
          for(let k=1;k<=3;k++)segment(x0,y+h*k/4,x0+SW,y+h*k/4,dark,2,.55);
          for(let xx=x0+SW/15;xx<x0+SW;xx+=SW/7.5)circle(xx,y+h/2,2.2,dark);
        }
        segment(x0,y,x0+SW,y,dark,1.4,.5);
      }
      C.restore();
      rect(alpha(dark,.7),x0-1,0,2.4,H);rect(alpha(pl[4],.12),x0+1.5,0,1,H);
    }
    if(v.thread){
      for(let y=0;y<H;y+=3)rect(alpha(dark,.075),0,y,W,1);
      for(let x=0;x<W;x+=4)rect(alpha(pl[4],.025),x,0,1,H);
    }
    rect(alpha(dark,.12));rect(radial(W/2,H/2,1250,alpha(dark,0),alpha(dark,.5)));
  }
