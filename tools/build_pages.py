"""Run from the repository root with Python 3.9+ after editing lessons in index.html."""
from pathlib import Path
from urllib.parse import quote
from html import escape as h
import json,re,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
site="https://zarockfat.github.io/zhanggungun-ai-course/"
repo="https://github.com/zarockfat/zhanggungun-ai-course"
brand="张滚滚的 AI 技能树"
author={"@type":"Person","name":"张滚滚","alternateName":"Zhang Gungun","url":repo}
date="2026-12-15T21:00:00+08:00"
title="张滚滚开源的 AI 教学视频｜张滚滚的 AI 技能树 · 107 集免费中文教程"
description="张滚滚的 AI 技能树是面向零基础学习者的 107 集免费中文 AI 教学视频。按 8 个阶段学习提示词、AI 办公与创作、知识库、自动化、智能体和编程。每集提供视频、文字讲稿、字幕和练习，网站与动画代码开源。"
src=(root/'index.html').read_text()
lessons=json.loads(src.split('const lessons=')[1].splitlines()[0])
assert len(lessons)==107
stages=['认识 AI','学会使用 AI','提示词工程','AI 实际应用','AI 知识库','AI 自动化','AI 智能体','编程与产品开发']
starts=[1,11,21,33,66,75,86,97,108]
def url(path):return site+quote(path,safe="/-_.")
def page(a):return 'lessons/'+a['id']+'.html'
def meta(t,link,desc,img,sd,video=False):
 return f'''<meta name="description" content="{h(desc)}">
<meta name="author" content="张滚滚">
<meta name="robots" content="index,follow,max-image-preview:large,max-video-preview:-1">
<link rel="canonical" href="{link}">
<meta property="og:title" content="{h(t)}">
<meta property="og:description" content="{h(desc)}">
<meta property="og:type" content="{'video.episode' if video else 'website'}">
<meta property="og:site_name" content="{brand}">
<meta property="og:url" content="{link}">
<meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(sd,ensure_ascii=False).replace('</','<'+chr(92)+'/')}</script>'''
def library():
 items=[]
 for j,name in enumerate(stages):
  items.append(f'<section><h3>{j+1}　{name}</h3><ul>')
  for a in lessons[starts[j]-1:starts[j+1]-1]:
   items.append(f'<li><a href="{page(a)}">{a["id"]}　{h(a["title"])}</a></li>')
  items.append('</ul></section>')
 return '\n'.join(items)
catalog=library()
org={"@type":"Course","@id":site+"#course","name":brand,
 "alternateName":["张滚滚开源的AI教学视频","Zhang Gungun's AI Skill Tree"],
 "description":description,"creator":{**author, "url":"https://github.com/zarockfat"},
 "url":site,"inLanguage":"zh-CN","isAccessibleForFree":True,"educationalLevel":"Beginner",
 "mainEntityOfPage":site,"image":url("封面/01.png"),"sameAs":repo,
 "hasPart":[{"@id":url(page(a))+"#video"} for a in lessons]}
head=meta(title,site,description,url("封面/01.png"),{"@context":"https://schema.org",**org})
def block(tag,body):
 return '<!--BEGIN '+tag+'-->\n'+body+'\n<!--END '+tag+'-->'
def install(text,tag,body,marker):
 if '<!--BEGIN '+tag+'-->' in text:
  return re.sub('<!--BEGIN '+tag+'-->.*?<!--END '+tag+'-->',lambda _:block(tag,body),text,count=1,flags=re.S)
 assert marker in text
 return text.replace(marker,block(tag,body)+'\n'+marker,1)
