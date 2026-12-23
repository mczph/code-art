require('fs').mkdirSync('../work',{recursive:true})
// 用第六版渲染器生成封面，保留实际图层与工具状态。
const fs=require('fs'),C=require('./core'),{loadImage}=require('@napi-rs/canvas')
const D=C.init(require('./events.json')),dir='../封面/',work='../work/'
fs.mkdirSync(dir,{recursive:true})
const W=1920,H=1440,A=C.canvas(W,H),c=C.ctx(A)
function write(name){
 name+='-4x3'
 fs.writeFileSync(dir+name+'.png',A.toBuffer('image/png'))
 fs.writeFileSync(dir+name+'.jpg',A.toBuffer('image/jpeg',95))
 const sm=C.canvas(960,720),cs=C.ctx(sm);cs.imageSmoothingQuality='high';cs.drawImage(A,0,0,960,720);fs.writeFileSync(work+name+'.jpg',sm.toBuffer('image/jpeg',94))
}
async function main(){
 const art=await loadImage('../梅娅.png')
 const f=C.state(D,684/1365).frame(1170.65),render=require('./photoshop')(C,D,1920,1136)
 const panel=require('./layers-panel')(C,H-88)
 c.imageSmoothingQuality='high'
 // 4:3 画幅向下延伸文档视口，停靠栏与工具图标使用原始像素大小。
 function layout(scale,X,Y){
  f.flat=art;f.e.view=[(749-X)/scale,(772-Y)/scale,scale/(.6*1620/2048)]
  D.events[f.e.i-1].view.splice(0,3,...f.e.view)
  const ui=render(f,1170.65)
  c.fillStyle='#535353';c.fillRect(0,0,W,H);c.drawImage(ui,0,0)
  c.drawImage(ui,0,1060,53,8,0,1060,53,380)
  c.drawImage(ui,1458,990,24,8,1458,990,24,312)
  c.drawImage(ui,1458,990,24,123,1458,1294,24,123)
  c.drawImage(ui,53,1113,1429,23,53,H-23,1429,23)
  c.drawImage(panel(f),1482,88)
  c.save();c.beginPath();c.rect(53,127,1405,1290);c.clip()
  c.drawImage(art,X,Y,1365*scale,2048*scale);c.restore()
 }
 layout(1.46,34,-34);write('梅娅-纯界面')
}
main().catch(e=>{console.error(e);process.exitCode=1})
