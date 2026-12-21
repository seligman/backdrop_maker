// A small, scale-aware softening pass suppresses distracting edges.
// Clamp after all customization so even bright stars and reflections stay quiet.
function subdue(canvas,darkText,img){
  const w=canvas.width,h=canvas.height,C=canvas.getContext('2d');
  img=img||C.getImageData(0,0,w,h);const src=img.data,r=Math.max(1,Math.round(h/300));
  const weight=1/(r*2+1),tmp=new Uint8ClampedArray(src.length);
  const {min,max}=Math,row=w*4;
  // Separable box filter with nearest-edge extension.
  for(let y=0;y<h;y++){
    const k=y*row;
    let R=0,G=0,B=0;
    for(let u=-r;u<=r;u++){
      const i=k+max(0,u)*4;R+=src[i];G+=src[i+1];B+=src[i+2];
    }
    // Interior columns need no edge clamping; the first and last r+1 do.
    const lo=min(w,r),hi=max(lo,w-1-r);
    let x=0,i=k;
    for(;x<lo;x++,i+=4){
      tmp[i]=weight*R;tmp[i+1]=weight*G;tmp[i+2]=weight*B;
      const left=k,right=k+min(w-1,x+1+r)*4;
      R+=src[right]-src[left];G+=src[right+1]-src[left+1];B+=src[right+2]-src[left+2];
    }
    for(;x<hi;x++,i+=4){
      tmp[i]=weight*R;tmp[i+1]=weight*G;tmp[i+2]=weight*B;
      const left=i-r*4,right=i+(1+r)*4;
      R+=src[right]-src[left];G+=src[right+1]-src[left+1];B+=src[right+2]-src[left+2];
    }
    for(;x<w;x++,i+=4){
      tmp[i]=weight*R;tmp[i+1]=weight*G;tmp[i+2]=weight*B;
      const left=k+max(0,x-r)*4,right=k+min(w-1,x+1+r)*4;
      R+=src[right]-src[left];G+=src[right+1]-src[left+1];B+=src[right+2]-src[left+2];
    }
  }
  const sum=new Uint32Array(row);
  for(let j=-r;j<=r;j++)for(let i=0,k=max(0,j)*row;i<row;i++,k++)sum[i]+=tmp[k];
  for(let y=0;y<h;y++){
    const above=max(0,y-r)*row,below=min(h-1,y+1+r)*row;
    for(let i=0,k=y*row;i<row;i+=4,k+=4){
      const a=src[k]*.35+sum[i]*weight*.65,b=src[k+1]*.35+sum[i+1]*weight*.65,c=src[k+2]*.35+sum[i+2]*weight*.65;
      const lum=.213*a+.715*b+.072*c;
      if(darkText){
        const d=245-lum*.397;
        src[k]=max(183,min(251,d+.185*a));
        src[k+1]=max(183,min(251,d+.185*b));
        src[k+2]=max(183,min(252,d+2+.185*c));
      }else{
        src[k]=14+.231*a+.029*lum;
        src[k+1]=16+.231*b+.029*lum;
        src[k+2]=20+.231*c+.029*lum;
      }
      sum[i]+=tmp[below+i]-tmp[above+i];
      sum[i+1]+=tmp[below+i+1]-tmp[above+i+1];
      sum[i+2]+=tmp[below+i+2]-tmp[above+i+2];
    }
  }
  C.putImageData(img,0,0);
}

