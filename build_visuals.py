"""Create inline course figure assets and a reproducible slide-to-section coverage index.
Source-slide exports retain the entire frame, source notices and course watermark.
Original teaching figures are explicitly identified, never represented as exact lecture slides.
Only the relevant lecture's image bundle is loaded by the reader.
"""
from pathlib import Path
from collections import defaultdict
import fitz, re, json, subprocess, io, base64
from PIL import Image
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Polygon
P=Path(__file__).resolve().parent
OUT=P/'visuals'
OUT.mkdir(exist_ok=True)
con={}
for b in re.split(r'(?m)^@@ ',(P/'textbook-consolidation.txt').read_text().strip())[1:]:
    sid,t=b.split('\n',1);con[sid]=t.strip().split('\n\n')
sources={}
books={}
for course in ('cloud','distributed','edge','algorithms'):
    js=(P/f'textbook-{course}.js').read_text()
    books.update(json.loads(js.split('Object.assign(window.MIMIR_TEXTBOOK,',1)[1].rsplit(');',1)[0]))
sections={s['id']:s for b in books.values() for s in b['sections']}
figures=defaultdict(list)
assets=defaultdict(dict)
slide_docs={c:fitz.open(P/f'sources/week1/slides/{c}-week1.pdf') for c in ('cloud','distributed')}
alg_docs={n:fitz.open(P/f'sources/week1/algorithms/lecture-{n:02}.pdf') for n in range(8)}
def anchor(sid,n):
    paragraph=con[sid][int(n)]
    # The exact final text locates the insertion after this whole paragraph.
    a=paragraph[-160:]
    b=sections[sid]['body']
    assert b.count(a)==1,(sid,n,a)
    assert b[b.index(a)+len(a):].startswith('\n\n'),(sid,n,a)
    assert b[:b.index(a)+len(a)].count('```')%2==0,(sid,n,'inside code fence')
    return a
def add(sid,n,id,title,cap,im,kind,source,link=None):
    ch=sid.rsplit('-s',1)[0]
    assert id not in assets[ch],id
    if im.width>1500 or im.height>1600: im.thumbnail((1500,1600),Image.Resampling.LANCZOS)
    im=im.convert('RGB')
    b=io.BytesIO(); im.save(b,'WEBP',quality=89,method=5)
    uri='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode('ascii')
    assets[ch][id]=uri
    f=dict(id=id,chapter=ch,title=title,caption=cap,kind=kind,source=source,width=im.width,height=im.height,anchor=anchor(sid,n))
    if link:f['sourceUrl']=link
    figures[sid].append(f)
def pix(page,clip=None,width=1250):
    rect=clip or page.rect
    x=width/rect.width
    p=page.get_pixmap(matrix=fitz.Matrix(x,x),clip=clip,alpha=False)
    return Image.frombytes('RGB',(p.width,p.height),p.samples)
# Original diagrams use one coherent pedagogical visual language.
def draw_dot(dot):
    d='digraph G {graph [rankdir=LR, bgcolor="#ffffff", pad=0.24, nodesep=0.30, ranksep=0.48, dpi=150, fontname="DejaVu Sans", fontsize=15, fontcolor="#18334c", labelloc=t, compound=true]; node [shape=box, style="rounded,filled", fillcolor="#eff4f8", color="#6e859c", fontname="DejaVu Sans", fontsize=15, fontcolor="#172f48", margin="0.20,0.16",penwidth=1.4]; edge [color="#51738e", fontcolor="#244c66", fontname="DejaVu Sans", fontsize=12, arrowsize=0.8,penwidth=1.5]; '+dot+'}'
    p=subprocess.run(['dot','-Tpng'],input=d.encode('utf8'),capture_output=True,check=True)
    return Image.open(io.BytesIO(p.stdout)).convert('RGB')
