/* Source-integrated study reader. No dependencies, no remote PDF or source-text requests. */
const TEXTBOOK=window.MIMIR_TEXTBOOK||{};
const TB_COURSES={
 cloud:{kind:'Complete archived English source · 5 lectures',coverage:'All five archived lectures are now backed by the official English course book: complete page-wise source text, local PDFs including the slides, and newly written textbook teaching sections. This is the archived source, not a claim about later release changes.',minutes:300},
 distributed:{kind:'Complete archived English source · 3 lectures',coverage:'All three archived lecture PDFs have been recovered, including transcript text and slide figures. The reading includes every extracted source page, with independent explanations and integrated activities. Original source text and slide images remain accessible inside each chapter.',minutes:275},
 edge:{kind:'Expanded independent textbook · 4 lectures · original source gap',coverage:'All four archived lecture titles are verified. The original lecture PDFs/transcripts are not yet accessible; the independent textbook sections and activities intentionally cover the technical topics in depth, but cannot certify exact lecturer wording, figures, or complete spoken coverage.',minutes:175},
 algorithms:{kind:'Complete archived English source · 5 lectures + 3 supplemental',coverage:'The official English course book supplied by the learner matches the official file checksum. Five archived first-group lectures are included in full, plus three separately identified archived Week 2 lectures supporting the January sorting/searching syllabus. The original PDF graphics and full extracted source are local to Mimir.',minutes:360}
};
function updateTextbookData(){
 for(const l of window.MIMIR.lessons){
  if(l.week!==1||!l.deep)continue;
  const d=l.deep,info=TB_COURSES[l.course];
  d.kind=info.kind;d.coverage=info.coverage;l.minutes=info.minutes;
  for(const c of d.chapters){
   c.book=TEXTBOOK[c.id];if(c.book?.source)c.status='Archived NPTEL source PDF and complete extracted text';else if(c.book)c.status='Independent textbook chapter · official source unavailable';
  }
  if(l.course==='algorithms'){
   const extra=[1,2,3].map((i)=>{let id='algorithms-01-bridge-'+i,b=TEXTBOOK[id];return {id,title:'Supplemental '+(i+4)+' — '+b.source.title,body:'A supplemental archived Week 2 lecture supporting the January 2027 sorting/searching syllabus. Read the full chapter and source text in the sections above.',status:'Archived Week 2 · syllabus bridge',duration:null,official:'https://www.neeldhara.com/materials/cpnotes/w02/',book:b}});
   d.extras=[...extra,...d.extras.map(c=>({...c,title:c.id==='algorithms-01-bridge'?'Sorting and searching bridge — quick cross-lecture reference':c.title}))];
  }
  for(const c of [...d.chapters,...d.extras]){
   if(!c.book?.source)continue;
   const src=c.book.source,resource={name:c.title+' — local original PDF',kind:'Official NPTEL source · local PDF',url:src.pdf,focus:src.author+' · '+src.pageCount+' pages · CC BY-NC-SA; original source in coverage register.'};
   if(!l.sources.some(x=>x.url===resource.url))l.sources.push(resource);
   if(!window.MIMIR.resources.some(x=>x.url===resource.url))window.MIMIR.resources.push(resource);
  }
  // Previous original explanations remain available. Update old source-gap descriptions in recaps only.
  if(l.course==='cloud')d.extras.forEach(c=>{c.body=c.body.replace(/individual English PDFs\/PPTs were not accessible\./g,'The complete English lecture book has since been recovered and separated into local lecture PDFs.');});
  if(l.course==='algorithms')d.extras.forEach(c=>{c.body=c.body.replace(/This document summarizes the instructor's material with original worked examples and implementations; it does not reproduce the transcript verbatim\./g,'This recap is independent teaching. The archived official source text and PDFs now appear in the corresponding textbook sections.');});
 }
}
updateTextbookData();
const legacyReading=week1Reading,legacySourceAudit=week1SourceAudit;
const selectedSections={};
const openSourcePDF=new Set();
const hideSourceText=new Set();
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
 if(!src)return '<div class="coverage-box source-missing"><strong>Original-source gap</strong><p>This is an independently written textbook section. The archive lecture is linked in Sources, but its PDF/transcript has not been recovered. Exact spoken wording and slide material are not represented as verified.</p></div>';
 const pdf=esc(src.pdf),p=s.range[0],count=s.pages.reduce((n,p)=>n+p.text.split(/\s+/).filter(Boolean).length,0);
 let isOpen=!hideSourceText.has(s.id);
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
 return '<div class="article textbook-reader"><div class="row-between"><h2>Week 1 textbook</h2><span class="pill">'+stat.done+'/'+stat.total+' sections read</span></div><div class="coverage-box"><strong>'+esc(d.kind)+'</strong><p>'+esc(d.coverage)+'</p><p class="small"><a href="sources/week1/README.md" target="_blank" rel="noopener noreferrer">Source vault & attribution ↗</a> · '+outLink(d.assignment,'Official assignments')+'</p></div><details class="lecture-selector" open><summary>Choose lecture</summary><div class="chapter-select" role="group" aria-label="Choose a lecture">'+chapterButtons+'</div></details><div class="textbook-chapter" id="textbookTop"><div class="lecture-heading"><div class="small muted">'+esc(c.status||'Textbook chapter')+(c.duration?' · '+esc(c.duration):'')+'</div><h2>'+esc(c.title)+'</h2><div class="meter-line">'+bar(percent(lectureDone,book.sections.length))+'<span class="small muted">'+lectureDone+'/'+book.sections.length+' sections</span></div>'+(book.source?'<p class="small muted">'+book.source.pageCount+' PDF pages · '+book.source.wordCount.toLocaleString()+' words of original source text · '+esc(book.source.author)+'</p>':'<p class="small muted">Original topic-mapped teaching only; official source pending.</p>')+'</div><div class="section-outline" role="group" aria-label="Sections in this lecture">'+secButtons+'</div><section class="textbook-section" id="textbookSection"><div class="eyebrow">Section '+(si+1)+' of '+book.sections.length+'</div><h2>'+esc(s.title)+'</h2><p class="small muted">Mimir textbook explanation · independent teaching</p>'+markdown(s.body)+textbookSourceBlock(c,s)+exerciseInline(l,c,si)+'<article class="checkpoint"><div class="small-tag">Active learning checkpoint</div><h3>Pause and reason</h3><p>'+esc(s.question)+'</p><details><summary>Reveal worked answer</summary><p>'+esc(s.answer)+'</p></details><p class="small muted">Try to explain the result before revealing the answer. The source material above remains available for review.</p></article></section><div class="panel-bottom textbook-actions"><button class="btn secondary" data-textbook-prev="'+c.id+'" '+(si===0&&chapterIdx===0?'disabled':'')+'>← Previous section</button><button class="btn" data-textbook-complete="'+s.id+'">'+(hasDone?'Continue →':'Mark section complete & continue →')+'</button></div><div class="actions"><label class="read-check"><input type="checkbox" data-textbook-check="'+s.id+'" '+(hasDone?'checked':'')+'> Section complete</label></div></div><details class="quick-review"><summary>Additional chapter reference notes — earlier study explanations retained</summary>'+markdown(c.body||'')+'</details><label class="small" for="notes-'+l.id+'"><strong>Personal notes / unresolved questions</strong></label><textarea class="scratch" id="notes-'+l.id+'" data-note="'+l.id+'" placeholder="Capture an explanation, exact lecture phrase, or question…">'+esc(state.notes[l.id]||'')+'</textarea><div class="panel-bottom"><label class="read-check"><input type="checkbox" data-read="'+l.id+'" '+(state.read[l.id]?'checked':'')+'> Module reading complete</label><button class="btn secondary" data-read-next="'+l.id+'">Mark module read & start quiz →</button></div></div>';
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
 return '<div class="coverage-box"><h3>Source coverage register · archived materials</h3><p>'+esc(d.coverage)+'</p><div class="table-scroll"><table class="lecture-table"><thead><tr><th>Lecture</th><th>Source coverage</th><th>Local materials</th></tr></thead><tbody>'+cs.map(c=>'<tr><td>'+esc(c.title)+'</td><td>'+esc(c.book.source?(c.book.source.pageCount+' PDF pages · '+c.book.source.wordCount.toLocaleString()+' extracted words'):'Original PDFs/transcript pending; original teaching only')+'</td><td>'+(c.book.source?'<a href="'+esc(c.book.source.pdf)+'" target="_blank" rel="noopener noreferrer">Local PDF ↗</a> · '+outLink(c.book.source.sourceUrl,'Official original'):outLink(c.official,'Archived lecture'))+'</td></tr>').join('')+'</tbody></table></div><p><a href="sources/week1/README.md" target="_blank" rel="noopener noreferrer">Source manifest</a> · <a href="sources/week1/transcripts/'+(l.course==='edge'?'':esc(l.course)+'.json')+'" '+(l.course==='edge'?'hidden':'')+' target="_blank" rel="noopener noreferrer">Complete page-wise source text JSON</a></p><p class="small">Source authors and NPTEL CC BY-NC-SA attribution are retained. PDFs have been split/recompressed; the extracted text can omit image-only slide labels, so use the local PDF viewer for figures. Current January 2027 release changes remain unverified.</p><p><strong>Official assignments:</strong> '+outLink(d.assignment,'Open Week 1 assignment list')+'. Actual assignment/PYQ content has not been verified; our quiz and mock questions remain original.</p></div>';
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
 if(d.chapter&&byId[d.chapter]?.deep){const l=byId[d.chapter];selectedChapters[l.id]=Math.max(0,Math.min(Number(d.index),deepList(l).length-1));render(true);(document.getElementById('textbookTop')||document.getElementById('lectureBody'))?.scrollIntoView({block:'start'});return true}
 if(d.textbookSection){selectedSections[d.textbookSection]=Number(d.sectionIndex);render(true);document.getElementById('textbookSection')?.scrollIntoView({block:'start'});return true}
 if(d.textbookComplete){const loc=tbComplete(d.textbookComplete,true);if(loc)tbNavigate(loc,1);return true}
 if(d.textbookPrev){const loc=tbLocation();if(loc)tbNavigate(loc,-1);return true}
 if(d.pdfToggle){if(openSourcePDF.has(d.pdfToggle))openSourcePDF.delete(d.pdfToggle);else openSourcePDF.add(d.pdfToggle);render(true);return true}
 return false;
}
function textbookChange(t){if(t.dataset.textbookCheck){tbComplete(t.dataset.textbookCheck,t.checked);render(true);return true}return false}
function textbookToggle(e){const id=e.target?.dataset?.sourceDetails;if(!id)return;if(e.target.open)hideSourceText.delete(id);else hideSourceText.add(id);}
