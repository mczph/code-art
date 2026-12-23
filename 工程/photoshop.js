// 按 3200×1892 工作区坐标排版。按钮使用 icons.png 中的独立符号，文字和面板由当前操作驱动。
const {Image}=require('@napi-rs/canvas')
module.exports=(C,D,W,H)=>{
const icons=new Image();icons.src=require('fs').readFileSync('icons.png')
const v=C.canvas(W,H),base=C.canvas(W,H),S=W/3200
let c=C.ctx(base)
const bg='535353',border='383838',ink='e4e4e4',dim='ababab'
function rect(x,y,w,h,a=bg){c.fillStyle='#'+a;c.fillRect(x,y,w,h)}
function box(x,y,w,h,a='434343',edge='696969',r=5){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle='#'+a;c.fill();c.lineWidth=2;c.strokeStyle='#'+edge;c.stroke()}
function text(s,x,y,n=27,a=ink){c.fillStyle='#'+a;c.font=n+'px "Microsoft YaHei UI","Microsoft YaHei","Segoe UI"';c.fillText(s,x,y);return c.measureText(s).width}
function icon(i,x,y,n=64){c.drawImage(icons,i%8*64,(i>>3)*64,64,64,x-n/2,y-n/2,n,n)}
function line(p,a='d9d9d9',w=2){c.strokeStyle='#'+a;c.lineWidth=w;c.stroke(new C.P(p))}
function circle(x,y,r,a,w=2){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=w;c.strokeStyle='#'+a;c.stroke()}
function arrow(x,y,a='dadada'){line('M'+(x-6)+' '+(y-3)+' l6 6 6 -6',a,2.6)}
function percent(x){return Math.round(x*100)+'%'}
function option(s,x,y,w){box(x,y-32,w,42);text(s,x+16,y,26);arrow(x+w-15,y-9)}
function check(s,x,on){box(x,94,23,23,on?'d5d5d5':'454545','909090',4);if(on)line('M'+(x+4)+' 104 l6 7 10 -12','373737',4);text(s,x+40,115,26)}
function value(s,x,y){box(x,y-32,119,42);rect(x+86,y-31,2,40,'616161');text(s,x+10,y,25);arrow(x+103,y-9)}
function layout(){
 c.scale(S,S);rect(0,0,3200,1895);rect(0,63,3200,2,border);rect(0,143,3200,3,border)
 icon(24,24,29);let x=73
 for(let s of ['文件(F)','编辑(E)','图像(I)','图层(L)','文字(Y)','选择(S)','滤镜(T)','3D(D)','视图(V)','增效工具','窗口(W)','帮助(H)'])x+=text(s,x,39,28)+27
 line('M2924 24 h20 M3136 14 l20 20 M3156 14 l-20 20 M3030 19 h15 v14 h-15 z M3034 15 h15 v14')
 icon(25,58,105);icon(26,3069,105);icon(27,3135,105);arrow(3184,106);rect(114,77,2,56,border);rect(225,77,2,56,border)
 rect(0,146,3200,27,'424242');rect(88,146,2382,65,'424242');rect(88,211,2343,1644,'272727');rect(88,1855,2381,40,'494949')
 for(let x of [84,2468,2559])rect(x,145,4,1750,border)
 rect(2431,211,36,1644,'434343');line('M2444 237 l7 -7 7 7 M2444 1828 l7 7 7 -7 M637 1868 l-7 7 7 7 M2405 1868 l7 7 -7 7',dim)
 text('»',10,166,24);text('«',2526,166,24);text('»',3173,166,24)
 for(let x of [17,2494])for(let i=0;i<9;i++)rect(x+i*5,181,3,9,'434343')
 for(let i=0;i<22;i++){let y=239+i*58.52;icon(i,38,y);if(![19,20].includes(i))line('M61 '+(y+19)+' h5 v-5 z','bcbcbc',1.7)}
 icon(22,38,1652);icon(23,38,1710);line('M8 1511 h13 v13 h-13 z M47 1515 h14 v14 M52 1510 l-5 5 5 5 M56 1524 l5 5 5 -5')
 rect(14,1519,14,14,ink);rect(26,1566,44,44,'272727');rect(28,1568,40,40,'ffffff');rect(30,1570,36,36,'ffffff')
 text('2730 像素 x 4096 像素 (72 ppi)',211,1881,25);line('M590 1865 l6 9 -6 9')
}
layout()
const layersPanel=require('./layers-panel')(C)
const positions=D.events.map(e=>e.view),settings=[]
let prevColor='526385',prevTool=8,lastPen
for(let e of D.events){
 let tool=({'擦除':11,'选区':2,'吸管':6,'观察':20,'画笔':8,'点彩':8,'柔光':8,'散布':8})[e.k]??prevTool
 let h=typeof e.col=='string'?e.col:e.col?.[4]
 if(tool===8&&e.d)lastPen=e
 settings.push({tool,old:prevColor,col:!h||tool===11?prevColor:h,pen:tool==8?lastPen||D.events[1]:e})
 if(tool!==11&&h)prevColor=h
 if([8,2,11].includes(tool))prevTool=tool
}
function toolbar(tool,e,h,diam){
 let y=239+tool*58.52
 box(4,y-27,70,55,'393939','676767');icon(tool,38,y);icon(tool,152,105);arrow(199,108)
 rect(4,1544,44,44,'272727');rect(6,1546,40,40,'ffffff');rect(8,1548,36,36,h.slice(0,6))
 if(tool==20){
 text('⊕   ⊖',246,115,35);check('调整窗口大小以满屏显示',392,false);check('缩放所有窗口',758,false);check('细微缩放',996,true)
 ;['100%','适合屏幕','填充屏幕'].forEach((s,i)=>{box(1180+i*172,83,155,44,'525252','858585',21);text(s,1203+i*172,115,25)})
 }else if(tool==6){text('取样大小:',246,115);option('取样点',385,115,223);text('样本:',641,115);option('所有图层',729,115,269);check('显示取样环',1038,true)}
 else if(tool==2){
 for(let i=0;i<4;i++){let x=260+i*54;if(!i)box(x-18,84,43,43,'363636','686868');rect(x-9,96,18,18,ink);if(i)box(x,104,18,18,i==1?ink:bg,ink,1)}
 text('羽化:',495,115);box(579,83,114,42);text('0 像素',591,115);check('消除锯齿',733,true);box(944,83,218,43,bg,'848484',23);text('选择并遮住…',973,115,25)
 }else{
 let soft=e.blur||e.k=='柔光'
 if(soft){c.fillStyle=C.gradient(c,[275,94,20,null,'ffffff','eeeeee90','ffffff00']);c.fillRect(255,74,40,40)}else circle(275,93,8,'efefef',9)
 text(String(diam),275-String(diam).length*6,134,21);arrow(326,108);rect(351,77,2,56,border)
 icon(8,393,104,49);text('模式:',445,115);option(tool==11?'画笔':'正常',529,115,225);text('不透明度:',784,115);value(percent(e.a),920,115)
 circle(1083,105,15,'bfbfbf');line('M1070 116 l24 -24',ink,4)
 text('流量:',1134,115);value('100%',1216,115);text('平滑:',1402,115);value('0%',1486,115)
 if(tool==11)check('抹到历史记录',1678,false)
 else{circle(1650,104,11,'bfbfbf',4);circle(1650,104,3,'bfbfbf',2);arrow(1684,107);line('M1727 116 L1761 93 M1727 116 h34','bfbfbf',3);box(1776,83,104,42);text('0°',1791,114)}
 }
}
function pointer(e,t,time,tool,h,old,diam,X,Y,s){
 let [px,py]=C.cursor(e,time),x=X+s*px,y=Y+s*py
 if(e.i==D.events.length-1)return
 if(tool==2&&e.k=='选区'&&t>0&&t<.98){
 c.save();c.beginPath();c.rect(X,Y,1365*s,2048*s);c.clip();c.beginPath()
 for(let p of C.part(e,C.clamp(t/.72)))c.lineTo(X+p[0]*s,Y+p[1]*s)
 c.strokeStyle='#222';c.lineWidth=2.6;c.stroke();c.setLineDash([8,8]);c.lineDashOffset=-time*21;c.strokeStyle='white';c.lineWidth=1.75;c.stroke();c.restore()
 }
 if(tool==6&&time>e.start+e.lift){
 circle(x,y,65,'404040',20);circle(x,y,65,old,15);c.beginPath();c.arc(x,y,65,Math.PI,Math.PI*2);c.strokeStyle='#'+h;c.lineWidth=15;c.stroke()
 }
 if(tool==20||tool==2||tool==6){
 if(tool==20){circle(x,y,11,'171717',5);line('M'+(x+8)+' '+(y+8)+' l12 12','171717',7);circle(x,y,11,'fdfdfd',2.5);line('M'+(x+8)+' '+(y+8)+' l12 12','ffffff',3);line('M'+(x-6)+' '+y+' h12 M'+x+' '+(y-6)+' v12','aaaaaa',2)}
 else{let ox=x+(tool===6?14:16),oy=y+(tool===6?-14:15);c.save();c.shadowBlur=2;c.shadowColor='#000000';icon(tool,ox,oy,59);icon(tool,ox,oy,59);c.restore()
 let cross='M'+(x-7)+' '+y+' h14 M'+x+' '+(y-7)+' v14';line(cross,'191919',4);line(cross,'eeeeee',2)}
 }else{
 let r=Math.max(4,diam*s/4)
 circle(x,y,r,'222222',3.3);circle(x,y,r,'f9f9f9',1.65)
 if(r>10){rect(x-3,y-1,6,2,'858585');rect(x-1,y-3,2,6,'858585')}
 }
}
return (f,time)=>{
 let {e,t,layers,flat}=f,{tool,old,col,pen}=settings[e.i],diam=Math.max(1,Math.round((pen.w||pen.dot?.[2]*2||3)*2))
 let progress=C.ease(C.clamp((time-e.start)/.89)),prior=positions[Math.max(0,e.i-1)]
 let [cx,cy,z]=e.view.map((p,i)=>p*progress+prior[i]*(1-progress))
 let s=1620/2048*z,w=s*1365,h=s*2048,X=1248-s*cx,Y=1033-s*cy
 let zoom=(s*50).toFixed(1)+'%',title='梅娅.psd @ '+zoom+' ('+layers[e.l].name+', RGB/8#)'+(e.i?' *':'')
 c=C.ctx(v);c.setTransform(1,0,0,1,0,0);c.drawImage(base,0,0);c.scale(S,S)
 toolbar(tool,pen,tool===6&&time<e.start+e.lift?old:col,diam);c.save();c.resetTransform();c.drawImage(layersPanel(f),1482,88);c.restore()
 c.font='27px "Microsoft YaHei UI","Microsoft YaHei","Segoe UI"';let end=170+c.measureText(title).width
 rect(90,147,end-90,62);text(title,111,188,27);line('M'+(end-37)+' 171 l13 13 m-13 0 l13 -13',dim,2.3)
 text((s*50).toFixed(2)+'%',101,1881,24)
 let bw=770/Math.sqrt(z),bh=576/Math.sqrt(z)
 box(1143+(cx/1365-.5)*(1690-bw)+(770-bw)/2,1860,bw,24,'686868','686868',2)
 box(2437,740+(cy/2048-.5)*(1490-bh)+(576-bh)/2,24,bh,'686868','686868',2)
 c.save();c.beginPath();c.rect(88,211,2343,1643);c.clip()
 rect(X-5,Y-5,w+10,h+10,'212121');c.drawImage(flat,X,Y,w,h)
 pointer(e,t,time,tool,col,old,diam,X,Y,s);c.restore()
 return v
}
}