def special(k):
    plt.rcParams.update({'font.size':14,'font.family':'DejaVu Sans','text.color':'#172f48','axes.labelcolor':'#172f48','axes.edgecolor':'#8396a6','xtick.color':'#36536b','ytick.color':'#36536b'})
    if k=='SPECIAL_INTERVALS':
        fig,axs=plt.subplots(2,1,figsize=(9,5.6),sharex=True,layout='constrained')
        for a,T in zip(axs,(3,4)):
            starts=[0,9,12];speeds=[2,1,1]
            intervals=[(x-v*T,x+v*T) for x,v in zip(starts,speeds)]
            for j,((lo,hi),x) in enumerate(zip(intervals,starts)):
                y=2-j; a.hlines(y,lo,hi,color=['#467fa6','#3a9b84','#92724f'][j],lw=6)
                a.plot([lo,hi],[y,y],'o',color=['#467fa6','#3a9b84','#92724f'][j],ms=7)
                a.plot(x,y,'o',color='white',mec='#172f48',ms=6)
            l=max(lo for lo,hi in intervals);r=min(hi for lo,hi in intervals)
            if l<=r: a.axvline(l,color='#168262',ls='--',lw=2)
            else: a.axvspan(r,l,color='#eaa8a0',alpha=.35)
            a.set_title(f'T = {T}: '+('common intersection at 8' if l<=r else 'no common intersection'),loc='left',fontweight='bold',fontsize=15)
            a.set_yticks([0,1,2],['Friend 3','Friend 2','Friend 1']);a.set_ylim(-.5,2.5); a.grid(axis='x',alpha=.2);a.spines[['right','top']].set_visible(False)
        axs[-1].set_xlabel('Position on the road');axs[-1].set_xticks(range(-8,18,2));axs[-1].set_xlim(-9,17)
    elif k=='SPECIAL_BINARY':
        fig,a=plt.subplots(figsize=(9,3),layout='constrained');a.axis('off')
        a.set_xlim(-.3,10.3);a.set_ylim(-.6,3.3)
        for y,lo,hi,mid,cap in [(2.4,0,10,5,'Test midpoint: feasible → keep left half'),(1.3,0,5,2.5,'Test midpoint: infeasible → keep right half'),(.2,2.5,5,3.75,'Repeat until range is small enough')]:
            a.hlines(y,0,4,color='#e7aea7',lw=9);a.hlines(y,4,10,color='#91c9b5',lw=9);a.hlines(y,lo,hi,color='#234b69',lw=3);a.scatter([lo,hi,mid],[y]*3,c=['#b83b35','#168262','#294c71'],s=52,zorder=4);a.text((lo+hi)/2,y+.30,cap,ha='center',fontsize=12)
        a.text(0,-.25,'Infeasible',color='#b83b35');a.text(10,-.25,'Feasible',color='#168262',ha='right')
    else:
        fig,a=plt.subplots(figsize=(7,5.4),layout='constrained');a.set_aspect('equal');a.grid(alpha=.22);a.spines[['top','right']].set_visible(False);a.set_xlabel('x');a.set_ylabel('y')
        if k=='SPECIAL_VECTOR':
            a.set_xlim(-1.2,2.3);a.set_ylim(-1.2,2.3);a.set_xticks(range(-1,3));a.set_yticks(range(-1,3));a.annotate('',(1,0),(0,0),arrowprops={'arrowstyle':'->','lw':3,'color':'#467fa6'});a.annotate('',(1,1),(1,0),arrowprops={'arrowstyle':'->','lw':3,'color':'#168262'});a.annotate('',(1,1),(0,0),arrowprops={'arrowstyle':'->','lw':2,'color':'#a06f48','linestyle':'--'});a.text(.45,-.23,'wind',ha='center',color='#467fa6');a.text(1.1,.45,'captain',color='#168262');a.text(.1,.67,'net shift',color='#a06f48');a.scatter([0,1],[0,1],color='#172f48',zorder=3)
        else:
            a.set_xlim(-1,8);a.set_ylim(-1,8);a.set_xticks(range(0,9));a.set_yticks(range(0,9));sx,sy,d=3,3,3
            a.add_patch(Polygon([(sx+d,sy),(sx,sy+d),(sx-d,sy),(sx,sy-d)],closed=True,facecolor='#dbf3e5',edgecolor='#168262',linewidth=2,alpha=.85))
            a.scatter([sx,4,7],[sy,5,7],c=['#234b69','#168262','#b83b35'],s=75,zorder=3);a.text(sx+.12,sy-.30,'S=(3,3)');a.text(4.12,5.2,'Reachable (4,5)',color='#168262');a.text(7-.1,7+.3,'Unreachable (7,7)',ha='right',color='#b83b35');a.set_title('d = 3: |x−Sx| + |y−Sy| ≤ 3',fontsize=15,fontweight='bold')
    ob=io.BytesIO();fig.savefig(ob,format='png',dpi=155,facecolor='white');plt.close(fig);ob.seek(0);return Image.open(ob).convert('RGB')
