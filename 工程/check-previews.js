require('fs').mkdirSync('../work',{recursive:true})
// 核对所有图层的末笔预览与同色空白棋盘格是否可分辨。
const C=require('./core'),D=C.init(require('./events.json')),preview=require('./layer-preview')(C),fs=require('fs')
const state=C.state(D,684/1365),f=state.frame(D.total)
const blank=Buffer.from(preview.current(C.canvas(2,2)).data())
let report=[],sheet=C.canvas(8*155,Math.ceil(f.layers.length/8)*39),ctx=C.ctx(sheet)
ctx.fillStyle='#535353';ctx.fillRect(0,0,sheet.width,sheet.height)
f.layers.forEach((l,i)=>{
 let img=preview.committed(l.c),d=img.data(),count=0
 for(let p=0;p<d.length;p+=4)if(Math.max(...[0,1,2].map(j=>Math.abs(d[p+j]-blank[p+j])))>=10)count++
 report.push({name:l.name,count})
 let x=i%8*155,y=Math.floor(i/8)*39
 ctx.drawImage(img,x+4,y+4);ctx.fillStyle='#eeeeee';ctx.font='15px "Microsoft YaHei UI"';ctx.fillText(l.name,x+53,y+24)
})
fs.writeFileSync('../work/thumbnail-proof.png',sheet.toBuffer('image/png'))
console.log(report.length,'层，差异像素最少的图层',report.sort((a,b)=>a.count-b.count).slice(0,6))
if(report.some(l=>!l.count))process.exitCode=1