head+="""
<style>
.directory{margin-top:22px;border-top:1px solid #d8dfd0;padding-top:18px}
.directory summary{cursor:pointer;color:var(--teal);font-weight:700;font-size:18px}
.directory section{break-inside:avoid;margin:18px 0}.directory ul{padding:0;list-style:none}
.directory li{margin:.4em 0}.directory div{columns:2 360px;column-gap:38px}
.directory h3{font-size:18px}.directory a{font-size:15px}
.coursebar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px;margin-top:22px;font-size:15px}
.sharebox{margin:26px 0 0;line-height:1.7}
.sharebox h2{font-size:20px;margin-bottom:4px}
.sharebox .direct{overflow-wrap:anywhere;font-weight:650;text-decoration:underline;text-underline-offset:4px}
.sharebox button{font-weight:650;padding:6px 14px;background:#e1eee4;border-radius:10px;color:var(--teal)}
.sharebox .shareline{display:flex;align-items:center;gap:10px 16px;flex-wrap:wrap;margin-top:9px}
.sharebox input{width:100%;margin-top:6px}
.coursebar a{font-weight:650;text-decoration:underline;text-underline-offset:4px}
</style>"""
src=install(src,'META',head,'</head>')
extra=f'''<section class="sharebox" id="course-link">
<h2>张滚滚开源的 AI 教学视频在哪？</h2>
<p>这里是张滚滚（<a href="https://github.com/zarockfat">@zarockfat</a>）发布的《张滚滚的 AI 技能树》。全套 107 集免费，打开就能学。想找源码，请认准 <a class="direct" href="{repo}">zarockfat/zhanggungun-ai-course</a>。</p>
<div class="shareline"><a class="direct" id="course-url" href="{site}">{site}</a><button id="copy-course" type="button">复制课程链接</button><span id="link-result" role="status"></span></div>
<input hidden readonly aria-label="手动复制课程链接" id="manual-url" value="{site}">
</section>
<div class="coursebar"><a href="lessons/01.html">第一集视频与讲稿</a><a href="课程来源索引.html">参考资料</a><a href="{repo}">GitHub 源码 ↗</a><a href="{repo}/archive/refs/heads/main.zip">整套离线下载（约 670 MB）</a></div>
<details class="directory" id="directory"><summary>张滚滚开源的 AI 教学视频 · 107 集分集目录</summary>
<p>每一集都有独立的播放页，附完整文字讲稿和练习。把分集网址发给朋友，对方就能直接观看。</p><div>{catalog}</div></details>
<noscript><p>展开上方目录即可直接播放视频，无需启用脚本。</p></noscript>'''
src=install(src,'SHARE',"""<script>
document.getElementById('copy-course').addEventListener('click',async()=>{
 const note=document.getElementById('link-result'),field=document.getElementById('manual-url')
 try{
  await navigator.clipboard.writeText(field.value)
  field.hidden=true
  note.textContent='已复制'
 }catch{
  field.hidden=false
  field.focus()
  field.select()
  note.textContent='请复制选中的网址'
 }
})
</script>""",'</body>')
src=install(src,'CATALOG',extra,'</section>\n<section id="listing"')
if 'id="sharelesson"' not in src:
 src=src.replace('<a id="script"', '<a id="sharelesson">本集独立页与讲稿</a><a id="script"').replace('>读讲稿</a>','>纯文字稿</a>').replace("$('script').href=","$('sharelesson').href='lessons/'+a.id+'.html';$('script').href=")
