require('fs').mkdirSync('../work',{recursive:true})
const fs=require('fs'),C=require('./core'),d=C.init(require('./art'))
const [x,y,w,h,s]=process.argv.slice(2).map(Number),a=C.canvas(w*s,h*s),c=C.ctx(a)
for(let [i,l] of d.layers.entries()){
 let v=C.canvas(w*s,h*s),b=C.ctx(v);b.setTransform(s,0,0,s,-x*s,-y*s)
 for(let e of d.events)if(e.l==i){if(e.d)C.draw(b,e);if(e.show!=null)l.show=e.show;if(e.alpha!=null)l.alpha=e.alpha}
 if(l.show===false)continue
 c.globalAlpha=l.alpha??1;c.globalCompositeOperation=l.mode||'source-over';c.drawImage(v,0,0)
}
fs.writeFileSync('../work/detail.png',a.toBuffer('image/png'))
