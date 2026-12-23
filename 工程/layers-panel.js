// 图层独占右侧停靠栏。坐标均为原视频像素，供完整渲染和局部更新共用。
const {Image}=require('@napi-rs/canvas')
const atlas=new Image();atlas.src=require('fs').readFileSync('icons.png')
module.exports=function createLayers(C,h=1048){
 const w=438,stride=35,listY=181,count=Math.floor((h-listY-27)/stride),track=h-258
 const fixed=C.canvas(w,h),out=C.canvas(w,h)
 let c=C.ctx(fixed),previous='',thumbY=0
 function fill(x,y,w,h,col='#535353'){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function type(s,x,y,color='#e7e7e7',size=16){c.font=size+'px "Microsoft YaHei UI","Microsoft YaHei"';c.fillStyle=color;c.fillText(s,x,y)}
 function icon(i,x,y,sz=38){c.drawImage(atlas,(i%8)*64,(i>>3)*64,64,64,x-sz/2,y-sz/2,sz,sz)}
 function stroke(d,color='#cfcfcf',width=1.5){c.strokeStyle=color;c.lineWidth=width;c.stroke(new C.P(d))}
 function down(x,y){stroke('M'+(x-4)+' '+(y-2)+' l4 4 4 -4')}
 function field(x,y,b){c.beginPath();c.roundRect(x+.5,y+.5,b-1,26,3);c.fillStyle='#434343';c.fill();c.strokeStyle='#6a6a6a';c.lineWidth=1;c.stroke();down(x+b-11,y+14)}
 function input(x,y){field(x,y,76);fill(x+54,y+1,1,25,'#656565')}
 fill(0,0,w,h);fill(0,0,w,55,'#424242');fill(0,15,w,1,'#343434')
 fill(1,16,56,39);fill(57,16,1,39,'#373737');fill(114,16,1,39,'#373737');fill(171,16,1,39,'#373737')
 stroke('M421 4 l3 4 -3 4 M426 4 l3 4 -3 4','#cdcdcd',1)
 type('图层',12,41);type('通道',69,41,'#b1b1b1');type('路径',126,41,'#b1b1b1')
 for(let i=-1;i<=1;i++)fill(417,35+4*i,13,1,'#cccccc')
 field(7,65,135);icon(51,24,78);type('类型',39,84)
 for(let i=0;i<5;i++)icon(32+i,176+36*i,78);icon(50,362,78)
 field(7,104,191);type('不透明度:',221,123);input(309,104)
 type('锁定:',10,162);for(let i=0;i<5;i++){c.globalAlpha=i==4?1:.6;icon(37+i,69+32*i,156)}c.globalAlpha=1
 type('填充:',258,162);input(309,143);type('100%',315,162)
 for(let y of [97,137,179,h-27])fill(0,y,w,1,'#414141')
 for(let i=0;i<7;i++)icon(42+i,176+i*39,h-13)
 const preview=require('./layer-preview')(C)
 let lastT=-1
 function thumb(img,y){c.drawImage(preview.committed(img),75,y+3)}
 function redraw(f){
  const {layers,e}=f,a=layers[e.l]
  c=C.ctx(out);c.drawImage(fixed,0,0)
  type(a.mode?'滤色':'正常',17,123);type(Math.round(a.alpha*100)+'%',315,123)
  const groups=new Map()
  for(let j=layers.length-1;j>=0;j--){
   const l=layers[j]
   if(!l.c&&j!==e.l)continue
   if(!groups.has(l.group))groups.set(l.group,[])
   groups.get(l.group).push({l,j})
  }
  // 优先展开当前组，余下空间按绘画顺序展示其他组。
  const opened=new Set([a.group])
  let n=groups.size+groups.get(a.group).length
  for(const [g,ls] of groups)if(g!==a.group&&n+ls.length<=count){opened.add(g);n+=ls.length}
  const rows=[]
  for(const [g,ls] of groups){
   rows.push({group:g,open:opened.has(g),visible:ls.some(r=>r.l.show)})
   if(opened.has(g))rows.push(...ls)
  }
  let sel=rows.findIndex(r=>r.j===e.l),top=Math.max(0,Math.min(rows.length-count,sel-11))
  if(rows.length>count){
   fill(419,180,19,h-207,'#434343')
   stroke('M424 196 l4 -4 4 4 M424 '+(h-44)+' l4 4 4 -4','#adadad')
   let height=Math.round(track*count/rows.length)
   fill(422,205+Math.round((track-height)*top/(rows.length-count)),13,height,'#696969')
  }
  const width=rows.length>count?419:438
  rows.slice(top,top+count).forEach(({l,j,group,open,visible},k)=>{
   let y=listY+stride*k,mid=y+17
   if(j===e.l)fill(0,y,width,34,'#767676')
   fill(41,y,1,35,'#414141');fill(0,y+34,width,1,'#414141')
   if(l?l.show:visible)icon(30,21,mid)
   if(!l){
    if(open)down(53,mid);else stroke('M51 '+(mid-5)+' l4 5 -4 5')
    icon(31,75,mid);type(group,101,y+23)
   }else{
    fill(74,y+2,46,31,j===e.l?'#fdfdfd':'#303030')
    if(j===e.l)thumbY=y;else thumb(l.c,y)
    type(l.name,132,y+23)
   }
  })
  fill(0,0,1,h,'#343434')
 }
 return f=>{
  let key=f.e.i
  if(previous!==key){
   if(previous!==''&&key!==previous+1)for(const l of f.layers)preview.invalidate(l.c)
   preview.invalidate(f.layers[f.e.l].c);redraw(f);previous=key;lastT=-1
  }
  let t=f.e.d?(f.e.k==='选区'?+(f.t>=.81):f.t):0
  if(lastT!==t){c.drawImage(preview.current(f.scratch),75,thumbY+3);lastT=t}
  return out
 }
}
