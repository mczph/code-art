require('fs').mkdirSync('../work',{recursive:true})
const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),cp=require('child_process'),ff=process.env.FFMPEG||'ffmpeg'
const paths=['Photoshop 界面模拟','纯画布','Photoshop 界面模拟 · 2分钟 60fps','纯画布 · 2分钟 60fps','附加/一分钟快放']
const times=[0,41.9,400,717.5,740,790,945,1058,1177.26]
async function qa(){
 const art=await loadImage('../梅娅.png'),v=createCanvas(1204,times.length*224),c=v.getContext('2d')
 let x=0
 for(let [i,p] of paths.entries()){
  let ui=i==0||i==2,w=ui?372:148,h=220
  const f='../视频/'+p+'.mp4',meta=cp.spawnSync(ff,['-hide_banner','-i',f],{encoding:'utf8',windowsHide:true}).stderr
  console.log(p,meta.match(/Duration: (.*?),/)[1],meta.match(/(\d+) fps,/)[1],(meta.match(/Chapter #/g)||[]).length)
  let last
  for(let [j,t] of times.entries()){
   const T=i<2?t:i==4?Math.min(59.98,t*60/1177.3):t>1172?119.98:t*118/1172.43
   const b=cp.execFileSync(ff,['-v','error','-ss',String(T),'-i',f,'-frames:v','1','-vf','scale='+w+':'+h+':flags=lanczos','-f','image2pipe','-vcodec','png','pipe:1'],{windowsHide:true})
   if(!b.length)throw Error(p+' '+T)
   last=await loadImage(b);c.drawImage(last,x,224*j)
  }
  const a=createCanvas(144,216),k=a.getContext('2d');k.drawImage(art,0,0,144,216);const A=k.getImageData(0,0,144,216).data
  if(ui)k.drawImage(last,425*w/1920,134*h/1136,648*w/1920,972*h/1136,0,0,144,216)
  else k.drawImage(last,0,0,144,216)
  const B=k.getImageData(0,0,144,216).data
  let err=0;for(let j=0;j<A.length;j++)err+=Math.abs(A[j]-B[j]);console.log('末帧缩略图与 PNG 的 RGB 平均绝对差', (err*4/3/A.length).toFixed(2))
  x+=w+4
 }
 fs.writeFileSync('../work/videoqa6.jpg',v.toBuffer('image/jpeg',92))
}
qa()
