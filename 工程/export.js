const fs=require('fs'),C=require('./core'),D=require('./art'),psd=require('ag-psd');
const out='../',save=(f,d)=>fs.writeFileSync(out+f,d)
let data=C.init(D)
save('工程/events.json',JSON.stringify(data,(k,v)=>k=='pts'?undefined:v))
let st=C.state(data,.56);fs.mkdirSync('../步骤',{recursive:true})
for(let [i,ch] of D.chapters.entries()){
 let k=D.chapters[i+1]?.first||D.events.length,t=D.events[k-1].end;let a=st.frame(t)
 save('步骤/'+String(i+1).padStart(2,'0')+' '+ch.name+'.png',a.flat.toBuffer('image/png'))
}
const width=C.W*2,height=C.H*2,flat=C.canvas(width,height),c=C.ctx(flat),children=[]
c.fillStyle='white';c.fillRect(0,0,width,height)
psd.initializeCanvas(C.canvas)
function build(){
for(let [i,l] of st.layers.entries()){
 let view=C.ctx(l.c).getImageData(0,0,l.c.width,l.c.height),x0=width,x1=0,y0=height,y1=0
 for(let y=0;y<view.height;y++)for(let x=0;x<view.width;x++)if(view.data[(y*view.width+x)*4+3]){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
 let left=Math.max(0,Math.floor(x0*width/view.width)-16),top=Math.max(0,Math.floor(y0*height/view.height)-16),w=Math.min(width,Math.ceil(x1*width/view.width)+20)-left,h=Math.min(height,Math.ceil(y1*height/view.height)+20)-top
 let v=C.canvas(w,h),b=C.ctx(v);b.setTransform(2,0,0,2,-left,-top)
 for(let e of D.events)if(e.l===i)C.draw(b,e)
 if(l.show){c.globalAlpha=l.alpha;c.globalCompositeOperation=l.mode||'source-over';c.drawImage(v,left,top)}
 if(children.at(-1)?.name!==l.group)children.push({name:l.group,children:[],blendMode:'pass through',opened:false})
 children.at(-1).children.push({name:l.name,canvas:v,left,top,opacity:l.alpha,hidden:!l.show,blendMode:l.mode||'normal'})
}
save('梅娅.png',flat.toBuffer('image/png'));console.log('PNG')
save('梅娅.psd',psd.writePsdBuffer({width,height,children,canvas:flat},{generateThumbnail:false,trimImageData:false}));console.log('PSD')
}
build()
