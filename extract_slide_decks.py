"""Extract all text from the two inspected instructor-branded standalone slide decks.
These are source mirrors from course-specific GitHub repositories; retain PDFs for figures.
"""
import json,subprocess,hashlib
from pathlib import Path
P=Path(__file__).resolve().parent
decks={}
for course,count,starts in [('cloud',134,[1,14,45,87,105]),('distributed',91,[1,27,54])]:
 path=P/f'sources/week1/slides/{course}-week1.pdf'
 txt=subprocess.check_output(['pdftotext','-layout',str(path),'-']).decode('utf-8')
 pages=txt.split('\f')
 if not pages[-1].strip():pages.pop()
 assert len(pages)==count
 data=[{'page':i,'text':t.strip()} for i,t in enumerate(pages,1)]
 decks[course]={'pageCount':count,'wordCount':sum(len(x['text'].split()) for x in data),'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'pages':data}
 print(course,count,decks[course]['wordCount'])
(P/'slide-decks.js').write_text('/* Generated from the inspected NPTEL standalone slide decks. See sources/week1/README.md for provenance. */\nwindow.MIMIR_SLIDES='+json.dumps(decks,ensure_ascii=False,separators=(',',':'))+';\n')
