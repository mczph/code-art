// 只取样检查播放时钟，不编码视频。
const C=require('./core'),D=C.init(require('./art')),assert=require('node:assert/strict')
const tests=[[33,33],[140,142],[144,144],[150,156],[204,206],[434,437],[469,471],[584,586],[677,688],[694,698],[710,715],[716,718],[721,724],[725,728],[729,732],[733,741],[744,747],[884,889],[890,894],[899,902],[1015,1018],[1031,1034],[1079,1082],[1153,1155],[1288,1292]]
const ref=new Map()
for(const speed of [1,.25]){
 const st=C.state(D,.165)
 for(const [a,b] of tests){
  let t0=D.events[a-1].start,t1=D.events[b-1].end,last,big=0,where=0,n=0
  for(let t=t0;;t=Math.min(t1,t+speed/10)){
   let {flat,e}=st.frame(t),cur=C.cursor(e,t)
   assert(cur.slice(0,2).every(Number.isFinite))
   let pix=C.ctx(flat).getImageData(0,0,flat.width,flat.height).data
   if(last){let s=0;for(let j=0;j<pix.length;j+=4)s+=Math.abs(last[j]-pix[j]);if(s>big){big=s;where=n}}
   last=pix;n++
   if(t>=t1)break
  }
  let buf=Buffer.from(last)
  if(speed==1)ref.set(a,buf);else assert(buf.equals(ref.get(a)))
  console.log(speed,a,b,n,(big/(buf.length/4)).toFixed(3),(t0+where*speed/10).toFixed(3))
 }
}
console.log('时钟复检通过')
