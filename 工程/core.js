const W=1365,H=2048, node=typeof document==='undefined';
const lib=node?require('@napi-rs/canvas'):window, P=lib.Path2D;
function canvas(w,h){if(node)return lib.createCanvas(w,h);let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const ctx=c=>c.getContext('2d'), clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>x*x*(3-2*x);
function points(d){
 let a=d.match(/[MLCQZ]|-?\d*\.?\d+/g),l=[],x,y,s=0,i=0;
 function push(X,Y){if(l.length)s+=Math.hypot(X-x,Y-y);l.push([x=X,y=Y,s])}
 while(i<a.length){let k=a[i++],r=x,b=y,f=()=>+a[i++];
 if(k=='Z'){push(...l[0]);continue}
 let u=f(),v=f();if(k=='M'||k=='L'){push(u,v);continue}
 let g=f(),h=f(),X=k=='C'?f():g,Y=k=='C'?f():h,n=Math.ceil((Math.hypot(u-r,v-b)+Math.hypot(g-u,h-v)+Math.hypot(X-g,Y-h))/3)+2;
 for(let j=1;j<=n;j++){let t=j/n,o=1-t;push(k=='C'?o**3*r+3*t*o*o*u+3*t*t*o*g+t**3*X:o*o*r+2*o*t*u+t*t*X,k=='C'?o**3*b+3*t*o*o*v+3*t*t*o*h+t**3*Y:o*o*b+2*o*t*v+t*t*Y)}
 }return l
}
function part(e,t){
 let a=e.pts,s=t*e.len;if(t>=1)return a;
 let i=1;while(i<a.length-1&&a[i][2]<s)i++;
 let [x,y,k]=a[i-1],r=(s-k)/(a[i][2]-k||1);
 return a.slice(0,i).concat([[x+(a[i][0]-x)*r,y+(a[i][1]-y)*r,s]])
}
function gradient(c,col){
 if(typeof col=='string')return '#'+col;
 let [x,y,X,Y,...colors]=col,g=Y===null?c.createRadialGradient(x,y,0,x,y,X):c.createLinearGradient(x,y,X,Y);
 colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),'#'+a));return g
}
function draw(c,e,t=1){
 if(!e.d||t<=0)return;
 c.save();c.globalAlpha=e.a;if(e.blur)c.filter='blur('+Math.max(.2,e.blur*c.getTransform().a)+'px)';if(e.clip)c.clip(new P(e.clip));
 if(e.k=='擦除')c.globalCompositeOperation='destination-out';
 let color=gradient(c,e.col);
 c.fillStyle=color;c.strokeStyle=color;
 if(e.k=='选区'){if(t>=.81)c.fill(new P(e.d))}
 else if(e.k=='柔光'||e.k=='点彩'){
 let [x,y,rx,ry]=e.dot;
 c.translate(x,y);c.scale(rx,ry);c.globalAlpha*=clamp(t*1.45);
 if(e.k=='柔光')c.fillStyle=gradient(c,[0,0,1,null,e.col,e.col+'a0',e.col+'42',e.col+'0f',e.col+'00']);
 c.beginPath();c.arc(0,0,1,0,2*Math.PI);c.fill()
 }else if(e.k=='散布'){
 for(let [x,y,r,a,p] of e.dots){if(p>t)break;c.globalAlpha=e.a*a;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 }else{
 let a=part(e,t);if(a.length>1){
 c.lineCap='round';c.lineJoin='round';c.lineWidth=e.w;
 if(!e.press){c.beginPath();for(let p of a)c.lineTo(p[0],p[1]);c.stroke()}
 else{
 let side=[];c.beginPath();
 for(let i=0;i<a.length;i++){let p=a[i],u=a[Math.max(0,i-1)],v=a[Math.min(a.length-1,i+1)],ang=Math.atan2(v[1]-u[1],v[0]-u[0]),q=p[2]/(e.len||1),[f,b,g]=e.press,w=e.w*.5*(f*(1-q)+g*q+(b-(f+g)*.5)*Math.sin(Math.PI*q)**.72),x=w*Math.sin(ang),y=w*Math.cos(ang);c.lineTo(p[0]+x,p[1]-y);side.push([p[0]-x,p[1]+y])}
 for(let i=side.length-1;i>=0;i--)c.lineTo(...side[i]);c.closePath();c.fill()
 }
 }}c.restore()
}
function init(data){
 let last=[660,800],time=0;
 data.events.forEach((e,i)=>{
 e.i=i;e.pts=e.d?points(e.d):[last,last];e.len=e.pts.at(-1)[2]||0;e.prev=last;e.from=e.dot||e.at||e.pts[0];last=e.dot||e.at||e.pts.at(-1);
 let dist=Math.hypot(e.prev[0]-e.from[0],e.prev[1]-e.from[1]);e.start=time;e.lift=e.d||e.at?.length?.valueOf()? .105+Math.min(.58,dist/1650):0;
 e.dur=e.sec||(e.dot?.length?.valueOf()? .21:e.k=='选区'?.39+Math.min(1.72,e.len/1920):.24+Math.min(1.3,e.len/790));
 e.end=time+=e.lift+e.dur+.065
 });data.total=time;return data
}
function fraction(e,time){let t=clamp((time-e.start-e.lift)/e.dur);return e.i%3==1?(.55*t+.45*ease(t)):e.i%3==2?1-(1-t)**1.42:ease(t)}
function cursor(e,time){
 let t=fraction(e,time),p=e.dot||e.at||(e.d?part(e,e.k=='选区'?clamp(t/.72):t).at(-1):e.from);
 if(time>=e.start+e.lift||!e.lift)return p;
 let q=ease(clamp((time-e.start)/e.lift)),a=e.prev,b=e.from;
 return [a[0]+q*(b[0]-a[0])+(b[1]-a[1])*q*(1-q)*.21,a[1]+q*(b[1]-a[1])-(b[0]-a[0])*q*(1-q)*.21]
}
function state(data,scale){
 let w=Math.round(W*scale),h=Math.round(H*scale),mk=()=>canvas(w,h),layers=data.layers.map(l=>({...l,show:true,alpha:1})),flat=mk(),cache=mk(),top=mk(),scratch=mk(),idx=0,dirty=true;
 function commit(e){
 let l=layers[e.l];if(e.d){if(!l.c)l.c=mk();let c=ctx(l.c);c.setTransform(w/W,0,0,h/H,0,0);draw(c,e)}
 if(e.alpha!=null)l.alpha=e.alpha;if(e.show!=null)l.show=e.show;
 }
 function put(c,l,b=l.c){if(!b||!(l.on??l.show))return;c.globalAlpha=l.opacity??l.alpha;c.globalCompositeOperation=l.mode||'source-over';c.drawImage(b,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 function clear(v){let c=ctx(v);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);return c}
 function frame(time,force=false){
 let es=data.events;
 if(idx&&time<es[idx-1].end){for(let l of layers){if(l.c)clear(l.c);l.c=null;l.show=true;l.alpha=1}idx=0;dirty=true}
 while(idx<es.length&&time>=es[idx].end){commit(es[idx++]);dirty=true}
 let e=es[idx]||es.at(-1),l=layers[e.l],t=idx==es.length?1:fraction(e,time);
 if(dirty||force){
 let a=clear(cache),b=clear(top);a.fillStyle='white';a.fillRect(0,0,w,h);
 layers.forEach((z,j)=>{if(j<e.l)put(a,z);if(j>e.l&&!z.mode)put(b,z)});dirty=false}
 let c=clear(flat);c.drawImage(cache,0,0);
 let sc=clear(scratch);if(l.c)sc.drawImage(l.c,0,0);
 if(idx<es.length){sc.setTransform(w/W,0,0,h/H,0,0);draw(sc,e,t)}
 put(c,l,scratch);c.drawImage(top,0,0);
 layers.forEach((z,j)=>{if(j>e.l&&z.mode)put(c,z)});
 return {flat,e,t,layers,idx,scratch}
 }
 return {layers,frame,flat}
}
if(node)module.exports={W,H,ctx,canvas,init,state,draw,part,fraction,cursor,clamp,ease,gradient,P}
