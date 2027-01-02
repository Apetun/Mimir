/* Source-integrated study reader. No dependencies, no remote PDF or source-text requests. */
const TEXTBOOK=window.MIMIR_TEXTBOOK||{};
const TB_COURSES={
 cloud:{kind:'5 lecture chapters · consolidated textbook',coverage:'Read the rewritten lesson in sequence: course definitions, slide examples, economics, architecture, formulas and practice. Official archived PDF pages and the separate 134-slide deck are optional references.',minutes:300},
 distributed:{kind:'3 lecture chapters · consolidated textbook',coverage:'Historical examples, virtual-machine mechanisms, Sandpiper algorithms, equations and migration stages are explained directly in the lessons. The archived diagrams for virtualization and migration appear inline. Full lecture PDFs remain optional.',minutes:275},
 edge:{kind:'4 lecture chapters · consolidated textbook',coverage:'The four archived recordings are rewritten into structured lessons with individually labeled original diagrams of architectures and latency models. Optional full English auto-captions and video references preserve the source; the original separate slide deck has not been recovered, and caption precision is not assured.',minutes:280},
 algorithms:{kind:'5 lecture chapters + 3 supplemental chapters',coverage:'Original course problems and reasoning, proofs, examples, annotated implementations and testing are consolidated here. Three archived Week 2 lessons are marked separately as a sorting/searching bridge. Selected source frames and original worked diagrams accompany the text; full PDFs are optional references.',minutes:360}
};
const TB_SLIDE_TEXT=window.MIMIR_SLIDES||{};
const TB_SLIDES={cloud:{path:'sources/week1/slides/cloud-week1.pdf',count:134,starts:[1,14,45,87,105],source:'https://github.com/Mausam5055/NPTEL-Cloud-Computing/blob/main/Lecture%20Notes/Week-01.pdf'},distributed:{path:'sources/week1/slides/distributed-week1.pdf',count:91,starts:[1,27,54],source:'https://github.com/peregrine-buddha/CCDS_nptel/blob/main/Week%201_Lecture%20Notes.pdf'}};
const TB_DISCOVERY={
 cloud:[
 {name:'Cloud Computing complete weekly slide deck and assignment archive',kind:'Course-specific GitHub mirror · inspected',url:'https://github.com/Mausam5055/NPTEL-Cloud-Computing',focus:'Week 1 slide PDF matched the IIT Kharagpur instructor and lecture sequence; local deck appears in the reading panel. Repository assignment solution is a third-party mirror; exam year not certified.'},
 {name:'Cloud Computing Week 1 assignment solution',kind:'Unofficial past-assignment mirror',url:'https://github.com/Mausam5055/NPTEL-Cloud-Computing/blob/main/Assignment/CC_Solution-1.pdf',focus:'Inspected 10-question document; NIST traits, service models, virtualization and clusters. Use for additional practice; not authenticated as an official past paper.'},
 {name:'Cloud Computing week-organized study archive',kind:'Community materials',url:'https://github.com/me-anurag/cloud-computing-nptel',focus:'Same course instructor; notes and assignments across 12 weeks. Review further weeks against official sequence.'}],
 distributed:[
 {name:'CCDS IIT Patna slide and assignment archive',kind:'Course-specific GitHub mirror · inspected',url:'https://github.com/peregrine-buddha/CCDS_nptel',focus:'Week 1 slides identify Prof. Rajiv Misra, lecture sequence matches; 91 slides locally readable. Eight lecture/assignment PDFs are listed.'},
 {name:'CCDS Week 1 practice questions',kind:'Community practice · inspected',url:'https://github.com/peregrine-buddha/CCDS_nptel/blob/main/Assign_1.pdf',focus:'Ten recall questions including virtual machines, hypervisors, x86 protection rings and hotspot mitigation. Not certified as official assignment.'},
 {name:'Cloud Computing & Distributed Systems community notes',kind:'Community repository · README checked',url:'https://github.com/PrathameshJadhav30/Cloud-Computing-And-Distributed-System-NPTEL',focus:'Course-specific notes and solution archive; check file-level accuracy before treating questions as past exam questions.'}],
 edge:[
 {name:'Edge Computing Week 1 lecture-by-lecture community notes',kind:'Course-specific community notes · inspected',url:'https://github.com/nsk6704/EdgeComputing/blob/main/Week%201.md',focus:'Notes match the four lecture titles; used to cross-check coverage, not copied. No explicit reuse license found.'},
 {name:'Edge Computing exam preparation site',kind:'Community practice bank · inspected',url:'https://github.com/varadrz/Edge-Computing-NPTEL-Online-Notes',focus:'Eight-week revision guide and practice MCQs; includes a 30-question mock. Unofficial, not certified PYQ. No explicit reuse license found.'},
 {name:'Introduction to Edge Computing — same instructor related-course slides',kind:'Related NPTEL course · not the exact course deck',url:'https://nptel.devashish.top/complete_IOT-Notes.pdf',focus:'Prof. Rajiv Misra slides in the separate Foundation of Cloud IoT Edge ML course; overlapping cloud, edge architecture, IoT and ML concepts. Do not assume identical slides.'}],
 algorithms:[
 {name:'Competitive Programming NPTEL course — instructor materials',kind:'Primary instructor material',url:'https://www.neeldhara.com/materials/cpnotes/w01/',focus:'Instructor-authored lecture notes and exercise context. The course book and supplemental sorting/searching material are already integrated.'},
 {name:'Competitive Programming Week 1 practice implementations',kind:'Community GitHub code · repository checked',url:'https://github.com/Harsh-Chaudhry/NPTEL_Course/tree/main/WEEK1',focus:'Same instructor/course identified in README, two programming assignment implementations. Read through as additional code review; not official solutions.'}]
};
function tbAddResource(l,r){if(!l.sources.some(x=>x.url===r.url))l.sources.push(r);if(!window.MIMIR.resources.some(x=>x.url===r.url))window.MIMIR.resources.push(r)}
function tbSourceDescription(src){return src.kind==='captions'?src.wordCount.toLocaleString()+' caption words · '+src.captionType+' · '+esc(src.author):src.pageCount+' PDF pages · '+src.wordCount.toLocaleString()+' words of original source text · '+esc(src.author)}
function tbSlideInfo(l,c){let a=TB_SLIDES[l.course],i=l.deep.chapters.indexOf(c);return a&&i>=0?{...a,start:a.starts[i],end:(a.starts[i+1]||a.count+1)-1}:null}
function tbSlidePanel(l,c,s){let a=tbSlideInfo(l,c);if(!a)return '';return '<div class="source-deck"><div class="row-between"><div><strong>Separate original lecture slides</strong><p class="small muted">NPTEL slides from a GitHub mirror, inspected for course and instructor · deck pages '+a.start+'–'+a.end+'</p></div><button type="button" class="btn secondary" data-slide-toggle="'+s.id+'">'+(openSourceDeck.has(s.id)?'Hide standalone slides':'View standalone slides')+'</button></div><p class="small"><a href="'+a.path+'#page='+a.start+'" target="_blank" rel="noopener noreferrer">Open slide deck</a> · '+outLink(a.source,'Mirror provenance')+'</p>'+(openSourceDeck.has(s.id)?'<iframe class="lecture-pdf" src="'+a.path+'#page='+a.start+'&view=FitH" title="'+esc(c.title)+' — standalone NPTEL slide deck"></iframe>':'')+'<details class="source-text"><summary>Read all standalone slide text for this lecture</summary>'+((TB_SLIDE_TEXT[l.course]?.pages||[]).slice(a.start-1,a.end).map(p=>'<section class="source-page"><h4>Standalone slide '+p.page+'</h4><p>'+esc(p.text.replace(/\s+/g,' '))+'</p></section>').join(''))+'</details></div>'}
function tbCaptionPanel(c,s){let src=c.book.source,p=s.pages[0],isOpen=openSourceText.has(s.id),on=openSourcePDF.has(s.id);return '<div class="source-panel"><div class="row-between source-panel-head"><div><div class="small-tag">NPTEL recording · English auto-generated captions</div><h3>Lecture transcript & recording</h3><p class="small muted">'+esc(p.label)+' · '+p.cueCount+' caption cues · '+esc(src.author)+'</p></div><button type="button" class="btn secondary" data-pdf-toggle="'+s.id+'">'+(on?'Hide lecture video':'Watch this section')+'</button></div><p class="source-attribution small">All exported caption cues are retained. Caption spelling, names, formulas and punctuation can be inaccurate; consult the official recording for precise wording and visual material. <a href="'+esc(src.transcript)+'" target="_blank" rel="noopener noreferrer">Raw timestamped transcript</a> · '+outLink(src.sourceUrl+'&t='+p.start+'s','Official recording at this section')+'</p>'+(on?'<iframe class="lecture-video" title="'+esc(c.title)+' — official YouTube lecture" src="https://www.youtube-nocookie.com/embed/'+esc(src.videoId)+'?start='+p.start+'" allow="accelerometer; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe><p class="small muted">If the embed is blocked, use the official recording link above.</p>':'')+'<details class="source-text" data-source-details="'+s.id+'" '+(isOpen?'open':'')+'><summary>Original caption text — '+esc(p.label)+'</summary>'+p.paragraphs.map(x=>'<section class="source-page"><h4>'+outLink(src.sourceUrl+'&t='+x.seconds+'s',x.start)+'</h4><p>'+esc(x.text)+'</p></section>').join('')+'</details></div>'}
function updateTextbookData(){
 for(const l of window.MIMIR.lessons){
  if(l.week!==1||!l.deep)continue;
  const d=l.deep,info=TB_COURSES[l.course];
  (window.MIMIR_SOURCE_PRACTICE?.[l.course]||[]).forEach(([topic,question,options,answer,explanation],i)=>l.quiz.push({id:l.id+'-sourceq'+(i+1),topic:topic+' · New source-based recall',question,options,answer,explanation}));
  d.kind=info.kind;d.coverage=info.coverage;l.minutes=info.minutes;
  for(const c of d.chapters){
   c.book=TEXTBOOK[c.id];if(c.book?.source)c.status=c.book.source.kind==='captions'?'Consolidated from the archived lecture recording':'Consolidated from archived NPTEL course material';else if(c.book)c.status='Independent textbook chapter · official source unavailable';
  }
  if(l.course==='algorithms'){
   const extra=[1,2,3].map((i)=>{let id='algorithms-01-bridge-'+i,b=TEXTBOOK[id];return {id,title:'Supplemental '+(i+4)+' — '+b.source.title,body:'A supplemental archived Week 2 lecture supporting the January 2027 sorting/searching syllabus. Read the consolidated lesson. Original source material is optional.',status:'Archived Week 2 · syllabus bridge',duration:null,official:'https://www.neeldhara.com/materials/cpnotes/w02/',book:b}});
   d.extras=[...extra,...d.extras.map(c=>({...c,title:c.id==='algorithms-01-bridge'?'Sorting and searching bridge — quick cross-lecture reference':c.title}))];
  }
  for(const c of [...d.chapters,...d.extras]){
   if(!c.book?.source)continue;
   const src=c.book.source,resource=src.kind==='captions'?{name:c.title+' — raw English captions',kind:'Official recording · local caption text',url:src.transcript,focus:src.author+' · '+src.wordCount+' words · auto-generated; spelling/figures may need video verification.'}:{name:c.title+' — local original PDF',kind:'Official NPTEL source · local PDF',url:src.pdf,focus:src.author+' · '+src.pageCount+' pages · CC BY-NC-SA; original source in coverage register.'};
   tbAddResource(l,resource);
   if(src.kind==='captions')tbAddResource(l,{name:c.title+' — official recording',kind:'NPTEL recording',url:src.sourceUrl,focus:'Matches archived lecture title and duration; embedded in the reading section.'});
  }
  for(const r of TB_DISCOVERY[l.course]||[])tbAddResource(l,r);
  const deck=TB_SLIDES[l.course];if(deck)tbAddResource(l,{name:'Week 1 standalone lecture slides',kind:'NPTEL slide deck · local PDF',url:deck.path,focus:deck.count+' pages · identified instructor and lecture sequence · GitHub mirror provenance recorded.'});
  if(l.course==='edge')d.extras.forEach(c=>{c.body=c.body.replace(/official English lecture transcripts are not publicly available/gi,'English auto-generated captions have been recovered from the official recordings');});
  // Previous original explanations remain available. Update old source-gap descriptions in recaps only.
  if(l.course==='cloud')d.extras.forEach(c=>{c.body=c.body.replace(/individual English PDFs\/PPTs were not accessible\./g,'The complete English lecture book has since been recovered and separated into local lecture PDFs.');});
  if(l.course==='algorithms')d.extras.forEach(c=>{c.body=c.body.replace(/This document summarizes the instructor's material with original worked examples and implementations; it does not reproduce the transcript verbatim\./g,'This recap is independent teaching. The archived official source text and PDFs now appear in the corresponding textbook sections.');});
 }
}
updateTextbookData();
const legacyReading=week1Reading,legacySourceAudit=week1SourceAudit;
const selectedSections={};
const openSourcePDF=new Set();
const openSourceDeck=new Set();
const openSourceText=new Set();
const openSourceReference=new Set();
function bookCount(l){const cs=deepList(l).filter(c=>c.book);return {total:cs.reduce((n,c)=>n+c.book.sections.length,0),done:cs.reduce((n,c)=>n+c.book.sections.filter(s=>state.sectionRead[s.id]).length,0)}}
function firstUnreadBook(l){const list=deepList(l);let j=list.findIndex(c=>c.book&&c.book.sections.some(s=>!state.sectionRead[s.id]));return j<0?0:j}
function currentBookSection(c){
 const ss=c.book.sections,chosen=selectedSections[c.id];
 if(chosen!==undefined)return Math.max(0,Math.min(chosen,ss.length-1));
 const first=ss.findIndex(s=>!state.sectionRead[s.id]);
 return first<0?0:first;
}
function transcriptPage(p){
 const content=p.text.trim();
 const paras=content.split(/\n\s*\n+/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
 return '<section class="source-page"><h4>Lecture PDF page '+p.page+' <span class="muted small">· original PDF page '+p.originalPage+'</span></h4>'+(paras.length?paras.map(x=>'<p>'+esc(x)+'</p>').join(''):'<p class="muted small">No extractable text on this page; view the original PDF for the visual content.</p>')+'</section>';
}
function textbookSourceBlock(c,s){
 const src=c.book.source;
 if(src?.kind==='captions')return tbCaptionPanel(c,s);
 if(!src)return '<div class="coverage-box source-missing"><strong>Original-source gap</strong><p>This is an independently written textbook section. The archive lecture is linked in Sources, but its PDF/transcript has not been recovered. Exact spoken wording and slide material are not represented as verified.</p></div>';
 const pdf=esc(src.pdf),p=s.range[0],count=s.pages.reduce((n,p)=>n+p.text.split(/\s+/).filter(Boolean).length,0);
 let isOpen=openSourceText.has(s.id);
 return '<div class="source-panel"><div class="row-between source-panel-head"><div><div class="small-tag">Original NPTEL source · CC BY-NC-SA</div><h3>Complete lecture text & slides</h3><p class="small muted">Lecture PDF pages '+s.range.join('–')+' · '+count.toLocaleString()+' extracted words · '+esc(src.author)+'</p></div><button type="button" class="btn secondary" data-pdf-toggle="'+s.id+'">'+(openSourcePDF.has(s.id)?'Hide slide PDF':'View local slide PDF')+'</button></div><p class="source-attribution small">Original transcript text below is extracted from every corresponding PDF page, with line wrapping normalized. Some slide words are images; the matching local PDF preserves the slide visuals. <a href="'+pdf+'#page='+p+'" target="_blank" rel="noopener noreferrer">Open local PDF ↗</a> · '+outLink(src.sourceUrl,'Publisher source')+'</p>'+(openSourcePDF.has(s.id)?'<iframe class="lecture-pdf" src="'+pdf+'#page='+p+'&view=FitH" title="'+esc(c.title)+' — original lecture PDF"></iframe><p class="small muted">If the embedded viewer is unavailable on your device, use Open local PDF above. This opens the copy hosted on Mimir.</p>':'')+'<details class="source-text" data-source-details="'+s.id+'" '+(isOpen?'open':'')+'><summary>Original source text — pages '+s.range.join('–')+'</summary>'+s.pages.map(transcriptPage).join('')+'</details></div>';
}
function exerciseInline(l,c,idx){
 if((l.course==='cloud'&&c.id==='cloud-01-ch4'&&idx===2)||(l.course==='distributed'&&c.id==='distributed-01-ch3'&&idx===4)||(l.course==='edge'&&c.id==='edge-01-ch4'&&idx===3)||(l.course==='algorithms'&&c.id==='algorithms-01-ch2'&&idx===1))return simulator(l);
 return '';
}
function textbookReader(l,c,chapterIdx){
 const d=l.deep,list=deepList(l),book=c.book,si=currentBookSection(c),s=book.sections[si],stat=bookCount(l),lectureDone=book.sections.filter(x=>state.sectionRead[x.id]).length,hasDone=!!state.sectionRead[s.id];
 const chapterButtons=list.map((ch,j)=>'<button class="chapter-btn '+(j===chapterIdx?'selected':'')+'" data-chapter="'+l.id+'" data-index="'+j+'" aria-pressed="'+(j===chapterIdx)+'">'+(ch.id&&state.chapterRead[ch.id]?'✓ ':'')+esc(ch.title)+(ch.book?' <span class="chapter-meta">'+ch.book.sections.filter(x=>state.sectionRead[x.id]).length+'/'+ch.book.sections.length+'</span>':'')+'</button>').join('');
 const secButtons=book.sections.map((x,j)=>'<button class="section-link '+(j===si?'selected':'')+'" data-textbook-section="'+c.id+'" data-section-index="'+j+'" aria-pressed="'+(j===si)+'"><span class="section-num">'+(state.sectionRead[x.id]?'✓':j+1)+'</span><span>'+esc(x.title)+'</span></button>').join('');
 return '<div class="article textbook-reader"><div class="row-between"><h2>Week 1 textbook</h2><span class="pill">'+stat.done+'/'+stat.total+' sections read</span></div><div class="coverage-box"><strong>'+esc(d.kind)+'</strong><p>'+esc(d.coverage)+'</p><p class="small"><a href="sources/week1/README.md" target="_blank" rel="noopener noreferrer">Source vault & attribution ↗</a> · '+outLink(d.assignment,'Official assignments')+'</p></div><details class="lecture-selector" open><summary>Choose lecture</summary><div class="chapter-select" role="group" aria-label="Choose a lecture">'+chapterButtons+'</div></details><div class="textbook-chapter" id="textbookTop"><div class="lecture-heading"><div class="small muted">'+esc(c.status||'Textbook chapter')+(c.duration?' · '+esc(c.duration):'')+'</div><h2>'+esc(c.title)+'</h2><div class="meter-line">'+bar(percent(lectureDone,book.sections.length))+'<span class="small muted">'+lectureDone+'/'+book.sections.length+' sections</span></div>'+lectureTestButton(c)+(book.source?'<p class="small muted">'+tbSourceDescription(book.source)+'</p>':'<p class="small muted">Original topic-mapped teaching only; official source pending.</p>')+'</div><div class="section-outline" role="group" aria-label="Sections in this lecture">'+secButtons+'</div><section class="textbook-section" id="textbookSection"><div class="eyebrow">Section '+(si+1)+' of '+book.sections.length+'</div><h2>'+esc(s.title)+'</h2><p class="small muted">Consolidated lesson · '+s.body.split(/\s+/).filter(Boolean).length.toLocaleString()+' words · about '+Math.ceil(s.body.split(/\s+/).filter(Boolean).length/180)+' min reading · '+(VISUALS.sections[s.id]||[]).length+' figures</p>'+illustratedMarkdown(s)+exerciseInline(l,c,si)+'<article class="checkpoint"><div class="small-tag">Active learning checkpoint</div><h3>Pause and reason</h3><p>'+esc(s.question)+'</p><details><summary>Reveal worked answer</summary><p>'+esc(s.answer)+'</p></details><p class="small muted">Try to explain the result before revealing the answer. The original source material is available below if you need to verify something.</p></article>'+sectionMastery(l,s)+'</section><div class="panel-bottom textbook-actions"><button class="btn secondary" data-textbook-prev="'+c.id+'" '+(si===0&&chapterIdx===0?'disabled':'')+'>← Previous section</button><button class="btn" data-textbook-complete="'+s.id+'">'+(hasDone?'Continue →':'Mark section complete & continue →')+'</button></div><div class="actions"><label class="read-check"><input type="checkbox" data-textbook-check="'+s.id+'" '+(hasDone?'checked':'')+'> Section complete</label></div><details class="source-reference" data-source-reference="'+s.id+'" '+(openSourceReference.has(s.id)?'open':'')+'><summary>Original source references (optional)</summary><p class="small muted">For exact wording, full source slides, attribution or verification. Not required for the normal reading sequence.</p>'+textbookSourceBlock(c,s)+tbSlidePanel(l,c,s)+'</details></div><details class="quick-review"><summary>Additional chapter reference notes — earlier study explanations retained</summary>'+markdown(c.body||'')+'</details><label class="small" for="notes-'+l.id+'"><strong>Personal notes / unresolved questions</strong></label><textarea class="scratch" id="notes-'+l.id+'" data-note="'+l.id+'" placeholder="Capture an explanation, exact lecture phrase, or question…">'+esc(state.notes[l.id]||'')+'</textarea><div class="panel-bottom"><label class="read-check"><input type="checkbox" data-read="'+l.id+'" '+(state.read[l.id]?'checked':'')+'> Module reading complete</label><button class="btn secondary" data-read-next="'+l.id+'">Mark module read & start quiz →</button></div></div>';
}
week1Reading=function(l){
 if(!l.deep)return legacyReading(l);
 let idx=selectedChapters[l.id];
 if(idx===undefined)idx=firstUnreadBook(l);
 selectedChapters[l.id]=idx;
 const list=deepList(l),c=list[Math.min(idx,list.length-1)];
 if(!c.book)return legacyReading(l);
 return textbookReader(l,c,idx);
};
week1SourceAudit=function(l){
 if(!l.deep)return legacySourceAudit(l);
 const d=l.deep,cs=deepList(l).filter(x=>x.book);
 return visualCoveragePanel(l)+'<div class="coverage-box"><h3>Source coverage register · archived materials</h3><p>'+esc(d.coverage)+'</p><div class="table-scroll"><table class="lecture-table"><thead><tr><th>Lecture</th><th>Source coverage</th><th>Local materials</th></tr></thead><tbody>'+cs.map(c=>{let a=c.book.source,deck=tbSlideInfo(l,c);return '<tr><td>'+esc(c.title)+'</td><td>'+(a?tbSourceDescription(a):'Original source pending')+'</td><td>'+(a?(a.kind==='captions'?'<a href="'+esc(a.transcript)+'" target="_blank" rel="noopener noreferrer">Raw captions</a> · '+outLink(a.sourceUrl,'Recording'):'<a href="'+esc(a.pdf)+'" target="_blank" rel="noopener noreferrer">Local PDF</a> · '+outLink(a.sourceUrl,'Publisher source')):outLink(c.official,'Archived lecture'))+(deck?' · <a href="'+deck.path+'#page='+deck.start+'" target="_blank" rel="noopener noreferrer">Standalone slides</a>':'')+'</td></tr>'}).join('')+'</tbody></table></div><p><a href="sources/week1/README.md" target="_blank" rel="noopener noreferrer">Source manifest</a> · <a href="sources/week1/transcripts/'+esc(l.course)+'.json" target="_blank" rel="noopener noreferrer">Complete extracted source JSON</a></p><p class="small">NPTEL source attribution retained. Caption text is auto-generated and may contain errors; slide-only content can still require the recording or PDF. Current January 2027 release changes remain unverified.</p><p><strong>Official assignments:</strong> '+outLink(d.assignment,'Open Week 1 assignment list')+'. Community mirrors are distinguished from authenticated official past questions; the Mimir quiz and mock remain original.</p><h3>Course-specific repositories and supplementary sources</h3><ul>'+ (TB_DISCOVERY[l.course]||[]).map(r=>'<li><strong>'+outLink(r.url,r.name)+'</strong><p class="small muted">'+esc(r.kind)+' · '+esc(r.focus)+'</p></li>').join('')+'</ul></div>';
};
function tbLocate(sectionId){for(const l of lessons.filter(x=>x.week===1))for(const [chapterIdx,c] of deepList(l).entries()){const si=c.book?.sections.findIndex(s=>s.id===sectionId);if(si>=0)return {l,c,chapterIdx,si};}return null}
function tbLocation(){const l=byId[currentRoute.split('/')[1]];if(!l?.deep)return null;const chapterIdx=selectedChapters[l.id]||0,c=deepList(l)[chapterIdx];if(!c?.book)return null;return {l,c,chapterIdx,si:currentBookSection(c)}}
function tbNavigate(loc,delta=0){
 const {l,c,chapterIdx,si}=loc;let n=si+delta,idx=chapterIdx;
 if(n<0){idx=Math.max(0,idx-1);const prev=deepList(l)[idx];if(prev.book)selectedSections[prev.id]=prev.book.sections.length-1;}
 else if(n>=c.book.sections.length){idx=Math.min(chapterIdx+1,deepList(l).length-1);const next=deepList(l)[idx];if(next.book)selectedSections[next.id]=0;}
 else selectedSections[c.id]=n;
 selectedChapters[l.id]=idx;render(true);document.getElementById('textbookSection')?.scrollIntoView({block:'start'});if(!document.getElementById('textbookSection'))document.getElementById('lectureBody')?.scrollIntoView({block:'start'});
}
function tbComplete(id,val){
 const loc=tbLocate(id);if(!loc)return null;
 if(val)state.sectionRead[id]=true;else delete state.sectionRead[id];
 if(loc.c.book.sections.every(s=>state.sectionRead[s.id]))state.chapterRead[loc.c.id]=true;else delete state.chapterRead[loc.c.id];save();return loc;
}
function textbookClick(d){
 if(d.visualZoom){zoomVisual(d.visualZoom);return true}
 if(d.chapter&&byId[d.chapter]?.deep){const l=byId[d.chapter];selectedChapters[l.id]=Math.max(0,Math.min(Number(d.index),deepList(l).length-1));render(true);(document.getElementById('textbookTop')||document.getElementById('lectureBody'))?.scrollIntoView({block:'start'});return true}
 if(d.textbookSection){selectedSections[d.textbookSection]=Number(d.sectionIndex);render(true);document.getElementById('textbookSection')?.scrollIntoView({block:'start'});return true}
 if(d.textbookComplete){const loc=tbComplete(d.textbookComplete,true);if(loc)tbNavigate(loc,1);return true}
 if(d.textbookPrev){const loc=tbLocation();if(loc)tbNavigate(loc,-1);return true}
 if(d.slideToggle){openSourceReference.add(d.slideToggle);if(openSourceDeck.has(d.slideToggle))openSourceDeck.delete(d.slideToggle);else openSourceDeck.add(d.slideToggle);render(true);return true}
 if(d.pdfToggle){openSourceReference.add(d.pdfToggle);if(openSourcePDF.has(d.pdfToggle))openSourcePDF.delete(d.pdfToggle);else openSourcePDF.add(d.pdfToggle);render(true);return true}
 return false;
}
function textbookChange(t){if(t.dataset.textbookCheck){tbComplete(t.dataset.textbookCheck,t.checked);render(true);return true}return false}
function textbookToggle(e){const t=e.target;if(t?.dataset?.sourceReference){const id=t.dataset.sourceReference;if(t.open)openSourceReference.add(id);else openSourceReference.delete(id);return}const id=t?.dataset?.sourceDetails;if(!id)return;if(t.open)openSourceText.add(id);else openSourceText.delete(id);}
