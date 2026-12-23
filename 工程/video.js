require('fs').mkdirSync('../work',{recursive:true})
// 梅娅第六版 · 程序化重绘教学演示。用事件表重画，播放全程不读取参考图。
const C=require('./core'),D=C.init(require('./events.json')),fs=require('fs'),cp=require('child_process'),{once}=require('events')
const fps=30,N=Math.ceil(D.total*fps),mode=process.argv[2],ps=mode=='ps',demo=mode=='demo',ui=ps||demo
const W=ui?1920:1080,H=ui?1136:1620
const filename=ui?'Photoshop 界面模拟':'纯画布',out='../视频/',log='../work/'
fs.mkdirSync(out,{recursive:true})
if(!['canvas','ps','demo'].includes(mode)) throw Error('请指定 canvas、ps 或 demo')
const state=C.state(D,1080/1365)
const renderer=ui?require('./photoshop')(C,D,W,H):null
const tags=';FFMETADATA1\n'+D.chapters.map((a,j)=>'[CHAPTER]\nTIMEBASE=1/1000\nSTART='+Math.round(D.events[a.first].start*1000)+'\nEND='+Math.round((D.events[D.chapters[j+1]?.first]?.start||N/fps)*1000)+'\ntitle='+String(j+1).padStart(2,'0')+'  '+a.name+'\n').join('')
fs.writeFileSync('chapters.ffmeta',tags)
function render(t){
 const f=state.frame(t)
 return ui?renderer(f,t):f.flat
}
async function encode(){
 const ffmpeg=process.env.FFMPEG||'ffmpeg'
 let name=demo?log+'trial.mp4':out+filename+'.mp4'
 const args=['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','30','-i','pipe:0']

 if(!demo)args.push('-f','ffmetadata','-i','chapters.ffmeta','-map_chapters','1')
 args.push('-map','0:v','-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709')
 args.push(...(process.env.CPU?['-c:v','libx264','-preset','veryfast','-crf','15']:['-c:v','h264_nvenc','-preset','p3','-rc','vbr','-cq','15','-b:v','0','-g','90']))
 args.push('-metadata','title=梅娅 · '+filename,'-metadata','comment=程序化重绘教学演示 · 第六版','-movflags','+faststart',name)
 const ff=cp.spawn(ffmpeg,args,{windowsHide:true,stdio:['pipe','inherit','inherit']}),done=once(ff,'exit')
 const times=demo?[0,1.4,26.5,41,88.9,170.2,716.7,833,1174].flatMap(a=>Array.from({length:57},(_,k)=>a+k/30)):null
 let start=Date.now(),n=demo?times.length:N
 const begin=0
 for(let i=begin;i<n;i++){
 let frame=render(times?times[i]:i/30)
 if(!ff.stdin.write(frame.data()))await once(ff.stdin,'drain')
 if(i%75==0){await new Promise(setImmediate);global.gc?.()}
 if((i-begin)%900==0||i==n-1)console.log(mode,i,((i-begin+1)*1000/(Date.now()-start)).toFixed(1)+' fps',(process.memoryUsage().rss/1e6).toFixed()+' MB',new Date().toISOString())
 }ff.stdin.end();if((await done)[0])throw Error('编码失败')
}
encode().catch(e=>{console.error(e);process.exitCode=1})
