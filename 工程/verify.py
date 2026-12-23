# coding: utf-8
import json,sys,os,subprocess as sp
from pathlib import Path
import numpy as np
from PIL import Image
from psd_tools import PSDImage
from psd_tools.constants import BlendMode
out=Path('..')
tmp=Path('../work')
tmp.mkdir(exist_ok=True)
D=json.load(open('events.json',encoding='utf8'))
points=[(261,716),(786,852),(736,795),(245,670),(261,664),(275,652),(286,634),(311,642),(330,535),(347,580),(1018,285),(455,1622),(329,719),(732,650),(476,455)]
def psd():
 im=Image.open(out/'梅娅.png').convert('RGB')
 ps=PSDImage.open(out/'梅娅.psd')
 print('PSD',ps.size,[(g.name,len(g)) for g in ps])
 base=Image.new('RGBA',ps.size,'white')
 results=[]
 for g in ps:
  for l in g:
   if not l.is_visible():continue
   img=l.topil().convert('RGBA')
   if l.opacity<255:img.putalpha(img.getchannel('A').point(lambda x:round(x*l.opacity/255)))
   a,b,c,d=l.bbox
   if l.blend_mode==BlendMode.SCREEN:
    from PIL import ImageChops
    z=ImageChops.screen(img.convert('RGB'),base.crop(l.bbox).convert('RGB'))
    z.putalpha(img.getchannel('A'));img=z
   pre=[base.getpixel((x*2,y*2))[:3] for x,y in points]
   base.alpha_composite(img,(a,b))
   for j,(x,y) in enumerate(points):
    v=base.getpixel((2*x,2*y))[:3]
    if pre[j]!=v:results.append([(x,y),l.name,pre[j],v])
 ar=np.array(base.convert('RGB')).astype('int16')
 diff=np.abs(ar-np.asarray(im))
 print('PSD复合平均与最大误差',diff.mean(),diff.max(),np.mean(diff.max(axis=2)>3))
 print('内嵌预览与PNG',np.abs(np.asarray(ps.topil().convert('RGB')).astype('int16')-np.asarray(im)).mean())
 print(results)
 for x,y in points:
  print(x,y,im.getpixel((x*2,y*2)))
def html():
 from playwright.sync_api import sync_playwright
 with sync_playwright() as p:
  br=p.chromium.launch(channel='msedge',headless=True,args=['--disable-gpu','--no-first-run'])
  tab=br.new_page(viewport={'width':1440,'height':940})
  tab.on('pageerror',lambda e:print('网页错误',e))
  tab.goto((out/'逐笔研习室.html').resolve().as_uri())
  tab.wait_for_timeout(500)
  tab.screenshot(path=str(tmp/'study-6.png'))
  tab.click('#closeups button:first-child')
  tab.screenshot(path=str(tmp/'fingers-6.png'))
  print(tab.evaluate("[$('title').textContent,$('at').textContent]"))
  print(tab.evaluate('[$("stats").textContent,$("time").textContent]'))
  def pixel(x,y):
   return tab.evaluate("([x,y])=>hex(ctx(frame.flat).getImageData(x,y,1,1).data)",[x,y])
  for area,x,y in [('手指',311,642),('掌垫',261,716),('指节',278,656),('袖套',786,852),('袖口',736,795),('领口',493,615)]:
   tab.get_by_role('button',name=area,exact=True).first.click()
   a=pixel(x,y)
   tab.click('#peek'); b=pixel(x,y)
   tab.click('#peek'); c=pixel(x,y)
   print('图层切换',area,a,b,c)
   assert a!=b and a==c
   tab.click('#seeStroke')
   print('进入对应笔',tab.evaluate('[now,$("status").textContent]'))
  tab.click('#closeups button:first-child')
  for x,y in points:
   print(tab.evaluate('([x,y])=>{inspect(x,y);return $("inspect").innerText}',[x,y]))
  print(tab.evaluate('''()=>{panel(1);let p=()=>screen.toDataURL();go(379.32);let a=p();step(-1);step(1);go(379.32);let equal=a===p();go(0);go(379.32);return [equal,a===p()]}'''))
  tab.click('#practice');tab.click('#pen')
  tab.mouse.move(640,440);tab.mouse.down();tab.mouse.move(674,484,steps=7);tab.mouse.up()
  print('试画',tab.evaluate('paths.length'));tab.click('#undo');print('撤一笔',tab.evaluate('paths.length'));tab.click('#pen')
  tab.click('#answer summary')
  print(tab.evaluate('[now,frame.e.k,frame.l.name]'.replace('frame.l.name','st.layers[frame.e.l].name')))
  tab.click('#steps button:nth-child(2)');tab.click('#play');tab.wait_for_timeout(750);tab.click('#play')
  print('play',tab.evaluate('now'))
  tab.click('#end');tab.select_option('#group','眼神');tab.click('#restore')
  print(tab.evaluate('''()=>{let results=[];for(let [x,y,l] of [[245,670,'小指'],[261,664,'无名指'],[275,652,'中指'],[286,634,'食指'],[311,642,'拇指与掌根'],[288,644,'过指发丝'],[330,535,"虹膜"],[347,580,"颊色"],[1018,285,"高光"],[732,650,"带环正面"],[476,455,"透眼薄发"]]){if(['食指','拇指与掌根'].includes(l)){st.layers.find(a=>a.name==='过指发丝').on=false;render(true)}let z=st.layers.find(a=>a.name==l),read=()=>hex(ctx(frame.flat).getImageData(x,y,1,1).data),a=read();z.on=false;render(true);let b=read();z.on=true;render(true);results.push([a,b,read()]);$("restore").click()}return results}'''))
  print(tab.evaluate('''()=>{go(D.events.find(e=>e.k=="吸管").start+.5);return hex(ctx(frame.flat).getImageData(392,550,1,1).data)}'''))
  br.close()
if __name__=='__main__':
 if 'psd' in sys.argv:psd()
 if 'html' in sys.argv:html()
