import {createCanvas,loadImage,GlobalFonts,Path2D} from '@napi-rs/canvas'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const shots=JSON.parse(fs.readFileSync('讲稿及时间轴.json','utf8'))
const total=shots.at(-1).finish,preview=process.argv[2]!=='render'
const R=preview?.75:1.5,W=1280*R,H=720*R,screen=createCanvas(W,H),c=screen.getContext('2d')
if(!GlobalFonts.registerFromPath('../assets/NotoSansSC.ttf','ZFont'))throw Error('font')
const navy='#152f32',teal='#17655a',cream='#fff8e9',paper='#fffdf4',red='#c54124',orange='#ff7747',aqua='#cde9dd',yellow='#ffcf52',brown='#492e27',skin='#ffcea2',black='#233238'
let t,i,part,ns
const u=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-u(x))**3,progress=(j,d=0,len=.52)=>ease((t-shots[j].t-d)/len)
function save(x=0,y=0,z=1,r=0){c.save();c.translate(x,y);c.scale(z,z);c.rotate(r)}
const restore=()=>c.restore()
function style(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b){c.lineWidth=w;c.strokeStyle=b;c.stroke()}}
function rect(x,y,w,h,r,f,b=null,l=2){c.beginPath();c.roundRect(x,y,w,h,r);style(f,b,l)}
function ell(x,y,w,h,f,b=null,l=2){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);style(f,b,l)}
function path(s,f,b=null,w=2){const p=new Path2D(s);if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}}
function line(x,y,a,b,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);style(null,color,w)}
function text(s,x,y,size,color=navy,weight=700,align='center',max=1190){
 c.font=weight+' '+size+'px ZFont';c.textAlign=align;c.textBaseline='middle'
 c.fillStyle=color;c.fillText(s,x,y-size*.041,max)
}
function badge(label,x,y,w=150,h=45,col=teal,fg=paper,size=24){
 rect(x-w/2,y-h/2,w,h,h/2,col);text(label,x,y,size,fg,700,'center',w-16)
}
function show(a,x,y,fn,r=0){
 if(a<=0)return
 save(x,y+(1-a)*22,.93+.07*a,r);c.globalAlpha*=a;fn();restore()
}
function panel(x,y,w,h,col=paper){
 rect(x+3,y+7,w,h,25,'#39302112')
 rect(x,y,w,h,25,col,'#d7cbb5',2)
}
function ring(x,y,w,h,amount=1){
 if(!amount)return
 c.beginPath();for(let k=0;k<=Math.ceil(80*amount);k++){
  let d=-1.84+k/80*6.62
  c.lineTo(x+Math.cos(d)*w+Math.sin(d*4)*1.3,y+Math.sin(d)*h-4*Math.cos(d)+2*Math.cos(d*3))
 }style(null,red,5)
}
function sparkle(x,y,r,col){
 save(x,y,r);path('M0 -1 Q.1 -.15 .85 0 Q.1 .12 0 1 Q-.12 .1 -.85 0 Q-.14 -.16 0 -1',col);restore()
}
const avatar=await loadImage('../assets/讲师B.png')
function logo(){
 save(76,52,.21);ell(0,0,84,84,yellow);rect(-66,-20,58,48,19,cream,navy,9);rect(8,-20,58,48,19,cream,navy,9);line(-8,-6,8,-6,navy,8);ell(-32,2,6,10,navy);ell(33,2,6,10,navy);restore()
 text('张滚滚',108,52,28,navy,850,'left')
 line(208,42,208,62,'#b5ae96',2)
 text('AI 技能树',229,52,23,teal,680,'left')
 text('第 01 课    /    认识 AI',1216,52,23,teal,750,'right')
}
function hero(x=298,y=315,z=1,gesture='up'){
 const pose=gesture==='push'||[2,3,4,22,29,31,40,49].includes(i)?1:[0,5,6,27,46,51].includes(i)?0:2
 const [sx,sy,sw,sh]=[[0,0,950,1014],[976,4,490,496],[975,506,492,505]][pose]
 save(x,y+7,z)
 ell(0,0,201,201,teal)
 save();c.beginPath();c.arc(0,0,195,0,Math.PI*2);c.clip()
 c.fillStyle=cream;c.fillRect(-200,-200,400,400)
 let h=378,w=h*sw/sh
 c.drawImage(avatar,sx,sy,sw,sh,-w/2,-h/2+6,w,h)
 restore()
 badge('张滚滚',0,188,163,51,navy,cream,27)
 if(pose===1&&t-part.t>.28){const h=4*Math.sin(t*7);sparkle(164,-89,21+h,orange);sparkle(187,-111,12,yellow)}
 restore()
}
function stamp(x,y,label,f,col=red){
 if(f<.001)return
 save(x,y,1+(1-f)*.55,-.094);c.globalAlpha*=f
 rect(-101,-35,202,70,10,cream,col,5)
 rect(-94,-28,188,56,6,null,col,1.6)
 text(label,0,-1,38,col,850,'center',172)
 restore()
}
const dim='#53736b',pink='#ffdfc9',sky='#c3e3ed'
function animal(x,y,z=1,dog=false,kind=0){
 save(x,y,z,Math.sin(t*2+x)*.022)
 const fur=['#f4a43b','#7e9aa1','#fdf2d9','#bd7554'][kind%4]
 if(dog&&kind===3){
  for(let a of [-1,1]){save(72*a,-23,1,a*-.25);ell(0,0,25,60,brown,navy,4);restore()}
 }else for(let a of [-1,1]){
  save();c.scale(a,1)
  path('M18 -52 L67 -94 Q76 -102 79 -87 L83 -9Z',fur,navy,4)
  path('M37 -50 L66 -79 L70 -30Z','#ed9277')
  restore()
 }
 path('M-76 -27 Q-56 -61 -4 -58 Q57 -61 76 -27 Q111 51 17 63 Q-90 70 -85 -2Z',fur,navy,4)
 if(!dog){
  for(let a of [-1,0,1])path('M'+(a*17-6)+' -52 q6 46 13 0','#955539')
  for(let a of [1,-1])for(let j=0;j<=1;j++)line(60*a,22+j*9,103*a,13+j*26,navy,3)
 }else {path('M-7 -54 Q-5 -7 -42 16 L42 16 Q8 -13 7 -54Z',cream);ell(0,32,46,31,cream)}
 for(let a of [-1,1]){
  const b=1-.95*Math.pow(Math.max(0,Math.cos(t*1.5+kind)),90)
  ell(a*36,-2,6,10*b,navy);if(b>.45)ell(a*36+2,-5,2,2,paper)
  if(!dog)ell(a*46,18,11,6,'#f28b6c')
 }
 if(dog) {ell(0,13,16,11,navy);path('M-10 31 V40 Q1 59 11 40 L11 32','#ff8676',navy,3)}
 else path('M-9 15 Q-6 10 9 14 Q9 19 0 23 Q-6 21 -9 15Z',brown)
 path('M0 21 Q0 36 -16 30 M0 21 Q0 36 16 30',null,navy,3.6)
 restore()
}
function photo(x,y,z=1,k=0){
 save(x,y,z)
 rect(-155,-120,310,240,21,paper,navy,3)
 rect(-144,-109,288,218,14,[sky,aqua,pink,'#fbe4a1'][k%4])
 if(k===0){
  ell(87,-62,30,30,yellow)
  path('M-143 10 L-97 -24 L-51 9 L-14 -13 L86 17 L143 -9 V72 H-143Z','#93c2b2')
  line(-93,-108,-93,74,cream,9);line(-143,-45,143,-45,cream,8)
  rect(-144,61,288,29,4,'#b77a51');rect(-144,73,288,35,10,'#f0b475')
  path('M44 51 Q121 85 110 10',null,navy,23);path('M44 51 Q121 85 110 10',null,'#ed9934',17)
  ell(29,42,62,25,'#eb9631',navy,3)
 }
 if(k===6||k===7){
  ell(62,-62,27,27,yellow)
  path('M-144 37 L-67 -46 L18 34 L55 -8 L144 42 V99 H-144Z',teal)
  rect(-144,65,288,38,9,sky)
 }else animal(k===0?-32:0,k===0?12:16,k===0?.79:1.07,k===1||k===3,k===1?0:k)
 if(!k)for(let a of [-1,1])ell(-28+a*31,62,18,11,'#fff0da',navy,3)
 restore()
}
function title(s,y=137){text(s,640,y,48,navy,850)}
function arrow(x,y,d=1){
 save(x,y,d);path('M-32 0 H30 M14 -15 L30 0 L14 15',null,teal,6);restore()
}
function searchBar(x,y,filled,w=465){
 rect(x-w/2,y-34,w,68,34,paper,navy,3)
 ell(x-w/2+39,y-4,13,13,null,navy,4);line(x-w/2+48,y+6,x-w/2+58,y+16,navy,4)
 text(filled?'猫':'搜索照片',x-w/2+82,y,30,filled?navy:dim,650,'left')
 if(filled&&Math.sin(t*7)>0)line(x-w/2+117,y-16,x-w/2+117,y+16,teal,2)
}
function hook(){
 let a=progress(0,2.49),b=progress(0,2.24)
 hero(270,336,.86,i===4?'push':'up')
 text(i<1?'在相册里搜“猫”':i===1?'找到了！':'手机怎么认出猫的？',824,136,46,navy,850)
 searchBar(825,222,b>0,566)
 if(a<1){
  save();c.globalAlpha=1-a
  for(let n=0;n<6;n++){
   let x=627+n%3*198,y=340+Math.floor(n/3)*147
   show(ease((t-.07*n)/.6),x,y,()=>photo(0,0,.555,[2,6,1,7,0,5][n]),.02*Math.sin(t*2+n))
  }restore()
 }
 for(let k=0;k<3;k++){
 const x=824+(k-1)*225
 show(ease((a-.11*k)/.78),x,394,()=>{
  photo(0,0,.68,[2,0,5][k])
  badge(['02714','02716','02980'][k],0,116,117,38,navy,cream,22)
 },(k-1)*.034)
 }
 if(i>=2){ring(824,507,75,32,progress(2,.20));sparkle(1140,271,21,orange)}
}
function cover(){
 hero(293,317,1.07,'up')
 badge('认识 AI   ·   第 01 课',804,173,275,49,teal,paper,24)
 text('用大白话告诉你',813,264,48,teal,750)
 rect(544,392,537,27,12,yellow)
 text('AI 到底是什么？',838,362,81,navy,900)
 sparkle(1136,264,21,orange)
 save(827,511,.68,-.06);animal(0,0,1);restore()
}
function rule(){
 const a=progress(8),b=progress(9),d=progress(10)
 title(i===7?'怎么教电脑认猫？':i===10?'尖耳朵的，也可能是小狗！':'耳朵尖尖的，就是猫？')
 show(1,401,353,()=>{photo(0,0,1.27,2);badge('猫',0,187,126,50,teal,paper,28)},-.032)
 show(1,879,353,()=>{
   if(!b){rect(-192,-151,384,302,25,aqua,teal,3);text('？',10,-4,115,teal,900)}
   else show(b,0,0,()=>photo(0,0,1.27,1))
   badge(d?'狗':'猜一猜',0,187,146,50,d?red:navy,paper,28)
 },.032)
 for(let f of [-1,1]){
  ring(401+f*87,278,34,41,a)
  ring(879+f*87,278,34,41,progress(9,.35))
 }
 if(i===10)stamp(666,448,'猜错了',d)
}
function learn(){
 title(['看图猜动物','翻过来，看答案','猜一猜，再看答案','多看几个地方','反复练习，叫作训练'][i-11])
 for(let k=0;k<4;k++){
  let x=214+k*284,a=progress(11,.16*k),r=progress(12,.19*k,.8)
  const guess=progress(13,.25+k*.63,.55)
  show(a,x,336,()=>{
   let v=Math.cos(r*Math.PI)
   save()
   c.scale(Math.max(.012,Math.abs(v)),1)
   if(v>=0||i>12)photo(0,0,.825,k)
   else {rect(-127,-98,254,196,15,k%2?pink:aqua,navy,3);text(k%2?'狗':'猫',0,0,68,navy)}
   restore()
   if(i>12)show(guess,0,140,()=>badge(k%2?'狗':'猫',0,0,95,45,k%2?navy:teal))
  })
 }
 if(i===14)for(let k=0;k<3;k++){
  show(progress(14,.48*k),450+k*190,557,()=>badge(['耳朵','鼻子','胡须'][k],0,0,149,51,yellow,navy,29))
 }
 if(i===15)show(progress(15),640,551,()=>text('猜一猜    →    对答案    →    改一改',0,0,35,teal))
}
function infer(){
 title(i===16?'练出来的认猫小帮手':i===20?'相册找到它了！':'没见过的新照片，能认出来吗？')
 const start=progress(17),finish=progress(18,1.5)
 show(start,254,362,()=>{photo(0,-5,1.04,5);badge('新照片',0,160,160,46,navy)},-.03)
 show(start,465,370,()=>arrow(0,0,.83))
 save(640,357)
 ell(0,0,117,117,aqua);rect(-76,-66,152,132,28,teal,navy,4)
 for(let k of [-1,1]){
  for(let j of [-1,0,1]){line(k*78,34*j,k*91,34*j,navy,6);line(38*j,67*k,38*j,83*k,navy,6)}
 }
 animal(0,5,.53,false,0)
 badge('模型',0,164,144,47,teal)
 restore()
 show(finish,816,370,()=>arrow(0,0,.83))
 show(finish,1028,353,()=>{
   rect(-155,-76,310,152,33,yellow)
   text('很像一只猫！',9,0,41,navy,850)
   if(i===19)badge('推断的结果',0,168,181,46,teal)
   if(i===20)show(progress(20),0,158,()=>searchBar(0,0,true,255))
 })
}
function voicebar(x,y,z=1,playing=false){
 save(x,y,z);rect(-197,-48,394,96,48,teal)
 path('M-158 -16 L-158 16 L-132 0Z',paper)
 for(let a=0;a<27;a++){
  let h=4+Math.abs(Math.sin(a*.7+(playing?t*7:0))*Math.cos(a*4)) *24
  line(-102+a*8.3,-h,-102+a*8.3,h,paper,4)
 }
 text('3″',157,0,26,paper);restore()
}
function page(x,y,z){
 save(x,y,z);rect(-63,-72,126,144,13,paper,navy,4)
 for(let a=0;a<4;a++)line(-40,-41+a*26,a===3?11:40,-41+a*26,a===0?red:teal,7)
 restore()
}
function define(){
 if(i<=22){
  hero(287,341,.94)
  text(i===21?'从例子里学本领':'电脑是怎么学会认猫的？',823,202,45,navy,850)
  for(let n=0;n<3;n++)show(progress(21,.25*n),640+186*n,356,()=>photo(0,0,.54,[2,1,0][n]))
  show(progress(21,1.7),824,503,()=>badge('机器学习',0,0,250,69,yellow,navy,40));return
 }
 title('AI，也叫人工智能',140)
 text('让电脑也能做一些需要动脑筋的事',640,216,38,teal,650)
 for(let n=0;n<3;n++){
  show(progress(23,1.1+.31*n),270+370*n,412,()=>{
   panel(-156,-129,312,273,i>=25+(n===2)?'#fff1bd':paper)
   if(!n)animal(0,-24,.85)
   if(n===1)voicebar(0,-24,.66,i===25)
   if(n===2)page(0,-27,.9)
   text(['认照片','听语音','写通知'][n],0,88,34,navy,800)
  })
 }
}
function voice(){
 title(i<30?'朋友发来一条语音':'把说的话变成字')
 hero(276,340,.86,i===29?'push':'up')
 panel(518,211,670,311)
 voicebar(842,289,1.05,i===28)
 if(i<=29){
   let n=progress(29,(part.end-part.t)*.62)
   badge('转文字',842,423,206,68,n>0?yellow:aqua,navy,32)
   if(n){ring(842,423,125,48,n);sparkle(968,397,20,red)}
 }else{
   let a=progress(30,0,1.1)
   const line1='周六下午三点，老地方见。',line2='记得带水。'
   text(line1.slice(0,Math.ceil((line1.length+line2.length)*a)),842,401,34)
   text(line2.slice(0,Math.max(0,Math.ceil((line1.length+line2.length)*a)-line1.length)),842,457,34)
   show(progress(30,1.4),843,552,()=>badge('语音识别',0,0,186,51,teal,paper,28))
 }
}
function message(x,y,to=false,mode=0){
 save(x,y)
 panel(-260,-134,520,268,to?'#fff1c6':paper)
 badge(to?'AI 写的通知':'朋友的留言',0,-88,188,48,to?navy:teal,paper,24)
 text(to?'大家好！周六下午三点，':'周六下午三点，',0,-14,34)
 text(to?(mode===2?'市图书馆东门集合。':'公园南门集合。'):'老地方见，',0,41,34)
 text(to?'请记得带水。':'记得带水。',0,93,34)
 if(mode===1){
  if(to)ring(-51,42,79,30,progress(37,.42))
  else ring(-33,42,66,31,progress(38,.12))
 }
 restore()
}
function write(){
 title(i===31?'第一次来，去哪儿见？':'请 AI 帮忙写通知')
 message(347,352)
 if(i===31){hero(942,340,.84,'push');ring(315,394,65,31,progress(31,.65));return}
 show(progress(32),641,350,()=>arrow(0,0,.75))
 show(progress(32,.35),933,352,()=>{
  panel(-260,-134,520,268,'#fff1c6')
  if(i===32){
   text('请把这条留言',0,-25,36);text('写成一条群通知。',0,36,36)
  }else{
   let a=progress(33,0,2.3)
   text('大家好！周六下午三点，'.slice(0,Math.ceil(a*11)),0,-47,34)
   for(let j=0;j<3;j++)ell(-34+34*j,26+6*Math.sin(t*7-1.2*j),6,6,teal)
   show(progress(34),0,99,()=>badge('生成式 AI',0,0,202,53,navy,paper,30))
  }
 })
}
function test(){
 const reveal=i>=37
 title(!reveal?'这条通知，能直接发吗？':i===39?'读着很顺，也可能猜错':'公园南门，谁说的？')
 message(347,341,false,reveal?1:0)
 message(933,341,true,reveal?1:0)
 arrow(640,340,.65)
 if(i===36){
  const d=u((t-part.end)/3)
  if(t>=part.end)badge('还剩  '+Math.max(1,Math.ceil(3-3*d))+'  秒',640,533,195,57,navy,cream,30)
  rect(390,578,500,8,4,aqua)
  if(d<1)rect(390,578,500*(1-d),8,4,teal)
 }else if(reveal){
  show(progress(38,.48),640,544,()=>text('原话没说具体地点，先问清楚。',0,0,33,red,800))
 }else text('比一比，哪儿不一样？',640,549,31,teal)
}
function prompt(){
 if(i>=44){
   title('发之前，再核对一遍')
   message(855,340,true,2)
   const labels=['周六下午三点','市图书馆东门','带水']
   for(let k=0;k<3;k++){
    let d=progress(44,(part.end-part.t)*[.23,.54,.81][k])
    badge(['时间','地点','物品'][k],187,255+91*k,110,48,teal,paper,25)
    text(labels[k],268,255+91*k,32,navy,700,'left')
    show(d,523,255+91*k,()=>path('M-17 0 L-4 13 L19 -15',null,teal,7))
   }
   if(i===45)stamp(897,529,'核对好了',progress(45))
   return
 }
 title('教它先问，再写')
 hero(274,342,.84,i===40?'push':'up')
 const bubble=(k,y,role,s1,s2,fill)=>{
   let h=s2?119:85
   show(progress(k),827,y,()=>{
    rect(-355,-h/2,710,h,23,fill)
    badge(role,-285,0,83,43,role==='AI'?navy:teal,paper,24)
    text(s1,-215,s2?-23:0,30,navy,650,'left',547)
    if(s2)text(s2,-215,23,30,navy,650,'left',547)
   })
 }
 if(i===40)text('再补一句……',795,321,47,teal)
 bubble(41,264,'我','只用留言里的话。','没说清在哪儿，就先问我。',aqua)
 bubble(42,389,'AI','老地方到底是哪里呀？',null,'#ffe09a')
 bubble(43,500,'我','问清楚了，是市图书馆东门。',null,aqua)
}
function wrap(){
 hero(290,344,.92,i===49?'push':'up')
 text('滚滚三问',813,146,52,navy,850)
 rect(705,184,218,8,4,yellow)
 for(let k=0;k<3;k++){
  show(progress(46,.48+k*.55),824,270+116*k,()=>{
   rect(-338,-49,676,98,24,k===i-47?aqua:paper,'#bdcfc4',2)
   ell(-285,0,28,28,teal);text(String(k+1),-285,0,28,paper,800)
   text(['给它看什么？','请它做什么？','怎么知道对不对？'][k],-229,0,31,navy,800,'left')
   show(progress(47+k,.9),305,0,()=>text(['一条留言','写成通知','对原话，问本人'][k],0,0,26,teal,650,'right'))
  })
 }
}
function end(){
 if(i===50){
  title('换你来试试')
  panel(109,223,1062,245)
  text('请帮我把下面的留言写成通知。',640,286,37)
  text('周六，老时间，市图书馆东门见，记得带水。',640,380,39)
  ring(424,382,71,36,progress(50,1.5))
  show(progress(50,2.1),640,540,()=>text('看看它会不会问你具体几点。',0,0,31,teal))
 }else{
  hero(302,333,1.01,'up')
  badge('下一课',824,206,165,50,yellow,navy,29)
  text('大语言模型',824,306,67,navy,850)
  text('怎么一句一句接着写？',834,397,43,teal)
  for(let k=0;k<3;k++)show(progress(52,.46*k),695+128*k,507,()=>badge(['我','喜欢','小猫'][k],0,0,108,58,aqua,navy,29))
 }
}
const sceneFns={search:hook,title:cover,rule,learn,infer,define,voice,write,test,fix:test,prompt,wrap,end}
function draw(time,poster=false){
 t=time;part=shots.find(s=>s.finish>t)||shots.at(-1);i=part.i
 save(0,0,R)
 c.lineCap='round';c.lineJoin='round';c.fillStyle=cream;c.fillRect(0,0,1280,720)
 logo()
 if(poster){
  cover();text('从一张小猫的照片讲起',640,650,32,teal,700)
 }else{
  sceneFns[part.scene]()
  if(t>=part.t&&t<part.end+(i===36?0:.36)){
   c.font='650 33px ZFont'
   let w=Math.min(1172,Math.ceil(c.measureText(part.line).width)+72)
   rect(640-w/2,613,w,73,22,navy)
   text(part.line,640,649,33,paper,650,'center',w-45)
  }
  rect(0,711,1280,9,0,'#e4e3d0');if(t>0)rect(0,711,1280*t/total,9,0,teal)
 }
 restore()
}
fs.mkdirSync('exports',{recursive:true})
fs.mkdirSync('.work',{recursive:true})
const coverT=shots[5].t+.45
draw(coverT,true)
fs.writeFileSync(preview?'.work/proof.png':'exports/01-封面.png',screen.toBuffer('image/png'))
if(preview){
 const list=[3,5,10,14,18,24,30,34,36,38,43,44,49,50,52]
 const page=createCanvas(1350,1265),ctx=page.getContext('2d')
 for(const [k,j] of list.entries()){
  draw(shots[j].finish-.32)
  ctx.drawImage(screen,450*(k%3),253*Math.floor(k/3),450,253)
  fs.writeFileSync('.work/check'+j+'.png',screen.toBuffer('image/png'))
 }
 fs.writeFileSync('.work/sheet.jpg',page.toBuffer('image/jpeg',90))
}else{
 const fps=24,N=Math.ceil(total*fps),out='exports/01-无旁白版.mp4'
 const proc=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(fps),'-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','17','-threads','5','-pix_fmt','yuv420p','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']})
 const closed=once(proc,'close')
 for(let k=0;k<N;k++){
  draw(k/fps)
  if(!proc.stdin.write(screen.data()))await once(proc.stdin,'drain')
  if(k%240===0)console.log(k,N)
 }
 proc.stdin.end()
 if((await closed)[0])throw Error('render error')
 if(fs.existsSync('mix.wav')){
 const mux=spawn('ffmpeg',['-y','-loglevel','error','-i',out,'-i','mix.wav','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','exports/01-AI到底是什么-配音版.mp4'],{stdio:'inherit'})
 if((await once(mux,'close'))[0])throw Error('audio error')
 }
 console.log('render complete')
}
