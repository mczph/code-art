// 只取正在显示的那一层的预乘 RGBA。导出缩略图时使极细线保持可辨，永不改写绘制层。
module.exports=function layerPreview(C){
 const W=44,H=29,cache=new WeakMap(),tile=C.canvas(W,H),ctx=C.ctx(tile)
 const checker=ctx.createImageData(W,H)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let j=(y*W+x)*4,b=((x>>2)+(y>>2))%2?159:197
  checker.data.set([b,b,b,255],j)
 }
 const data=ctx.createImageData(W,H)
 function sample(img){
  const p=img.data(),w=img.width,h=img.height
  let x0=w,y0=h,x1=-1,y1=-1,peak=0
  for(let y=0;y<h;y++){
   let l=0,r=w-1,start=y*w*4+3
   while(l<w&&!p[start+l*4])l++
   if(l===w)continue
   while(!p[start+r*4])r--
   x0=Math.min(x0,l);x1=Math.max(x1,r);y0=Math.min(y0,y);y1=y
   if(peak<255)for(let i=start+4*l;i<=start+4*r;i+=4)if(p[i]>peak)peak=p[i]
  }
  const d=data.data;d.set(checker.data)
  if(x1>=x0){
   let bw=x1-x0+1,bh=y1-y0+1,ratio=Math.max(bw/(W-2),bh/(H-2),.25)
   const left=x0+bw/2-W*ratio/2,top=y0+bh/2-H*ratio/2
   // 同时保留平均色和最细的线段，低不透明度层只在预览中提升对比度。
   let sub=Math.max(2,Math.min(18,Math.ceil(ratio))),step=ratio/sub
   let gain=Math.min(5,255/peak)
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let R=0,G=0,B=0,A=0,max=0
    for(let v=0;v<sub;v++){
     let sy=Math.floor(top+ratio*y+(v+.5)*step)
     if(sy<y0||sy>y1)continue
     let base=sy*w
     for(let u=0;u<sub;u++){
      let sx=Math.floor(left+ratio*x+(u+.5)*step)
      if(sx<x0||sx>x1)continue
      let k=(base+sx)*4,a=p[k+3]
      if(!a)continue
      R+=p[k];G+=p[k+1];B+=p[k+2];A+=a;max=Math.max(max,a)
     }
    }
    if(!A)continue
    const pos=(y*W+x)*4,mean=A/(sub*sub),alpha=Math.min(1,(mean+(max-mean)*.72)*gain/255)
    const b=d[pos]*(1-alpha),s=255*alpha/A
    d[pos]=b+s*R;d[pos+1]=b+s*G;d[pos+2]=b+s*B
   }
  }
  ctx.putImageData(data,0,0)
  return tile
 }
 return {
  current:sample,
  committed(img){
   if(!cache.has(img)){
    const snap=C.canvas(W,H);C.ctx(snap).drawImage(sample(img),0,0);cache.set(img,snap)
   }
   return cache.get(img)
  },
  invalidate(img){if(img)cache.delete(img)}
 }
}
