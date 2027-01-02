"""Compile original practice into deterministic, source-mapped browser data."""
import json, random, pathlib
from collections import defaultdict
p=pathlib.Path(__file__).parent
data={}
for line in (p/'mastery-week1.txt').read_text().splitlines():
    if not line or line.startswith('#'): continue
    if line.startswith('@@ '):
        sid=line[3:]; assert sid not in data; data[sid]={'quiz':[],'drills':[],'interviews':[]}; continue
    kind,*v=line.split('|')
    d=data[sid]
    rng=random.Random(sid+kind+str(len(d['quiz'])+len(d['drills'])+len(d['interviews'])))
    if kind=='Q':
        question,correct,*options,explanation=v
        options=[correct,*options]; assert len(set(options))==4,(sid,v); rng.shuffle(options)
        d['quiz'].append(dict(id=sid+'-masterq'+str(len(d['quiz'])+1),question=question,options=options,answer=options.index(correct),explanation=explanation,section=sid))
    elif kind=='D':
        typ,prompt,right,wrong,explanation=v
        x=dict(id=sid+'-drill'+str(len(d['drills'])+1),kind=typ,prompt=prompt,explanation=explanation,section=sid)
        if typ=='number':
            x.update(answer=float(right),tolerance=float(wrong))
        else:
            answer=[s.strip() for s in right.split('~')]
            options=answer+([s.strip() for s in wrong.split('~')] if typ=='multi' else [])
            assert len(set(options))==len(options),(sid,options)
            rng.shuffle(options)
            x.update(options=options,answer=[options.index(a) for a in answer])
        d['drills'].append(x)
    elif kind=='I':
        question,answer,followup=v
        d['interviews'].append(dict(id=sid+'-masteri'+str(len(d['interviews'])+1),question=question,answer=answer,followup=followup,difficulty='Applied / explain aloud',section=sid))
    else: raise ValueError(kind)
assert len(data)==73 and all(d['quiz'] and d['drills'] for d in data.values())
(p/'mastery.js').write_text('/* Generated from mastery-week1.txt; original practice, not copied or official PYQs. */\nwindow.MIMIR_MASTERY='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
print('Compiled',len(data),'sections', {k:sum(len(x[k]) for x in data.values()) for k in ['quiz','drills','interviews']})
