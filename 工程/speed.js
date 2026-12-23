require('fs').mkdirSync('../work',{recursive:true})
// 从全程恒定帧率视频抽取原帧，覆盖首尾。尾段 4.86 秒观察压至 2 秒。
const fs=require('fs'),cp=require('child_process'),D=require('./events.json'),ff=process.env.FFMPEG||'ffmpeg'
const test=process.argv[2]=='test',ps=process.argv[2]=='ps',name=ps?'Photoshop 界面模拟':'纯画布',out=process.env.VIDEO_DIR||'../视频/',work='../work/'
const source=test?work+'trial.mp4':out+name+'.mp4',end=test?512:Math.ceil(D.total*30)-1,hold=test?368:Math.ceil(D.events.at(-1).start*30)
const count=test?300:7200,body=count-120
const select="select='eq(n,round(if(lt(selected_n,"+body+"),selected_n*"+hold+"/"+body+","+hold+"+(selected_n-"+body+")*"+(end-hold)+"/119)))',settb=1/60,setpts=N"
const dst=test?work+'short-test.mp4':out+name+' · 2分钟 60fps.mp4'
const enc=process.env.CPU?['-c:v','libx264','-preset','veryfast','-crf','14']:['-c:v','h264_nvenc','-preset','p4','-rc','vbr','-cq','14','-b:v','0','-g','120']
let args=['-hide_banner','-nostats','-loglevel','error','-y','-i',source,'-map_chapters','-1','-map','0:v','-an','-vf',select,'-r','60','-fps_mode','cfr','-frames:v',String(count),...enc,'-metadata','title=梅娅 · '+name+' · 2分钟 60fps','-movflags','+faststart',dst]
cp.execFileSync(ff,args,{windowsHide:true,stdio:'inherit'})
console.log(dst,fs.statSync(dst).size)
if(!ps&&!test){
 fs.mkdirSync(out+'附加',{recursive:true})
 const extra=out+'附加/一分钟快放.mp4'
 const fast="select='eq(n,round(selected_n*"+end+"/3599))',settb=1/60,setpts=N"
 args[args.indexOf(select)]=fast;args[args.indexOf('-frames:v')+1]='3600';args[args.indexOf('-metadata')+1]='title=梅娅 · 一分钟快放'
 args[args.length-1]=extra
 cp.execFileSync(ff,args,{windowsHide:true,stdio:'inherit'})
 console.log(extra,fs.statSync(extra).size)
}
