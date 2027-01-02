/* Source-mapped section exercises and assessment bank. All items are original. */
const MASTERY=window.MIMIR_MASTERY||{};
const MASTERY_REFERENCES={
 cloud:[
  {name:'NIST SP 800-145: cloud definition',url:'https://csrc.nist.gov/pubs/sp/800/145/final',kind:'Primary standard',focus:'Five traits, service and deployment distinctions.'},
  {name:'GeeksforGeeks: cloud interview topics',url:'https://www.geeksforgeeks.org/interview-experiences/cloud-computing-interview-questions/',kind:'Interview reference',focus:'Cloud service models, virtualization, networking and operational tradeoffs; Mimir prompts are new.'},
  {name:'Platform engineering migration discussion',url:'https://www.reddit.com/r/devops/comments/1hfgw4b/i_failed_the_last_round_of_a_platform_engineer/',kind:'Community interview discussion',focus:'Legacy migration and follow-up reasoning; not an authoritative technical specification.'}],
 distributed:[
  {name:'Sandpiper: Black-box and Gray-box Strategies for Virtual Machine Migration',url:'https://www.usenix.org/conference/nsdi-07/presentation/black-box-and-gray-box-strategies-virtual-machine-migration',kind:'Original research (NSDI 2007)',focus:'Monitoring, hotspot detection, VM placement and migration.'},
  {name:'GeeksforGeeks: distributed system interview topics',url:'https://www.geeksforgeeks.org/distributed-system-interview-questions/',kind:'Interview reference',focus:'Architectures and fault tolerance.'},
  {name:'GeeksforGeeks: microservices resilience interview topics',url:'https://www.geeksforgeeks.org/system-design/top-microservices-interview-questions/',kind:'Interview reference',focus:'Timeouts, retry behavior, fault tolerance and observability.'}],
 edge:[
  {name:'GeeksforGeeks: fog computing',url:'https://www.geeksforgeeks.org/computer-networks/fog-computing/',kind:'Secondary technical reference',focus:'Fog nodes and distributed computation; taxonomy checked against course material.'},
  {name:'GeeksforGeeks: edge versus fog',url:'https://www.geeksforgeeks.org/software-engineering/difference-between-edge-computing-and-fog-computing/',kind:'Secondary technical reference',focus:'Related architecture comparisons; use course distinctions for exams.'}],
 algorithms:[
  {name:'HackerRank: Insertion Sort – Part 1',url:'https://www.hackerrank.com/challenges/insertionsort1/problem',kind:'Original external challenge',focus:'Trace array mutations and index boundaries; study the in-app variant first.'},
  {name:'HackerRank: Insertion Sort – Part 2',url:'https://www.hackerrank.com/challenges/insertionsort2/problem',kind:'Original external challenge',focus:'Iteration invariants and intermediate steps.'},
  {name:'LeetCode 1011: Capacity to Ship Packages Within D Days',url:'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/description/',kind:'Original external challenge',focus:'First feasible capacity and monotone predicates.'},
  {name:'LeetCode 875: Koko Eating Bananas',url:'https://leetcode.com/problems/koko-eating-bananas/',kind:'Original external challenge',focus:'Monotonicity, ceiling division and integer binary search.'},
  {name:'LeetCode Discuss: binary search on answer',url:'https://leetcode.com/discuss/post/3444552/binary-search-on-answer-template-generic-template/',kind:'Community explanation',focus:'First-feasible pattern; use proof and boundary tests, not blind templates.'},
  {name:'Stack Overflow: midpoint overflow',url:'https://stackoverflow.com/questions/6735259/calculating-mid-in-binary-search/63120905',kind:'Community code discussion',focus:'Integer overflow and safe midpoint.'},
  {name:'Codeforces: The Meeting Place Cannot Be Changed',url:'https://codeforces.com/problemset/problem/782/B',kind:'Course problem',focus:'Feasible interval intersection and real-valued binary search.'}]
};
const DRILL_BY={};
for(const l of window.MIMIR.lessons.filter(l=>l.week===1&&l.deep)){
 const references=MASTERY_REFERENCES[l.course]||[];
 l.code.push(...(window.MIMIR_LABS?.[l.course]||[]));
 for(const r of references)tbAddResource(l,r);
 for(const c of deepList(l).filter(c=>c.book)){
  for(const s of c.book.sections){
   const d=MASTERY[s.id];if(!d)continue;
   s.mastery=d;
   for(const q of d.quiz){q.topic=s.title+' · Section practice';l.quiz.push(q);}
   for(const a of d.drills){a.title=s.title;a.chapter=c.id;DRILL_BY[a.id]=a;l.tasks.push(a);}
   for(const i of d.interviews){const ref=l.course==='distributed'&&c.id.endsWith('ch3')?references[0]:l.course==='algorithms'?(c.id.includes('bridge-')?references[4]:references[0]):l.course==='cloud'?references[1]:references[0];i.source={name:ref.name,url:ref.url};l.interviews.push(i);}
  }
 }
}
const drillDraft={},drillFeedback={},masteryOpen=new Set();
function masteryToggle(e){const t=e.target,id=t?.dataset?.masteryGroup;if(id){if(t.open)masteryOpen.add(id);else masteryOpen.delete(id)}}
function drillGrade(a,value){
 if(a.kind==='number')return typeof value==='string'&&value.trim()!==''&&Number.isFinite(Number(value))&&Math.abs(Number(value)-a.answer)<=a.tolerance+1e-10;
 if(!Array.isArray(value)||value.length!==a.answer.length||new Set(value).size!==value.length)return false;
 return a.kind==='order'?value.every((v,i)=>v===a.answer[i]):value.every(v=>a.answer.includes(v));
}
function drillSolution(a){return a.kind==='number'?String(a.answer):a.answer.map(i=>a.options[i]).join(a.kind==='order'?' → ':', ')}
function drillCard(a){
 const id=a.id,val=drillDraft[id]??(a.kind==='number'?'':[]),feedback=drillFeedback[id],done=!!state.tasks[id],label={number:'Calculation / code trace',multi:'Select all that apply',order:'Arrange the steps'}[a.kind];
 let controls;
 if(a.kind==='number')controls='<label for="drill-'+id+'" class="small muted">Enter your numerical answer</label><input class="drill-number" type="number" step="any" inputmode="decimal" id="drill-'+id+'" data-drill-input="'+id+'" value="'+esc(val)+'" placeholder="Your answer">';
 else controls='<div class="options" role="group" aria-label="'+label+'">'+a.options.map((opt,i)=>{let j=val.indexOf(i);return '<button type="button" class="option '+(j>=0?'drill-selected':'')+'" data-drill-pick="'+id+'" data-choice="'+i+'" aria-pressed="'+(j>=0)+'"><span class="letter">'+(j>=0?(a.kind==='order'?j+1:'✓'):'○')+'</span><span>'+esc(opt)+'</span></button>'}).join('')+'</div>'+(a.kind==='order'?'<p class="small muted">Tap steps in the correct order. Tap a selected step again to remove it.</p>':'<p class="small muted">Select every correct option, then check.</p>');
 return '<article class="exercise-card mastery-drill" id="'+id+'"><div class="row-between"><div class="question-number">'+label+'</div>'+(done?'<span class="pill">✓ Passed</span>':'')+'</div><h3>'+esc(a.prompt)+'</h3>'+controls+'<div class="actions"><button class="btn" data-drill-check="'+id+'">Check answer</button><button class="btn secondary" data-drill-clear="'+id+'">Clear / retry</button><button class="btn ghost" data-drill-reveal="'+id+'">Show solution</button></div>'+(feedback!==undefined?'<div role="status" class="feedback '+(feedback===true?'':'incorrect')+'"><strong>'+(feedback===true?'Correct!':feedback==='reveal'?'Worked solution':'Not quite. Try again.')+'</strong>'+(feedback===true||feedback==='reveal'?'<p><b>'+esc(drillSolution(a))+'</b></p><p>'+esc(a.explanation)+'</p>':'<p>Revisit the reasoning above, or reveal the worked solution.</p>')+'</div>':'')+'</article>';
}
function sectionMastery(l,s){
 const d=s.mastery;if(!d)return '';
 const answered=d.quiz.filter(q=>has(state.answers,q.id)).length,done=d.drills.filter(a=>state.tasks[a.id]).length;
 return '<section class="mastery-section" aria-label="Section mastery practice"><div class="row-between"><h3>Practice what you just learned</h3><span class="pill">'+(answered+done)+'/'+(d.quiz.length+d.drills.length)+' attempted/passed</span></div><p class="small muted">Answer without notes; read the explanation and retry if needed. Everything below is an original exercise matched to this section.</p>'+d.quiz.map((q,i)=>questionCard(l,q,i)).join('')+d.drills.map(drillCard).join('')+(d.interviews.length?'<details class="mastery-oral" data-mastery-group="'+s.id+'" '+(masteryOpen.has(s.id)?'open':'')+'><summary>Interview rehearsal · explain aloud</summary>'+d.interviews.map((q,i)=>interviewCard(l,q,i)).join('')+'</details>':'')+'</section>';
}
function masteryClick(d){
 let id=d.drillPick||d.drillCheck||d.drillClear||d.drillReveal;
 if(id&&DRILL_BY[id]){
  const a=DRILL_BY[id];masteryOpen.add(a.chapter);
  if(d.drillPick){let val=drillDraft[id]||[],j=Number(d.choice);drillDraft[id]=val.includes(j)?val.filter(x=>x!==j):[...val,j];delete drillFeedback[id];}
  else if(d.drillClear){delete drillDraft[id];delete drillFeedback[id];}
  else if(d.drillReveal){drillFeedback[id]='reveal';}
  else {const val=a.kind==='number'?(document.getElementById('drill-'+id)?.value??drillDraft[id]):drillDraft[id];drillDraft[id]=val;const correct=drillGrade(a,val);drillFeedback[id]=correct;if(correct){state.tasks[id]=true;save();}}
  render(true);return true;
 }
 if(d.masteryJump){const loc=tbLocate(d.masteryJump);if(loc){selectedChapters[loc.l.id]=loc.chapterIdx;selectedSections[loc.c.id]=loc.si;if(location.hash===link(loc.l,'read')){render();document.getElementById('textbookSection')?.scrollIntoView({block:'start'})}else location.hash=link(loc.l,'read');}return true}
 return false;
}
function masteryInput(t){if(t.dataset.drillInput){drillDraft[t.dataset.drillInput]=t.value;return true}return false}
function lectureTestButton(c){return '<button class="btn secondary" data-exam-lecture="'+c.id+'">Take lecture test →</button>';}
function masteryPractice(l){return deepList(l).filter(c=>c.book).map(c=>'<details class="mastery-group" data-mastery-group="'+c.id+'" '+(masteryOpen.has(c.id)?'open':'')+'><summary>'+esc(c.title)+' · '+c.book.sections.reduce((n,s)=>n+(s.mastery?.drills.length||0),0)+' graded activities</summary>'+c.book.sections.flatMap(s=>s.mastery?.drills||[]).map(drillCard).join('')+'</details>').join('')}
const previousMasteryAudit=week1SourceAudit;
week1SourceAudit=function(l){
 let base=previousMasteryAudit(l);if(l.week!==1||!l.deep)return base;
 const cs=deepList(l).filter(c=>c.book);
 return base+'<section class="coverage-box"><h3>Week 1 practice-to-source coverage</h3><p>Every consolidated reading section now includes original questions and at least one automatically graded exercise. The table maps practice to the archived lecture PDF pages or caption segment. Original slides and captions remain available for verification; this is a coverage map, not a claim that the January 2027 lecture release or every spoken detail has been independently reproduced.</p><div class="table-scroll"><table class="lecture-table"><thead><tr><th>Reading section</th><th>Source segment</th><th>MCQ / practical</th></tr></thead><tbody>'+cs.flatMap(c=>c.book.sections.map(s=>'<tr><td><button class="btn ghost" data-mastery-jump="'+s.id+'">'+esc(s.title)+'</button></td><td>'+esc(c.book.source?.kind==='captions'?s.pages[0]?.label:'PDF pp. '+s.range.join('–'))+'</td><td>'+s.mastery.quiz.length+' / '+s.mastery.drills.length+'</td></tr>')).join('')+'</tbody></table></div></section>';
};
