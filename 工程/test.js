require('fs').mkdirSync('../work',{recursive:true})
// 分辨率较低的结构检查图，默认只写入本项目的 work。
const fs=require('fs'),C=require('./core'),D=C.init(require('./art'))
let st=C.state(D,Number(process.argv[2])||.5)
fs.mkdirSync('../work',{recursive:true})
fs.writeFileSync('../work/check.png',st.frame(D.total+1).flat.toBuffer('image/png'))
