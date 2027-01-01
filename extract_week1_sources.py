"""Create editable page-wise extracts from the recovered ORIGINAL source PDFs.
Run after preparing the source originals in /tmp (see sources/week1/README.md).
The generated JSON is licensed as the corresponding NPTEL source, with attribution.
Never infer missing slide text; the source PDF includes diagram/slide graphics.
"""
import json, re, subprocess, hashlib
from pathlib import Path
P=Path(__file__).resolve().parent
ROOT=P/'sources/week1'
SRC={
'cloud': {'author':'Prof. Soumya Kanti Ghosh, IIT Kharagpur','course':'Cloud Computing', 'url':'https://drive.google.com/file/d/13SA486soHmu_VZut4bewnyjec0MG8CRJ/view','original':'/tmp/mimir-cloud-book.pdf','ranges':[(5,17),(18,40),(41,59),(60,79),(80,101)],'index':1,'titles':['Cloud Computing: Overview','Cloud Computing: Overview continued','Cloud Computing: Introduction','Cloud Computing Architecture','Cloud Computing Architecture continued']},
'distributed': {'author':'Prof. Rajiv Misra, IIT Patna','course':'Cloud Computing and Distributed Systems', 'urls':['https://drive.google.com/file/d/1PSlH2iMS9hm2ci8752flTuzUYoVdWUDl/view','https://drive.google.com/file/d/10Wk41jAHYozZZbmGw0dmZxlPUc7XZAxM/view','https://drive.google.com/file/d/18TQIfERjkCo2YI_A8KKVrJg4MW3ysVT3/view'],'files':['/tmp/mimir-lec1.pdf',str(ROOT/'distributed/lecture-02.pdf'),'/tmp/mimir-lec3.pdf'],'index':1,'titles':['Introduction to Cloud Computing','Virtualization','Hotspot Mitigation for Virtual Machine Migration']},
'algorithms': {'author':'Prof. Neeldhara Misra, IIT Gandhinagar','course':'Getting Started with Competitive Programming','url':'https://drive.google.com/file/d/1miH1Eb3SWcHRnu9LMBEKoJ3-pXA-7iMw/view','original':str(P.parent/'upload/106106231.pdf'),'ranges':[(5,10),(11,36),(37,53),(54,82),(83,95),(96,111),(112,125),(126,147)],'index':0,'titles':['Welcome and Initial Setup','Reversort','Engineering Reversort','Number Game','Will It Stop?','Trouble Sort','The Meeting Place Cannot Be Changed','Magic Ship']}
}
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def extract(p,first=None,last=None):
    cmd=['pdftotext','-layout']
    if first is not None:cmd+=['-f',str(first),'-l',str(last)]
    raw=subprocess.check_output(cmd+[str(p),'-']).decode('utf-8')
    a=raw.split('\f')
    if not a[-1].strip():a.pop()
    return a
def count(p):return int(re.search(r'(?m)^Pages:\s+(\d+)',subprocess.check_output(['pdfinfo',str(p)],text=True)).group(1))
for course,info in SRC.items():
    result=[]
    if 'original'in info:
        original_hash=sha(info['original'])
    for i,title in enumerate(info['titles']):
        lecture=info['index']+i
        id=f'{course}-01-ch{i+1}' if course!='algorithms' or i<5 else f'algorithms-01-bridge-{i-4}'
        name=f'sources/week1/{course}/lecture-{lecture:02}.pdf'
        if 'ranges' in info:
            first,last=info['ranges'][i]; orig=info['original']; pages=extract(orig,first,last)
            url=info['url']; input_range=[first,last]; digest=original_hash
        else:
            orig=info['files'][i]; pages=extract(orig);url=info['urls'][i];input_range=[1,len(pages)];digest=sha(orig)
        assert len(pages)==count(P/name),(course,title,len(pages),count(P/name))
        row={'id':id,'title':title,'lectureNumber':lecture,'course':info['course'],'author':info['author'],'sourceUrl':url,
             'sourceFileSha256':digest,'originalPageRange':input_range,'pdf':name,'pdfSha256':sha(P/name),'pdfBytes':(P/name).stat().st_size,
             'licence':'CC BY-NC-SA as indicated by NPTEL; original attribution retained. Third-party material may carry separate notices.',
             'extraction':'Full page-wise text extraction from original official source; PDF visual copy split and/or recompressed; line wraps and text order may differ, and image-only slide text requires viewing the PDF.',
             'supplemental':course=='algorithms' and i>=5,
             'pages':[{'page':j+1,'originalPage':input_range[0]+j,'text':s.strip()} for j,s in enumerate(pages)]}
        result.append(row)
        print(id,len(pages),sum(len(x.split()) for x in pages),name)
    dest=ROOT/'transcripts'/f'{course}.json';dest.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
