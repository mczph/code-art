// 只接受用户提供的配乐。适配本工程的 120 秒 PS 版，保留原视频和原音频。
const {execFileSync}=require('node:child_process')
const fs=require('node:fs')
const audio=process.argv[2]
if(!audio||!fs.existsSync(audio))throw Error('请传入可读的配乐文件路径')
const input='../视频/Photoshop 界面模拟 · 2分钟 60fps.mp4'
const output='../视频/梅娅 · Photoshop 界面模拟 · 2分钟 60fps · BGM版.mp4'
const start=Number(process.argv[3]??0)
if(!Number.isFinite(start)||start<0)throw Error('音乐起点必须是非负秒数')
const artist=process.argv[4],track=process.argv[5]
const credits=artist&&track?['-metadata','comment=程序化重绘教学演示 · 配乐：'+artist+'《'+track+'》','-metadata:s:a:0','handler_name='+artist+' - '+track]:[]
const af='atrim=start='+start+':duration=120,asetpts=PTS-STARTPTS,volume=-3dB,afade=t=in:st=0:d=0.15,afade=t=out:st=116.5:d=3.5'
execFileSync(process.env.FFMPEG||'ffmpeg',['-n','-v','error','-i',input,'-i',audio,
 '-map','0:v:0','-map','1:a:0','-map_metadata','0','-c:v','copy','-af',af,
 '-c:a','aac','-b:a','320k','-ar','44100','-metadata','title=梅娅 · Photoshop 界面模拟 · 2分钟 60fps · BGM版',
 ...credits,'-movflags','+faststart',output],{windowsHide:true,stdio:'inherit'})
console.log(output)
