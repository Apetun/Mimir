"""Build the audited Week 1 enhancement without changing existing activity IDs."""
import json,re,random,hashlib
from pathlib import Path
P=Path(__file__).parent
raw=json.loads((P/'week1-notes.json').read_text())
notes={}
sources={
'nist':('NIST SP 800-145','https://csrc.nist.gov/pubs/sp/800/145/final'),
'primer':('System Design Primer (community engineering reference)','https://github.com/donnemartin/system-design-primer'),
'aws':('AWS Well-Architected shared responsibility','https://docs.aws.amazon.com/wellarchitected/latest/framework/shared-responsibility.html'),
'cloudlecture':('NPTEL Cloud Computing, archived lecture list','https://nptel.ac.in/courses/106105167?tab=lessons'),
'dslecture':('NPTEL Cloud Computing and Distributed Systems: Virtualization','https://nptel.ac.in/courses/106104182/lesson/30925?semester=jan2027'),
'sandpiper':('USENIX NSDI 2007: Sandpiper (Wood et al.)','https://www.usenix.org/conference/nsdi-07/presentation/black-box-and-gray-box-strategies-virtual-machine-migration'),
'migration':('USENIX NSDI 2005: Live Migration of Virtual Machines (Clark et al.)','https://www.usenix.org/legacy/events/nsdi05/tech/clark.html'),
'docker':('Docker documentation: What is a container?','https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/'),
'edgelecture':('NPTEL Edge Computing, archived lecture list','https://nptel.ac.in/courses/106104449?tab=lessons'),
'offline':('Microsoft Learn: IoT Edge offline capabilities','https://learn.microsoft.com/en-us/azure/iot-edge/offline-capabilities'),
'cp0':('Neeldhara Misra: competitive programming notes, L0','https://www.neeldhara.com/materials/cpnotes/w01/lec00'),
'cp1':('Neeldhara Misra: Reversort, L1','https://www.neeldhara.com/materials/cpnotes/w01/lec01'),
'cp2':('Neeldhara Misra: Reversort Engineering, L2','https://www.neeldhara.com/materials/cpnotes/w01/lec02'),
'cp3':('Neeldhara Misra: Number Game, L3','https://www.neeldhara.com/materials/cpnotes/w01/lec03'),
'cp4':('Neeldhara Misra: Will It Stop?, L4','https://www.neeldhara.com/materials/cpnotes/w01/lec04'),
'binary':('CP-Algorithms: Binary Search','https://cp-algorithms.com/num_methods/binary_search.html'),
'gfgcloud':('GeeksforGeeks: cloud computing interview preparation','https://www.geeksforgeeks.org/interview-experiences/cloud-computing-interview-questions/'),
'gfgedge':('GeeksforGeeks: edge computing','https://www.geeksforgeeks.org/computer-networks/edge-computing/'),
'gfgcompare':('GeeksforGeeks: edge vs cloud','https://www.geeksforgeeks.org/cloud-computing/difference-between-edge-computing-and-cloud-computing/'),
'lc704':('LeetCode 704: Binary Search','https://leetcode.com/problems/binary-search/'),
'lc34':('LeetCode 34: Find First and Last Position of Element in Sorted Array','https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/'),
'lc35':('LeetCode 35: Search Insert Position','https://leetcode.com/problems/search-insert-position/'),
'hr1':('HackerRank: Insertion Sort - Part 1','https://www.hackerrank.com/challenges/insertionsort1/problem'),
'hr2':('HackerRank: Insertion Sort - Part 2','https://www.hackerrank.com/challenges/insertionsort2/problem'),
'hrtoys':('HackerRank: Mark and Toys','https://www.hackerrank.com/challenges/mark-and-toys/problem'),
'cses':('CSES Apartments — public practice problem','https://cses.fi/problemset/task/1084/')}
meta={
'cloud':('106105167',[289778,289780,289782,289784,289786], 'Archived subtitle-based notes', 'Earlier archived subtitle tracks (Hindi L1, Bengali L2–5) were used to prepare the original English explanations. Individual English lecture PDFs/PPTs and exact spoken details are not verified. The bulk notes archive and English course book are linked. Review the actual 2027 materials when released.',[None]*5),
'distributed':('106104182',[30924,30925,30926], 'Archived English transcript-based notes', 'Original notes previously synthesized from all three archived English timed transcripts. Individual official transcript PDFs are linked in each chapter; exact wording, figures and slides are not certified as complete. Current-release changes remain unverified.', ['44:55','1:00:39','44:04']),
'edge':('106104449',[31262,31263,31264,31265], 'Topic-mapped notes; transcript gap', 'Official archive lists all four recordings. The player does not expose verified English transcript/slide material for these four. Original technical teaching notes map to the lecture titles and prior topic research; specific slide wording, spoken examples, figures and full coverage remain unverified.', ['38:48','54:37','36:12','1:14:05']),
'algorithms':('106106231',[291186,291187,291188,291189,291190], 'Instructor-note-based archive + syllabus bridge', 'Instructor-published notes cover the archived five-lecture first group. The January 2027 syllabus lists Sorting and Searching; the older archive begins with ad hoc problems. A separately identified sorting/searching bridge covers the January syllabus without pretending the historical group is the new release. Exact slides and transcripts are not certified.', [None]*5)
}
def source(key):
    name,url=sources[key];return {'name':name,'url':url}
