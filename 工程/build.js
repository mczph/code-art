// 第六版只构建静态文件和离线交互回放。
const cp=require('child_process')
process.chdir(__dirname)
for(const file of ['export.js','pack.js']){
 const r=cp.spawnSync(process.execPath,[file],{stdio:'inherit',windowsHide:true})
 if(r.error)throw r.error
 if(r.status)process.exit(r.status)
}
