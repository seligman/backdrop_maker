  function pebbles(){
    rect(vertical(0,H,p[0],blend(p[0],p[1],.5)));
    const pr=random(101),gap=v.gap,CS=40,gw=Math.ceil(W/CS)+6,gh=Math.ceil(H/CS)+6,minR=v.small;
    const grid=Array.from({length:gw*gh},()=>[]),cs=[];
    const fits=(x,y,r)=>{
      const rr=r+gap,x0=max(0,floor((x-rr)/CS)),x1=min(gw-1,floor((x+rr)/CS)),y0=max(0,floor((y-rr)/CS)),y1=min(gh-1,floor((y+rr)/CS));
      for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
        for(const c of grid[j*gw+i]){const dx=c[0]-x,dy=c[1]-y,m=c[2]+r+gap;if(dx*dx+dy*dy<m*m)return false}
      }return true;
    };
    const add=(x,y,r)=>{
      const c=[x,y,r];cs.push(c);
      const x0=max(0,floor((x-r)/CS)),x1=min(gw-1,floor((x+r)/CS)),y0=max(0,floor((y-r)/CS)),y1=min(gh-1,floor((y+r)/CS));
      for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)grid[j*gw+i].push(c);
    };
    let budget=1500000;
    for(let r=v.size;r>=minR&&cs.length<9000&&budget>0;r*=.988){
      let fails=0;const maxFail=r>40?400:r>14?900:1400;
      while(fails<maxFail&&budget-->0){
        const x=pr()*(W+2*r)-r,y=pr()*(H+2*r)-r;
        if(fits(x,y,r)){add(x,y,r);fails=0}else fails++;
      }
    }
    const pickc=()=>{const u=pr();return u<.36?p[1]:u<.7?p[2]:u<.94?p[3]:p[4]};
    const ring=(x,y,r,col,w)=>{C.beginPath();C.arc(x,y,max(.1,r),0,T);line(col,w,1)};
    const mode=v.fill;
    for(const [x,y,r] of cs){
      const c=pickc(),c2=pr()<.3?p[1+floor(pr()*3)]:blend(c,p[0],.45);
      // style: 0 rings, 1 shaded, 2 stripes, 3 dots, 4 plain
      const st=mode==0?floor(pr()*5):[0,4,1,0,2,3][mode];
      const sa=pr()*P;
      circle(x+r*.04+1,y+r*.06+2,r+1,alpha(p[0],.35));
      if(r<9||st==4){
        circle(x,y,r,c);if(r>=7)circle(x-r*.1,y-r*.1,r*.4,c2);else if(r>5)circle(x,y,r*.4,c2);
      }else if(st==0){
        const n=max(2,floor(r/9));
        for(let k=n;k>=1;k--)circle(x,y,r*k/n,k%2?c:c2);
      }else if(st==1){
        circle(x,y,r,radial(x-r*.35,y-r*.4,r*1.5,blend(c,p[4],.45),c,blend(c,p[0],.55)));
        C.beginPath();C.arc(x,y,r-.5,P*1.05,P*1.6);line(alpha(p[4],1),max(1,r*.03),.5);
      }else if(st==2){
        C.save();C.beginPath();C.arc(x,y,r,0,T);C.clip();circle(x,y,r,c);
        const dx=cos(sa),dy=sin(sa),w=max(3,r/7);
        for(let t=-r;t<r;t+=w*2){C.beginPath();C.moveTo(x-dy*t-dx*r*1.5,y+dx*t-dy*r*1.5);C.lineTo(x-dy*t+dx*r*1.5,y+dx*t+dy*r*1.5);line(c2,w,1)}
        C.restore();
      }else{
        C.save();C.beginPath();C.arc(x,y,r,0,T);C.clip();circle(x,y,r,c2);
        const g=max(5,r/6);
        for(let yy=-r;yy<=r;yy+=g)for(let xx=-r;xx<=r;xx+=g){
          const k=hypot(xx,yy)/r,dd=g*.5*(1-k*.8);if(k<=1.05)circle(x+xx+(floor((yy+r)/g)%2)*g*.5,y+yy,dd,c);
        }
        C.restore();
      }
      ring(x,y,r-.5,alpha(p[0],.4),1.2);
    }
    rect(radial(W/2,H/2,hypot(W,H)*.55,alpha(p[0],0),[.6,alpha(p[0],.08)],alpha(p[0],.5)));
  }