for orig,course in [('cloud','cloud'),('distributed','distributed'),('edge','edge'),('cp','algorithms')]:
    t=raw[orig].strip()
    t=t.replace('L2 is already attached in the Source Vault; L1/L3 are linked because of the workspace upload limit','the original source PDFs remain linked rather than republished')
    t=t.replace('Use the existing Week 1 guided exercise after reading.','Use the Week 1 guided exercises after reading.')
    t=t.replace('Treat the existing hotspot lab','Treat the Week 1 hotspot lab')
    t=t.replace('and a publicly accessible 2024 slide-note mirror','and earlier topic research')
    t=re.sub(r' · \[2024 slide-note mirror \(secondary reference\)\]\(https://www\.scribd\.com/[^)]+\)','',t)
    t=t.replace('CC BY-NC-SA source attribution retained.','Course source attribution retained.').replace('Source archive CC BY-NC-SA.','Course source attribution retained.')
    t=t.replace('Official lecture and transcript','Official archived lecture / subtitle player')
    t=re.sub(r'\\([<>*|])',r'\1',t)
    depth=1 if orig in ['cloud','distributed'] else 2
    sections=re.split(r'(?m)^'+'#'*depth+r' (?!#)(.+)\n',t)
    intro=sections[0].strip()
    number,ids,kind,coverage,durations=meta[course]
    chapters=[]; extras=[]
    for title,body in zip(sections[1::2],sections[2::2]):
        chapter={'title':title.strip(),'body':body.strip()}
        if title.startswith('Lecture '):
            i=len(chapters)
            chapter.update(id=f'{course}-01-ch{i+1}',official=f'https://nptel.ac.in/courses/{number}/lesson/{ids[i]}?semester=jan2027',status=kind,duration=durations[i])
            chapters.append(chapter)
        elif title.startswith('Sorting and searching bridge'):
            chapter.update(id=f'{course}-01-bridge',status='January 2027 syllabus bridge · supplemental',official=f'https://nptel.ac.in/courses/{number}?semester=jan2027',duration=None)
            extras.append(chapter)
        else: extras.append(chapter)
    assert len(chapters)==len(ids),(course,len(chapters),len(ids))
    notes[course]={'intro':intro,'coverage':coverage,'kind':kind,'chapters':chapters,'extras':extras,
                   'assignment':f'https://nptel.ac.in/courses/{number}?tab=lessons','course':f'https://nptel.ac.in/courses/{number}?semester=jan2027','downloads':f'https://nptel.ac.in/courses/{number}/downloads',
                   'quiz':[],'interviews':[],'tasks':[],'code':[],'sourceRefs':[]}
course=None
for line in (P/'week1-practice.txt').read_text().splitlines():
    if not line:continue
    if line.startswith('# '):course=line[2:]; continue
    kind,*a=line.split('|')
    d=notes[course];prefix=course+'-01'
    if kind=='Q':
        topic,q,right,*rest=a; assert len(rest)==4,(line,rest)
        *wrongs,e=rest; opt=[right,*wrongs]
        idx=len(d['quiz'])+1; id=f'{prefix}-w1q{idx}'
        random.Random(int(hashlib.sha256(id.encode()).hexdigest()[:12],16)).shuffle(opt)
        d['quiz'].append({'id':id,'topic':topic,'question':q,'options':opt,'answer':opt.index(right),'explanation':e,'origin':'Original practice • not PYQ'})
    elif kind=='I':
        ref,level,q,a2,follow=a; idx=len(d['interviews'])+1
        d['interviews'].append({'id':f'{prefix}-w1i{idx}','question':q,'answer':a2,'followup':follow,'difficulty':level,'source':source(ref)})
    elif kind=='T':
        ref,title,prompt,answer,tip=a;kind='Applied activity';idx=len(d['tasks'])+1
        d['tasks'].append({'id':f'{prefix}-w1t{idx}','kind':kind,'title':title,'prompt':prompt,'answer':answer,'tip':tip,'source':source(ref)})
    elif kind=='C':
        title,lang,code,prompt,answer=a
        d['code'].append({'title':title,'language':lang,'code':code.replace('\\n','\n'),'prompt':prompt,'answer':answer})
for k,d in notes.items():
    assert len(d['quiz'])==16 and len(d['interviews'])>=8 and len(d['tasks'])>=4 and len(d['code'])==1
    refs={s['url']:s for item in d['interviews']+d['tasks'] if (s:=item.get('source'))}
    d['sourceRefs']=list(refs.values())
    print(k,len(d['chapters']),len(d['quiz']),len(d['interviews']),len(d['tasks']),len(d['code']))
js='''/* Auto-generated by build_week1.py. Keep original activity IDs stable. */
window.MIMIR_WEEK1 = '''+json.dumps(notes,ensure_ascii=False,separators=(',',':'))+''';
for(const l of window.MIMIR.lessons){
  const d=window.MIMIR_WEEK1[l.course]; if(l.week!==1||!d)continue;
  l.deep=d;
  l.minutes=({cloud:180,distributed:180,edge:160,algorithms:200})[l.course];
  l.quiz.push(...d.quiz);l.interviews.push(...d.interviews);l.tasks.push(...d.tasks);l.code.push(...d.code);
  const newSources=[{name:'Official course archive & Week 1 assignment',kind:'Official assessment',url:d.assignment,focus:'Select Week 1 → Assignment 1; enrollment may be required. Question text has not been verified/imported into Mimir.'}, ...d.chapters.map(c=>({name:c.title,kind:'Official archived lecture',url:c.official,focus:c.status+(c.duration?' · '+c.duration:'')})),...d.sourceRefs.map(s=>({...s,kind:'Engineering reference',focus:'Reference for original explanatory exercises and interview prompts; not a claim that questions came from a company interview.'}))];
  const seen=new Set(l.sources.map(s=>s.url));
  for(const s of newSources)if(!seen.has(s.url)){seen.add(s.url);l.sources.push(s);}
  for(const s of l.sources)if(!window.MIMIR.resources.some(r=>r.url===s.url))window.MIMIR.resources.push(s);
}
'''
(P/'week1.js').write_text(js)