def lines(f):
    return [l for l in (P/f).read_text().splitlines() if l.strip() and not l.startswith('#')]
# Human-readable titles are derived from the inspected slides, separate from captions.
titles={}
deck_js=(P/'slide-decks.js').read_text()
# Extract first meaningful non-watermark line from the actual PDF; title on these decks is normally first or second.
for c,d in slide_docs.items():
    for i,p in enumerate(d,1):
        ls=[x.strip() for x in p.get_text().splitlines() if x.strip() and x.strip() not in ('Vu Pham','NPTEL','PT','NPTEL ONLINE CERTIFICATION COURSES')]
        titles[c,i]=(ls[0] if ls else f'Slide {i}')[:140]
slide_selected={}
for l in lines('visual-slide-plan.txt'):
    sid,n,slide,cap=l.split('|',3);slide=int(slide);c=sid.split('-')[0]
    p=slide_docs[c][slide-1];figid=f'{c}-slide-{slide:03}'
    title=titles[c,slide]
    who='Prof. Soumya K. Ghosh · IIT Kharagpur' if c=='cloud' else 'Prof. Rajiv Misra · IIT Patna'
    link=f'sources/week1/slides/{c}-week1.pdf#page={slide}'
    add(sid,n,figid,title,cap,pix(p),'source-slide',f'NPTEL · {who} · archived slide {slide} (original source notices retained)',link)
    assert (c,slide) not in slide_selected
    slide_selected[c,slide]=sid
for l in lines('visual-algorithm-source-plan.txt'):
    sid,n,lec,frame,cap=l.split('|',4);lec=int(lec);pg,i=map(int,frame.split('.'));p=alg_docs[lec][pg-1]
    b=[b for b in p.get_text('dict')['blocks'] if b['type']==1 and fitz.Rect(b['bbox']).get_area()>10000]
    b.sort(key=lambda x:(x['bbox'][1],x['bbox'][0]))
    rect=fitz.Rect(b[i-1]['bbox'])
    add(sid,n,f'alg-source-{lec}-{pg}-{i}','Original lecture demonstration',cap,pix(p,rect,1100),'source-frame',f'NPTEL · Prof. Neeldhara Misra · lecture PDF {lec}, page {pg}, frame {i}',f'sources/week1/algorithms/lecture-{lec:02}.pdf#page={pg}')
for l in lines('visual-original-plan.txt'):
    sid,n,title,cap,dot=l.split('|',4)
    original_id=sid+'-original-'+str(sum(f['kind']=='original' for f in figures[sid])+1)
    source='Mimir teaching diagram · based on the archived lecture' if not sid.startswith('edge') else 'Mimir reconstruction · based on archived NPTEL English captions; original slide not recovered'
    add(sid,n,original_id,title,cap,special(dot) if dot.startswith('SPECIAL_') else draw_dot(dot),'original',source)
