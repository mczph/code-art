require('fs').mkdirSync('../work',{recursive:true})
const fs=require('fs'),C=require('./core'),D=C.init(require('./art')),st=C.state(D,+process.argv[2]||1),o=st.frame(D.total)
console.log(D.total,D.events.length)
fs.writeFileSync('../work/check2.png',o.flat.toBuffer('image/png'))
for(let [i,l] of st.layers.entries()){
 if(!l.c){console.log('empty',l.name);continue}
 let ops=D.events.filter(e=>e.l===i&&e.d)
 if(!ops[0].clip||ops[0].press||ops[0].k!='画笔')continue
 let buf=C.canvas(1365,2048),c=C.ctx(buf);c.fill(new C.P(ops[0].clip));c.globalCompositeOperation='destination-out';c.drawImage(l.c,0,0,1365,2048)
 let z=c.getImageData(0,0,1365,2048).data,count=0,big={}
 for(let j=3;j<z.length;j+=4)if(z[j]>185){count++;let p=j>>2,k=(Math.floor(p%1365/100)*100)+','+(Math.floor(p/136500)*100);big[k]=(big[k]||0)+1}
 console.log(l.name,count,Object.entries(big).sort((a,b)=>b[1]-a[1]).slice(0,8))
}
