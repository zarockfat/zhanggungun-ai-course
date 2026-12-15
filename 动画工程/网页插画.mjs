import {createCanvas,loadImage,GlobalFonts,Path2D} from '@napi-rs/canvas'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const ep=String(2).padStart(2,'0')
if(!/^(0[2-9]|[1-9][0-9]|10[0-7])$/.test(ep)) throw Error("请指定集数 02 到 107")
const {meta,scenes,shots,total}=JSON.parse(fs.readFileSync('课程/'+ep+'.json'))
const [subject,short,motif]=meta,preview=process.argv[3]==='check'
const R=preview?.75:1.5,W=1280*R,H=720*R,screen=createCanvas(W,H),c=screen.getContext('2d')
if(!GlobalFonts.registerFromPath('assets/NotoSansSC.ttf','ZFont'))throw Error('font')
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
const avatar=await loadImage('assets/讲师B.png')
function logo(){
 save(76,52,.21);ell(0,0,84,84,yellow);rect(-66,-20,58,48,19,cream,navy,9);rect(8,-20,58,48,19,cream,navy,9);line(-8,-6,8,-6,navy,8);ell(-32,2,6,10,navy);ell(33,2,6,10,navy);restore()
 text('张滚滚',108,52,28,navy,850,'left')
 line(208,42,208,62,'#b5ae96',2)
 text('AI 技能树',229,52,23,teal,680,'left')
 text('第 '+ep+' 课    /    AI 合成配音',1216,52,23,teal,750,'right')
}
function hero(x=298,y=315,z=1,gesture='up'){
 const pose=gesture==='push'?1:gesture==='hi'?0:2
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
const mint='#8dcdb1',chalk='#f9efd4',blue='#5389a3'
function icon(name,x,y,z=1,rot=0){
 save(x,y,z,rot)
 switch(name){
 case 'check':
  rect(-67,-79,134,158,16,paper,navy,5)
  for(let j=-1;j<=1;j++){save(0,j*42);path('M-46 0l9 8 13 -16',null,teal,6);line(-5,0,45,0,navy,6);restore()}break
 case 'rain':
  line(0,-65,0,63,navy,7);path('M0 63 Q-2 102 -32 82 Q-38 77 -38 68',null,navy,7)
  path('M-97 9 Q-91 -65 0 -69 Q89 -62 97 9 Q65 -11 34 10 Q0 -9 -34 10 Q-66 -10 -97 9Z',orange,navy,5)
  path('M-34 10 Q-32 -54 0 -69 Q36 -40 34 10 Q0 -9 -34 10Z',yellow,navy,4)
  for(let k=0;k<9;k++){let xx=-104+26*k,yy=-121+(k*67+t*65)%48;line(xx,yy,xx-4,yy+10,blue,4)}break
 case 'library':
  path('M-94 -38L0 -91 94 -38V-26H-94Z',yellow,navy,5)
  ell(0,-55,12,12,paper,navy,4)
  for(let k=-1.5;k<=1.5;k++)rect(k*45-11,-25,22,89,4,paper,navy,4)
  rect(-94,58,188,21,5,teal,navy,4);rect(-105,77,210,13,4,mint,navy,4);break
 case 'race':
  for(let k of [-1,1]){
   save(k*48,k*13,1,k*.18);rect(-52,-72,104,144,14,paper,navy,5)
   rect(-39,-52,78,54,8,k<0?aqua:yellow);text(k<0?'甲':'乙',0,-25,36,navy)
   for(let a=0;a<3;a++)line(-31,17+16*a,25-a*7,17+16*a,teal,5)
   restore()
  }break
 case 'tiles':
  for(let k=0;k<3;k++){let l=69*(k-1);save(l,Math.sin(t*3+k)*5,1,(k-1)*.12);rect(-32,-42,64,84,11,[aqua,yellow,pink][k],navy,5);text(['我','爱','猫'][k],0,0,38);restore()}break
 case 'desk':
  for(let k=0;k<3;k++)rect(-93+6*k,17-23*k,93,23,5,[yellow,aqua,pink][k],navy,4)
  rect(14,-70,83,108,8,paper,navy,5)
  for(let k=0;k<4;k++)line(28,-47+18*k,80-6*k,-47+18*k,teal,5)
  rect(-110,39,220,19,5,orange,navy,4);for(let a of [-1,1])rect(a*82-7,59,14,34,3,yellow,navy,4)
  break
 case 'ticket':
  save(0,0,1,-.18)
  path('M-100 -60H100V-16Q73 0 100 16V60H-100V16Q-73 0 -100 -16Z',yellow,navy,5)
  for(let k=-2;k<=2;k++)line(46,19*k-4,46,19*k+4,navy,3)
  sparkle(-23,0,43,red);sparkle(9,-25,13,paper);restore();break
 case 'bag':
  rect(-28,-88,56,45,13,null,navy,10);rect(-85,0,170,73,17,aqua,navy,5);rect(-68,-70,136,158,35,orange,navy,5)
  rect(-48,13,96,59,14,yellow,navy,4);line(-38,30,38,30,navy,4);ell(0,-29,17,17,paper,navy,4);text('Z',0,-29,24);break
 case 'box':
  path('M-80 -31L0 -69 81 -31V54L0 93 -80 54Z',yellow,navy,4)
  path('M0 4L81 -31V54L0 93Z','#f0a344',navy,4)
  path('M-80 -31L-105 -67 -28 -99 0 -69 29 -99 105 -66 81 -31 0 -69Z',paper,navy,4)
  path('M-80 -31L-110 0 -29 36 0 4 31 36 110 0 81 -31 0 4Z',pink,navy,4)
  sparkle(0,-35,29+3*Math.sin(t*4),teal);break
 case 'shield':
  path('M0 -97 Q41 -69 83 -65 Q92 43 0 99 Q-91 45 -83 -65 Q-36 -71 0 -97Z',mint,navy,5)
  rect(-23,-45,46,68,22,null,navy,9);rect(-42,-13,84,64,11,yellow,navy,5);ell(0,15,8,8,navy);line(0,20,0,31,navy,6);break
 case 'water':
  rect(-22,-87,44,32,5,yellow,navy,5);rect(-38,-56,76,138,17,sky,navy,5);rect(-37,-16,74,63,4,paper,navy,4)
  path('M0 -7Q34 41 0 36Q-34 39 0 -7',blue);break
 case 'hat':
  path('M-79 20 Q-72 -80 11 -60 Q73 -48 74 26Z',yellow,navy,5)
  rect(-82,5,160,28,5,teal,navy,4);ell(0,37,106,19,yellow,navy,5);break
 case 'book':
  rect(-60,-76,126,156,10,mint,navy,5);rect(-45,-72,102,147,6,cream,navy,3)
  rect(-52,-80,113,151,8,teal,navy,4);rect(-30,-54,70,39,4,paper);line(-16,-36,22,-36,navy,4)
  for(let j=-2;j<=2;j++)line(-70,25*j,-46,25*j,navy,6);break
  default:customIcon(name)
 }
 restore()
}
function iconDisc(x,y,r){
 ell(x,y,r,r,aqua)
 icon(motif,x,y+Math.sin(t*2.4)*3,r/147)
 sparkle(x+r*.78,y-r*.68,14+Math.cos(t*3)*4,orange)
}
function words(str,x,y,sz=40,co=navy,w=1050,al='center'){text(str,x,y,sz,co,780,al,w)}
function arrow(x,y){path('M'+(x-21)+' '+y+'h42m-14 -14l14 14 -14 14',null,teal,5)}
let sc,idx,n,elapsed,local,rem,span,secs
function appear(j=0,delta=0,len=.5){return progress(Math.min(sc.last,sc.first+j),delta,len)}
function reveal(j,x,y,f,delta=0){show(appear(j,delta),x,y,f)}
function highlight(x,y,w){rect(x-w/2,y+12,w,16,7,yellow)}
const stageName=+ep<11?'认识 AI':+ep<21?'使用 AI':+ep<33?'提示词':+ep<=60?'日常应用':+ep<=65?'自媒体':+ep<=74?'知识库':+ep<=85?'自动化':+ep<=96?'智能体':'编程开发'
function cover(){
 hero(288,333,1.06,'hi');badge(stageName+'　·　第 '+ep+' 课',809,158,267,51,teal,paper,25)
 highlight(814,268,415);words(short,814,257,63,navy,674)
 words(subject,814,349,34,teal,718)
 icon(motif,807,481,.86);sparkle(680,467,18,orange);sparkle(935,442,14,teal)
}
function topic(title){
 icon(motif,103,143,.34,-.075)
 words(title,640,141,45,navy,931)
}
function duo(data,mode){
 const quiz=mode==='quiz',ans=mode==='reveal'
 for(let a=0;a<2;a++){
  const x=354+572*a,ls=data[a].split('~'),good=ans&&['04','06','08','09','10'].includes(ep)&&a===(ep==='06'?0:1)
  let first=quiz||ans?0:a===0?0:1
  reveal(first,x,348,()=>{
   panel(-252,-136,504,272,good?aqua:ans&&['02','03','05','07'].includes(ep)?paper:!quiz&&a===0?'#ffefdb':paper)
   const label=ls[0]
   badge(label,0,-72,Math.min(451,Math.max(166,label.length*28+65)),55,quiz?teal:good?teal:navy,cream,28)
   for(let j=1;j<ls.length;j++){
    const y=ls.length===2?38:8+(j-1)*61
    show(ease((elapsed-.34-.21*j-a*.16)/.46),0,y,()=>{
     const emph=ans&&j===ls.length-1&&local>0
     if(emph)rect(-Math.min(209,ls[j].length*17),10,Math.min(418,ls[j].length*34),10,5,good?yellow:'#ffc89b')
     words(ls[j],0,0,ls.length===2?37:32,navy,445)
    })
   }
  },a*.18)
 }
 if(quiz){
  const left=shots[sc.last].end-t
  if(left>0)words('想一想，听完再选',640,552,28,teal)
  else{
   const a=u(1+left/3)
   badge('还有 '+Math.ceil(3*a)+' 秒',640,548,183,54,navy,paper,29);rect(392,591,496,7,3,aqua)
   if(a>.002)rect(392,591,496*a,7,3,teal)
  }
 }else if(ans){
  const verdict={'02':'线索不同，答案也会变','03':'进馆不行，门外服务还要查','04':'甲得 1 分，乙得 3 分','05':'看输入有多长','06':'甲同时满足两个条件','07':'一处矛盾，一处缺少依据','08':'乙只说了看得到的部分','09':'选乙，保留原许可说明','10':'乙先删掉了无关信息'}
  reveal(1,640,551,()=>words(verdict[ep],0,0,31,teal))
 }else {ell(640,354,31,31,yellow);words('和',640,354,24)}
}
function extra(){
 let k=ep+'-'+idx
 let f=appear(1)
 const focus=(i,x,y,w,h=28)=>{if(local===i)ring(x,y,w,h,progress(sc.first+i,.11,.64))}
 const chip=(i,str,x,y,bg=teal)=>show(appear(i,.22),x,y,()=>badge(str,0,0,Math.max(118,str.length*27+44),48,bg,cream,25))
 if(k==='02-3'){
  panel(116,217,1048,223,paper);words('小猫饿了，围着饭碗',497,329,45)
  rect(742,282,191,93,17,aqua)
  const right=local>2||(local===2&&secs>(part.end-part.t)*.52)
  words(right?'叫':local>=2?'跑':'？',840,329,50,right?teal:navy)
  if(right)stamp(988,425,'对答案',ease((elapsed-(shots[sc.first+2].t-shots[sc.first].t)-1.48)/.45))
  chip(0,'先看前文',370,527);chip(1,'试着接话',640,527);chip(3,'根据差别调整',920,527)
  return true
 }
 if(k==='03-3'){
  const items=['松果图书馆','河西分馆','本周日','临时闭馆']
  rect(130,219,1020,96,48,paper,navy,3);ell(190,264,16,16,null,teal,6);line(202,276,215,289,teal,5)
  for(let j=0;j<4;j++)show(ease((elapsed-.38*j)/.52),346+j*216,267,()=>badge(items[j],0,0,200,54,j===3?yellow:aqua,navy,27))
  reveal(1,640,462,()=>{
   panel(-451,-101,902,203)
   words('河西分馆　·　临时闭馆公告',-401,-48,33,teal,700,'left')
   words('发布于昨天',-294,26,31,navy);words('适用日期　　本周日',156,26,32)
   if(local>=2)ring(870,486,105,33,appear(2,.34))
  })
  return true
 }
 if(k==='04-7'){
  const rows=['时间、地点正确','保留雨天安排','没有编造信息']
  panel(163,205,954,313)
  words('逐项打分',392,252,31,teal);words('甲',759,252,34);words('乙',977,252,34)
  rows.forEach((v,j)=>{
   const y=319+j*73
   if(j!==1)rect(191,y-30,896,60,15,'#f6efdd')
   words(v,392,y,29)
   for(let b=0;b<2;b++){
    const good=b===1||j===0
    show(appear(b===1?2:j===0?0:1,.25*j),b?977:759,y,()=>{ell(0,0,22,22,good?teal:red);if(good)path('M-10 0l7 8 13 -17',null,paper,5);else path('M-8 -8l16 16M8 -8l-16 16',null,paper,5)})
   }
  })
  chip(2,'甲得 1 分，乙得 3 分',640,561)
  return true
 }
 if(k==='06-3'){
  words('桌面总共只有 10 格',640,224,33,teal)
  for(let j=0;j<10;j++){
   const x=177+103*j,fill=j<3?teal:j<8?yellow:orange
   rect(x-45,279,90,116,13,paper,navy,3)
   const d=appear(j<3?1:j<8?1:3,j<3?j*.14:j<8?.95+(j-3)*.18:(j-8)*.17)
   if(d>.02)rect(x-39,389-104*d,78,104*d,9,fill)
   words(String(j+1),x,338,30,j<3&&d>.6?paper:navy)
  }
  chip(1,'旧对话 3 格',271,454);chip(1,'新攻略 5 格',677,454,navy)
  if(local===2)chip(2,'空 2 格',1055,454)
  if(local>=3){chip(3,'还差 2 格',1055,454,red);words('3 + 5 + 4 = 12　　放不下了',640,553,34,red)}
  return true
 }
 if(k==='07-1'){
  panel(182,206,916,359)
  rect(207,229,295,312,20,navy);ell(357,338,67,67,yellow);ell(384,314,57,57,navy)
  for(let j=0;j<7;j++)sparkle(240+j*35,263+((j*59)%146),6+3*Math.sin(t*4+j),cream)
  words('亲子观星夜',354,471,39,paper)
  ;['周六　晚上七点','松果公园草坪','请自带手电筒'].forEach((v,j)=>reveal(j===2?2:1,771,276+j*72,()=>words(v,0,0,35),.14*j))
  chip(3,'票价写在哪儿了？',793,504,red)
  return true
 }
 if(k==='08-4'){
  ;['water','hat','bag'].forEach((v,j)=>{
   const x=290+j*350
   panel(x-148,217,296,279,paper)
   if(j<2)icon(v,x,323,.82)
   else{ell(x,323,62,62,pink);words('？',x+5,323,67,red)}
   words(['水杯','帽子','雨衣'][j],x,439,34)
   if(local>=2)chip(2,j===2?'没看到':'看到了',x,525,j===2?red:teal)
  })
  return true
 }
 if(k==='09-1'){
  hero(265,330,.87,local>=2?'push':'up')
  save(795,358,1.27)
  for(let j=-1;j<=1;j++){save(46*j,Math.sin(t*2+j)*6);path('M0 -47 q-17 -20 0 -39 q12 -14 -2 -30',null,'#cf8865',5);restore()}
  ell(0,-20,138,33,yellow,navy,4)
  for(let j=-2;j<3;j++)ell(j*41,-19+Math.sin(t+j)*5,32,10,null,'#df8742',3)
  line(56,-21,120,-96,brown,5);line(64,-17,136,-90,brown,5)
  path('M-138 -20 Q-116 86 0 86 Q116 86 138 -20 Q0 43 -138 -20',aqua,navy,4)
  rect(-45,80,90,13,6,teal)
  restore()
  chip(1,'今天免费吃面',798,519)
  if(local>=2)stamp(1029,297,'有做法吗',f,red)
  return true
 }
 if(k==='10-1'){
  rect(238,197,804,377,35,navy);rect(248,207,784,357,27,paper)
  ;['登录验证码　·　••••••','报名人姓名　·　联系电话','换书活动　·　时间和地点'].forEach((v,j)=>{
   let y=272+112*j
   rect(274,y-43,730,86,15,j===2?aqua:'#f0e9d7')
   words(v,319,y,32,navy,468,'left')
   if(local>=j)show(appear(j,.18),897,y,()=>badge(j===2?'只留这条':'不需要',0,0,161,50,j===2?teal:red,paper,25))
  })
  return true
 }
 return false
}

function exampleDrawing(){
 const a=appear(0),f=appear(1),g=appear(2),h=appear(3)
 save(240,379)
 if(['34','35','37','39'].includes(ep)){
  panel(-170,-156,340,312)
  if(ep==='34'){
   for(let k=0;k<3;k++){
    let x=-102+k*102
    badge('BCD'[k],x,-101,94,46,teal,paper,26)
    words(['数量','单价','小计'][k],x,-43,25)
    rect(x-46,-9,92,65,7,k===2?yellow:aqua);words(k===0?'2':k===1?'6':local>1?'12':'？',x,22,36)
   }
   show(f,0,103,()=>words('=B2*C2',0,0,36,teal))
  }else if(ep==='39'){
   words('登记进展',0,-106,29)
   for(let k=0;k<30;k++){let col=k%6,r=Math.floor(k/6);rect(col*45-131,r*36-70,36,27,6,k<24*f?teal:pink)}
   words('24 / 30',0,122,29,teal)
  }else{
   const v=ep==='35'?[10,18]:[80,60]
   ;[0,1].forEach(k=>{let x=-70+140*k,ht=(ep==='35'?9:2.1)*v[k]*appear(1,k*.46);rect(x-36,75-ht,72,ht+1,5,k?orange:teal);words((ep==='35'?['开始','四周后']:['第一场','第二场'])[k],x,111,23);if(ht>3)words(v[k]+(ep==='35'?'本':'%'),x,48-ht,26)})
  }
 }else if(+ep>=43&&+ep<=51)picture()
 else icon(motif,0,0,1.1)
 restore()
}
function picture(){
 const scale=1
 panel(-176,-151,352,293)
 save();c.beginPath();if(ep==='43')c.roundRect(-133,-138,266,266,17);else c.roundRect(-162,-138,324,266,17);c.clip()
 rect(-162,-140,324,270,1,sky)
 rect(-164,35,328,99,0,'#a3d49d')
 ell(103,-89,29,29,yellow)
 save(0,0,scale);sceneArt();restore();restore()
}
function kitten(x,y,z=1,scarf=false,lift=0,turn=0){
 save(x,y,z)
 ell(0,76,85,12,'#26493e31')
 path('M29 53 Q91 80 84 20',null,navy,19);path('M29 53 Q91 80 84 20',null,'#ffa43c',12)
 ell(0,38,48,45,'#ffa43c',navy,4)
 for(let a of [1,-1])ell(19*a,74,16,9,cream,navy,3)
 save(turn*6,-lift*7,1,-.075*lift);c.scale(1-turn*.07,1)
 path('M-65 -12L-60 -78L-21 -53Q0 -58 21 -53L60 -78L65 -10Q72 42 0 42Q-73 42 -65 -12','#ffa43c',navy,4)
 for(let x of [-1,1]){
  ell(x*26+turn*7-lift*3,-9-lift*5,5,Math.cos(t*3)>.977?1:7,navy)
  for(let j=0;j<2;j++)line(x*42,8+j*7,x*75,5+j*15,navy,2.4)
 }
 save(turn*8-lift*4,-lift*4)
 path('M-7 5 L7 5 0 12Z',brown);path('M-10 16 Q-3 22 0 13 Q4 22 11 16',null,brown,2)
 restore();for(let x of [-15,0,15])line(x+turn*6,-49,x+turn*6,-35,brown,5);restore()
 if(scarf){rect(-46,36,92,17,8,'#397bb6',navy,3);rect(20,48,18,30,4,'#397bb6',navy,3)}
 restore()
}
function sceneArt(){
 const before=sc.mode==='note';let b=before?0:appear(2)
 if(ep==='43'){kitten(0,5,1.04);return}
 if(ep==='44'){
  if(before||local===0)rect(-180,27,360,120,0,'#d29a6f')
  ell(0,74,83,12,'#26493e30');ell(60,2,40,36,null,navy,19);ell(60,2,40,36,null,yellow,11)
  path('M-71 -50H64L55 49Q49 78 -8 76Q-60 78 -63 49Z',yellow,navy,5);ell(-4,-48,67,15,cream,navy,4);return
 }
 if(ep==='45'){
  line(4,-73,4,90,navy,6);path('M7 -72L115 -34 7 -1Z',b>.5?yellow:red,navy,4)
  if(!before&&local>=1){c.setLineDash([7,6]);rect(-4,-84,139,95,6,null,red,3);c.setLineDash([])}
  return
 }
 if(ep==='46'){kitten(0,9,1,true);if(!before&&local>=2)icon('book',100,71,.47);return}
 if(ep==='49'){
  const clock=before?0:Math.min(9,9*elapsed/span)
  let z=clock<3?.60:clock<6?1.34:.98
  kitten(26,clock<6?30:16,z,true,ease((clock-6)/1.4))
  if(clock>=3){
   const f=u((clock-3)/3)
   save(-148+96*f,-80-25*Math.sin(f*Math.PI)+6*Math.sin(t*3),.85,.22)
   for(let sign of [-1,1]){
    save();c.scale(sign*(.75+.22*Math.sin(t*17)),1)
    ell(12,-7,11,15,'#c492ef',navy,2.2);ell(9,9,9,8,'#f4b5b9',navy,2.2);restore()
   }
   line(0,-12,0,13,navy,4);restore()
  }
  return
 }
 if(ep==='47'||ep==='51'){
  const p=before?0:u((elapsed-.55)/5)
  kitten(ep==='47'?-81+154*p:0,14,.97,true,0,(ep==='51'&&!before)?ease((elapsed-1)/2):0)
  return
 }
 if(ep==='48'){
  for(let j=0;j<9;j++){let x=-160+j*42,y=-121+(elapsed*56+35*j)%121;line(x,y,x-6,y+14,blue,4)}
  icon('rain',0,6,.72,Math.sin(t*2)*.05);return
 }
 if(ep==='50'){
  let m=before?0:Math.min(1,elapsed/6);save(0,0,.64+.65*m)
  ell(0,64,88,12,'#27493142');rect(-69,-44,124,104,20,yellow,navy,5);ell(-7,-45,62,15,paper,navy,4)
  path('M55 -26 Q126 -33 101 13 Q92 38 53 27',null,navy,9);restore()
 }
}


function customIcon(kind){
 if(kind==="file")kind="pencil"
 if(kind==='mic'){
 rect(-36,-97,72,133,36,orange,navy,6)
 for(let j=-2;j<=1;j++)line(-22,j*17-22,22,j*17-22,navy,4)
 path('M-60 -10V0A60 60 0 0 0 60 0V-10 M0 60V87 M-38 87H38',null,navy,8)
 }else if(kind==='chat'){
 path('M-78 -79H61Q95 -79 95 -47V13Q95 47 62 47H-21L-70 83 -69 47Q-99 47 -99 12V-51Q-99 -79 -78 -79Z',yellow,navy,6)
 for(let j=-1;j<=1;j++)ell(34*j,-12+Math.sin(5*t+j)*6,10,10,navy)
 }else if(kind==='photo'||kind==='camera'){
 rect(-90,-65,180,140,16,paper,navy,6)
 if(kind==='photo'){rect(-77,-51,154,100,5,sky);ell(28,-19,19,19,yellow);path('M-77 38L-24 -19 12 21 38 6 77 42V49H-77Z',teal)}
 else {rect(-36,-86,71,32,7,yellow,navy,5);ell(0,8,48,48,teal,navy,5);ell(0,8,32,32,sky,navy,4);ell(11,-4,10,10,paper);ell(62,-40,9,9,orange)}
 }else if(kind==='table'){
 rect(-98,-72,196,144,9,paper,navy,6);rect(-94,-69,188,34,6,teal)
 for(let j=0;j<3;j++){let y=-15+j*34;line(-91,y+17,91,y+17,teal,2);rect(-73,y-10,38,17,4,[orange,yellow,mint][j]);rect(-5,y-8,44+j*15,16,5,sky)}
 line(-22,-70,-22,70,navy,4)
 }else if(kind==='movie'){
 rect(-95,-47,190,127,11,teal,navy,5);path('M-17 -14 L30 15 -17 46Z',yellow)
 save(-95,-48,1,-.15+.1*Math.sin(2*t));rect(0,-29,190,34,5,paper,navy,6)
 for(let j=0;j<5;j++)line(12+36*j,-3,27+36*j,-22,navy,11)
 restore()
 }else if(kind==='pencil'){
 rect(-70,-88,139,176,12,paper,navy,5);for(let j=0;j<4;j++)line(-45,-49+31*j,29-j*7,-49+31*j,teal,6)
 save(46,10,1,.62);rect(-15,-83,30,125,5,yellow,navy,5);path('M-15 42L0 75 15 42Z',pink,navy,5);line(-12,-60,12,-60,navy,4);restore()
 }else if(kind==='map'){
 path('M-95 -56L-31 -75 28 -54 96 -74V65L27 85 -31 65 -95 85Z',aqua,navy,6);line(-31,-71,-31,65,teal,3);line(28,-50,28,83,teal,3)
 path('M0 28Q-93 -85 0 -91Q93 -85 0 28Z',orange,navy,6);ell(0,-49,17,17,paper,navy,4)
 }else{ell(0,0,84,84,yellow,navy,5);words('AI',0,0,66)}
}
function wrapText(s,x,y,w,sz=32,col=navy,lines=2,align='center'){
 c.font='700 '+sz+'px ZFont'
 if(c.measureText(s).width<w){words(s,x,y,sz,col,w,align);return}
 let width=c.measureText(s).width
 let cnt=Math.min(lines,Math.ceil(width/w))
 let chunks=[],left=s
 for(let k=cnt;k>1;k--){
  let p=Math.ceil(left.length/k),choices=[]
  for(let a=p-4;a<=p+4;a++)if(a>=3&&a<left.length-2&&/[，。？！、；]/.test(left[a-1]))choices.push(a)
  if(choices.length)p=choices.sort((a,b)=>Math.abs(a-p)-Math.abs(b-p))[0]
  while(/[，。？！、；”]/.test(left[p])&&p<left.length)p++
  if(+ep>=61&&/[a-zA-Z0-9]/.test(left[p-1]||'')&&/[a-zA-Z0-9]/.test(left[p]||'')){
   let a=p,b=p;while(a>0&&/[a-zA-Z0-9]/.test(left[a-1]))a--;while(b<left.length&&/[a-zA-Z0-9]/.test(left[b]))b++
   p=!a?b:b===left.length?a:p-a<b-p?a:b
  }
  chunks.push(left.slice(0,p));left=left.slice(p)
 }
 chunks.push(left);chunks.forEach((v,j)=>words(v,x,y+(j-(chunks.length-1)/2)*(sz+9),sz,col,w,align))
}
t=1;c.lineJoin='round';c.lineCap='round'
fs.mkdirSync('../首页',{recursive:true})
function cut(w,h,name){
 const cv=createCanvas(w,h)
 cv.getContext('2d').drawImage(screen,0,0,w,h,0,0,w,h)
 fs.writeFileSync('../首页/'+name+'.png',cv.toBuffer('image/png'))
 c.clearRect(0,0,W,H)
}
function bot(x,y,s=1){
 save(x,y,s)
 path('M0 -46V-77',null,navy,5);ell(0,-78,11,11,yellow,navy,5)
 rect(-82,-21,164,48,18,yellow,navy,5);rect(-67,-52,134,117,37,paper,navy,6)
 rect(-53,-28,106,64,24,navy)
 for(let d of [-1,1])ell(d*23,-2,6,10,mint)
 path('M-7 15Q0 22 7 15',null,cream,4);restore()
}
function flow(x,y,s){
 save(x,y,s)
 path('M-65 -43H41Q74 -43 74 -11V10Q74 46 38 46H-72',null,navy,8)
 for(let [x,y,col] of [[-62,-43,yellow],[64,-43,paper],[0,46,mint],[-77,46,orange]])rect(x-25,y-25,50,50,10,col,navy,6)
 restore()
}
function laptop(x,y,s){
 save(x,y,s)
 rect(-95,-75,190,135,14,teal,navy,6);rect(-83,-63,166,108,7,paper,navy,4)
 path('M-113 55H113Q110 79 93 79H-93Q-109 79 -113 55Z',yellow,navy,6)
 path('M-34 -32L-58 -11 -34 10M34 -32L58 -11 34 10M9 -40L-10 19',null,teal,9);restore()
}
let icons=['bulb','chat','pencil','camera','library','flow','bot','laptop']
for(let [j,v] of icons.entries()){
 save(120,120,.95,-.06)
 if(!j){
 path('M-30 46C-34 16 -68 12 -68 -35A68 68 0 0 1 68 -35C68 10 34 16 30 46Z',yellow,navy,6)
 path('M-13 47L-24 -24 0 -2 24 -24 13 47',null,navy,5)
 rect(-34,40,68,26,9,paper,navy,5);rect(-25,66,50,21,8,mint,navy,5)
 for(let a of [-1,1])line(85*a,-8,107*a,2,navy,6)
 }else if(j===5)flow(0,0,1)
 else if(j===6)bot(0,6,1.23)
 else if(j===7)laptop(0,0,.93)
 else icon(v,0,0,.99)
 restore();cut(240,240,j+1)
}
save(0,0,2)
ell(285,166,178,146,'#ffdc74')
c.setLineDash([5,8]);path('M69 103Q101 48 158 77T289 73Q430 -4 525 135T457 276',null,teal,2);c.setLineDash([])
save(278,157,1)
c.beginPath();c.arc(0,8,141,0,Math.PI*2);c.clip()
c.drawImage(avatar,0,0,950,1014,-136,-133,272,290)
restore()
path('M50 300H540',null,navy,4)
for(let j=0;j<3;j++){
 let x=69+j*9,y=279-22*j
 rect(x,y,127-j*4,21,6,[teal,orange,paper][j],navy,3.5)
 rect(x+5,y+4,101-j*6,13,4,cream);line(x+11,y+10,x+85,y+10,'#e6d7b8',2)
}
save(414,260,.76)
path('M-100 -53H106Q117 -53 114 -38L94 48H-126L-111 -41Q-110 -53 -100 -53Z','#88c6b4',navy,4)
ell(-3,-1,21,21,cream,navy,3);save(-3,-1,1,-.1);words('Z',0,0,26,teal);restore()
rect(-162,44,261,11,5,cream,navy,4)
restore()
save(98,103,.74,-.16);bot(0,0,.87);restore()
save(487,91,.68,.18)
path('M-70 -48H57Q80 -48 80 -28V31Q80 47 60 47H-9L-46 76 -39 47H-70Q-86 47 -86 28V-28Q-86 -48 -70 -48Z',paper,navy,5)
path('M-32 -17L-50 0 -32 17M32 -17L50 0 32 17M8 -25L-9 26',null,teal,8);restore()
for(let [x,y,r,col] of [[161,31,17,teal],[60,189,13,orange],[412,35,11,orange],[512,193,20,teal],[22,268,7,teal]])sparkle(x,y,r,col)
restore()
cut(1150,640,'张滚滚')