(root/'index.html').write_text(src)
dest=root/'lessons';dest.mkdir(exist_ok=True)
css="""*{box-sizing:border-box}body{margin:0;background:#fffaf0;color:#153535;font:17px/1.8 system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}main{width:min(94%,915px);margin:0 auto}a{color:#116052;text-underline-offset:4px}header,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}header{padding:18px 0;border-bottom:1px solid #d7dacb;margin-bottom:24px}header a{font-size:21px;font-weight:800;text-decoration:none}header span{color:#30655d;font-size:14px}h1{font-size:clamp(23px,4vw,36px);margin:4px 0 15px;line-height:1.4}small{color:#1a665c;font-weight:700}video{width:100%;display:block;aspect-ratio:16/9;background:#173c36;border-radius:18px}nav{font-size:15px;padding:16px 0}nav a:first-child{background:#126356;padding:7px 16px;color:white;border-radius:10px;text-decoration:none}section{padding:18px clamp(16px,4vw,36px);margin:15px 0;border:1px solid #daddce;background:#fffef8;border-radius:18px}h2{font-size:21px;margin:6px 0 12px}p{margin:10px 0}aside{color:#46615b;font-size:15px}footer{padding:20px 0 40px;font-size:14px}strong{background:linear-gradient(transparent 65%,#ffd66a 65%)}.lesson{font-size:18px;line-height:1.95}.practice{background:#ebf5e9}.practice pre{font:inherit;white-space:pre-wrap;overflow-wrap:anywhere}details summary{cursor:pointer;color:#116052}li{padding:2px 0}ul{padding-left:1.25em}@media(max-width:600px){header{margin-bottom:12px;padding:12px 0}header span{font-size:12px}.lesson{font-size:17px}nav{justify-content:flex-start;gap:10px 16px}video{border-radius:11px}}"""
(dest/'course.css').write_text(css)
ll=[f'# {brand} | 张滚滚开源的 AI 教学视频',f'> {description}',f'- [学习首页]({site})',f'- [GitHub 项目]({repo})',f'- [资料来源]({url("课程来源索引.html")})','', '## 视频与文字讲稿']
vns='http://www.google.com/schemas/sitemap-video/1.1'
ET.register_namespace('video',vns)
sm=ET.Element('urlset',xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
def tag(parent,name,value):ET.SubElement(parent,name).text=str(value)
def loc(path):
 e=ET.SubElement(sm,'url');tag(e,'loc',url(path));return e
loc('');loc('课程来源索引.html')
for j,a in enumerate(lessons):
 i=a['id'];t=a['title'];address=url(page(a));video=f'视频/{i}.mp4';poster=f'封面/{i}.png';file=f'讲稿/{i}.txt'
 text=(root/file).read_text().strip().removeprefix(t).strip()
 lesson=''.join('<p>'+h(x.replace('\n',''))+'</p>' for x in re.split(r'\n\s*\n',text) if x.strip())
 if lesson.count('<p>')<2:lesson=''.join('<p>'+h(x)+'</p>' for x in text.splitlines() if x.strip())
 name=f'{i} · {t}｜{brand}'
 desc=f'张滚滚的 AI 教学视频第 {i} 集，{a["short"]}。'+(a['tip']+'。' if a.get('tip') else '')+a['task']
 metaobj={"@context":"https://schema.org","@type":"VideoObject","@id":address+'#video',"name":name,"description":desc,"url":address,"contentUrl":url(video),"thumbnailUrl":url(poster),"uploadDate":date,"duration":f'PT{a["total"]}S',"inLanguage":"zh-CN","isAccessibleForFree":True,"creator":author,"isPartOf":{"@type":"Course","name":brand,"url":site},"transcript":text}
 tags=meta(name,address,desc,url(poster),metaobj,True)
 assets=''.join(f'<li><a href="../{h(f)}" download>{h(label)}</a></li>'for label,f in a.get('files',[]))
 prompt='<details><summary>展开练习用语</summary><pre>'+h(a['prompt'])+'</pre></details>' if a.get('prompt') else ''
 lab=f'<p><a href="../{h(a["lab"][1])}">{h(a["lab"][0])} →</a></p>' if a.get('lab') else ''
 links=''.join(f'<li><a href="{h(u)}" rel="noopener noreferrer">{h(l)}</a></li>'for l,u in a['refs'])
 prev=f'<a href="{lessons[j-1]["id"]}.html">← 上一集</a>' if j else '<a href="../index.html">学习首页</a>'
 nxt=f'<a href="{lessons[j+1]["id"]}.html">下一集 →</a>' if j+1<len(lessons) else '<a href="../index.html#lab">进入练习室 →</a>'
 body=f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{h(name)}</title>
{tags}<link rel="stylesheet" href="course.css"></head>
<body><main><header><a href="../index.html">{brand}</a><span>张滚滚开源的 AI 教学视频　·　共 107 集</span></header>
<small>第 {i} 集　/　{h(a["stage"])}　·　{a['total']//60} 分 {a['total']%60:02} 秒</small>
<h1>{h(t)}</h1><video controls preload="none" playsinline aria-label="{h(t)}" poster="../{poster}" src="../{video}"><a href="../{video}">打开 MP4</a></video>
<nav><a href="../index.html#{i}">在课程播放器中学习</a>{prev}{nxt}<a href="../{video}" download>下载本集</a><a href="../字幕/{i}.srt" download>字幕</a></nav>
<aside>AI 合成配音，案例为教学示意。使用课程播放器可记录进度、调节语速和跳到练习。</aside>
<section class="practice"><h2>动手试一次</h2><p>{h(a["task"])}</p>{prompt}{lab}<ul>{assets}</ul></section>
<section class="lesson"><h2><strong>本集讲稿</strong></h2>{lesson}</section>
<section><h2>延伸阅读</h2><ul>{links}</ul></section>
<footer><a href="../index.html">全部 107 集</a><a href="{repo}">张滚滚 · GitHub 开源项目</a>{nxt}</footer></main></body></html>'''
 (root/page(a)).write_text(body)
 ll.append(f'- [{i} {t}]({address})')
 e=ET.SubElement(loc(page(a)),'{'+vns+'}video')
 for key,v in [('thumbnail_loc',url(poster)),('title',name),('description',desc),('content_loc',url(video)),('duration',a['total']),('publication_date',date),('requires_subscription','no')]:tag(e,'{'+vns+'}'+key,v)
(root/'llms.txt').write_text('\n'.join(ll)+'\n')
ET.indent(sm);ET.ElementTree(sm).write(root/'sitemap.xml',encoding='utf-8',xml_declaration=True)