# Slide-by-slide index maps every archived standalone slide to the relevant lesson.
ranges={
'cloud':[(1,3,'1-1'),(4,6,'1-2'),(7,9,'1-3'),(10,13,'1-4'),(14,18,'2-1'),(19,27,'2-2'),(28,33,'2-3'),(34,38,'2-4'),(39,44,'2-5'),(45,50,'3-1'),(51,54,'3-2'),(55,59,'3-3'),(60,86,'3-4'),(87,89,'4-1'),(90,92,'4-2'),(93,96,'4-3'),(97,104,'4-4'),(105,113,'5-1'),(114,117,'5-2'),(118,121,'5-3'),(122,125,'5-4'),(126,126,'5-2'),(127,127,'5-3'),(128,129,'5-4'),(130,134,'5-5')],
'distributed':[(1,8,'1-1'),(9,14,'1-2'),(15,19,'1-3'),(20,23,'1-4'),(24,26,'1-5'),(27,31,'2-1'),(32,36,'2-2'),(37,44,'2-3'),(45,48,'2-4'),(49,53,'2-5'),(54,63,'3-1'),(64,70,'3-2'),(71,76,'3-3'),(77,83,'3-4'),(84,91,'3-5')]}
duplicates={'cloud':{47:43,103:106},'distributed':{}}
coverage={}
for c,d in slide_docs.items():
    entries=[]
    for slide in range(1,len(d)+1):
        a=[r for r in ranges[c] if r[0]<=slide<=r[1]]
        assert len(a)==1,(c,slide)
        ch,sec=a[0][2].split('-')
        sid=slide_selected.get((c,slide),f'{c}-01-ch{ch}-s{sec}')
        assert sid in sections
        status='Inline source figure' if (c,slide) in slide_selected else ('Repeated figure; see slide '+str(duplicates[c][slide]) if slide in duplicates[c] else 'Mapped to lesson text; original slide retained')
        entries.append(dict(slide=slide,title=titles[c,slide],section=sid,lesson=sections[sid]['title'],status=status))
    coverage[c]=entries
# Ensure figures sorted by reading order; maintain author order for figures sharing an anchor.
for sid,items in figures.items():
    items.sort(key=lambda f: sections[sid]['body'].index(f['anchor']))
manifest={'sections':dict(figures),'coverage':coverage,'figureCount':sum(len(v) for v in figures.values())}
(P/'visuals-index.js').write_text('/* Generated by build_visuals.py. Metadata only; assets loaded by chapter. */\nwindow.MIMIR_VISUALS='+json.dumps(manifest,ensure_ascii=False,separators=(',',':'))+';\n')
for ch,data in assets.items():
    (OUT/f'{ch}.js').write_text('window.MIMIR_VISUAL_ASSETS=window.MIMIR_VISUAL_ASSETS||{};Object.assign(window.MIMIR_VISUAL_ASSETS,'+json.dumps(data,separators=(',',':'))+');if(typeof hydrateVisualFigures==="function")hydrateVisualFigures();\n')
# Retain the audit as a durable, readable file outside the UI as well.
report=['# Week 1 visual coverage','',f'{manifest["figureCount"]} inline visual panels across {len(figures)} sections. The original full slide decks remain in the source vault; the index covers 225 standalone slides. This is a visual and topic crosswalk, not certification that every spoken phrase or original diagram is present.','',
'Source-slide images are renderings of archived lecture frames with their original notices, not newly acquired third-party textbook copies. Third-party credits remain on the source slides; course materials are CC BY-NC-SA unless otherwise indicated, not a blanket license to reuse third-party assets. Original Mimir reconstructions are identified as such. The Edge standalone deck has not been recovered; diagrams there are original schematics based on the captions. Algorithms use selected original frames plus new worked diagrams.','']
for c,rows in coverage.items():
    report += [f'## {c.title()} — {len(rows)} slides','','| Page | Slide | Reading section | Disposition |','|---:|---|---|---|']
    for r in rows:report.append(f'| {r["slide"]} | {r["title"].replace("|","/")} | {r["section"]} — {r["lesson"].replace("|","/")} | {r["status"]} |')
    report.append('')
report+=['## Inline figure register','','| Section | Type | Title | Source |','|---|---|---|---|']
for sid,fs in figures.items():
    for f in fs:report.append(f'| {sid} | {f["kind"]} | {f["title"].replace("|","/")} | {f["source"]} |')
(P/'sources/week1/VISUAL-COVERAGE.md').write_text('\n'.join(report)+'\n')
print('Figures:',manifest['figureCount'],'Sections:',len(figures),'Bundles:',len(assets))
print('Types:',{k:sum(f['kind']==k for v in figures.values() for f in v) for k in ('source-slide','source-frame','original')})
print('Per course:',{c:sum(len(v) for s,v in figures.items() if s.startswith(c)) for c in ('cloud','distributed','edge','algorithms')})
