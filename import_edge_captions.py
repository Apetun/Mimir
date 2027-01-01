"""Parse the lecture's complete exported English YouTube captions into sequential source blocks.
Raw files are retained unchanged; these blocks preserve every cue and timestamp.
"""
import re,json,hashlib
from pathlib import Path
P=Path(__file__).resolve().parent
LECTURES=[
 ('Overview of Cloud Computing','w2caA8ty36s',2328,[0,360,1660,2328]),
 ('Cloud Computing and its Limitations to Support Low Latency and RTT','Ph3j_dNvAlA',3277,[0,456,1395,2400,3277]),
 ('Introduction to Edge Computing','mfIedOuZYY4',2172,[0,1140,1780,2172]),
 ('Edge Computing Paradigms','1_k0PoMv0ts',4445,[0,1920,2600,3600,4445])
]
def stamp(t):
 return f'{t//3600}:{t%3600//60:02}:{t%60:02}' if t>=3600 else f'{t//60:02}:{t%60:02}'
sources=[]
for j,(title,video,duration,bounds) in enumerate(LECTURES,1):
 path=f'sources/week1/edge/lecture-{j:02}.txt'
 raw=(P/path).read_bytes();lines=raw.decode('utf-8').splitlines()
 assert lines[1]==f'Video ID: {video}' and lines[2]=='Language: en' and lines[3]=='Captions: auto-generated'
 cues=[]
 for line in lines[5:]:
  m=re.fullmatch(r'\[([\d:]+)\] (.*)',line)
  if not m: raise ValueError(line)
  s=0
  for i in m[1].split(':'):s=s*60+int(i)
  cues.append((s,m[2],line))
 assert all(a[0]<=b[0] for a,b in zip(cues,cues[1:])) and 0<=cues[0][0]<20 and duration-30<=cues[-1][0]<=duration
 blocks=[]
 for i,(a,b) in enumerate(zip(bounds,bounds[1:]),1):
  selected=[(t,v,line) for t,v,line in cues if a<=t<b]
  # Display paragraph blocks every 30 seconds, preserving every cue's timestamp in raw text.
  paras=[]
  for t,v,line in selected:
   if not paras or t-paras[-1]['seconds']>=30:paras.append({'seconds':t,'start':stamp(t),'text':v})
   else:paras[-1]['text']+=' '+v
  blocks.append({'page':i,'start':a,'end':b,'label':stamp(a)+'–'+stamp(b),'text':'\n'.join(v for _,v,_ in selected),'paragraphs':paras,'cueCount':len(selected)})
 assert sum(b['cueCount'] for b in blocks)==len(cues)
 sources.append({'id':f'edge-01-ch{j}','title':title,'author':'Prof. Rajiv Misra, IIT Patna · IIT KANPUR-NPTEL','kind':'captions','sourceUrl':f'https://www.youtube.com/watch?v={video}','officialUrl':f'https://nptel.ac.in/courses/106104449/lesson/{31261+j}?semester=jan2027','videoId':video,'duration':duration,'transcript':path,'sha256':hashlib.sha256(raw).hexdigest(),'captionType':'auto-generated English','pages':blocks})
 print(j, title,len(cues),sum(len(b['text'].split()) for b in blocks),'words',bounds)
(P/'sources/week1/transcripts/edge.json').write_text(json.dumps(sources,ensure_ascii=False,indent=2)+'\n')
