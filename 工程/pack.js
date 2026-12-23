const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8')
fs.writeFileSync('../逐笔研习室.html',read('study.html').replace('/*CORE*/',()=>read('core.js')).replace('/*DATA*/',()=>read('events.json')))
