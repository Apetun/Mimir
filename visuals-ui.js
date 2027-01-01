/* Inline source figures and original explanatory figures. No third-party runtime. */
const VISUALS=window.MIMIR_VISUALS||{sections:{},coverage:{},figureCount:0};
const visualBundles=new Map();
const figureById=new Map(Object.values(VISUALS.sections).flat().map(f=>[f.id,f]));
function visualFigure(f){
 const badge=f.kind==='source-slide'?'Original course slide':f.kind==='source-frame'?'Original lecture frame':'Teaching diagram';
 const src=window.MIMIR_VISUAL_ASSETS?.[f.id];
 return '<figure class="inline-figure" data-figure-chapter="'+esc(f.chapter)+'"><div class="figure-kind">'+badge+'</div><button class="figure-image" type="button" data-visual-zoom="'+esc(f.id)+'" aria-label="Enlarge '+esc(f.title)+'" '+(src?'':'disabled')+'><img data-mimir-figure="'+esc(f.id)+'" '+(src?'src="'+src+'" ':'')+'width="'+f.width+'" height="'+f.height+'" alt="'+esc(f.title+' — '+f.caption)+'" decoding="async" /></button><figcaption><strong>'+esc(f.title)+'</strong><p>'+esc(f.caption)+'</p><div class="figure-credit">'+esc(f.source)+(f.sourceUrl?' · <a href="'+esc(f.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Open original source</a>':'')+'<span data-figure-load="'+esc(f.id)+'">'+(src?'':' · Loading figure…')+'</span></div></figcaption></figure>';
}
function illustratedMarkdown(s){
 const figs=VISUALS.sections[s.id]||[];
 if(!figs.length)return markdown(s.body);
 let out='',offset=0,i=0;
 while(i<figs.length){
  const f=figs[i],at=s.body.indexOf(f.anchor);
  if(at<0){i++;continue}
  const end=at+f.anchor.length;
  out+=markdown(s.body.slice(offset,end));
  while(i<figs.length&&figs[i].anchor===f.anchor)out+=visualFigure(figs[i++]);
  offset=end;
 }
 out+=markdown(s.body.slice(offset));
 return out;
}
function hydrationScope(){return document.getElementById('content')}
function hydrateVisualFigures(){
 const scope=hydrationScope();if(!scope)return;
 scope.querySelectorAll('img[data-mimir-figure]').forEach(img=>{
  const id=img.dataset.mimirFigure,src=window.MIMIR_VISUAL_ASSETS?.[id];if(!src)return;
  if(img.getAttribute('src')!==src)img.setAttribute('src',src);
  const button=img.closest('button');if(button)button.disabled=false;
  const load=scope.querySelector('[data-figure-load="'+id+'"]');if(load)load.textContent='';
 });
}
function loadVisualFigures(){
 const scope=hydrationScope();if(!scope)return;hydrateVisualFigures();
 const chapters=new Set(Array.from(scope.querySelectorAll('[data-figure-chapter]'),el=>el.dataset.figureChapter));
 chapters.forEach(ch=>{
  if(visualBundles.has(ch)||!document.createElement)return;
  const all=(Object.values(VISUALS.sections).flat()).filter(f=>f.chapter===ch);
  if(all.every(f=>window.MIMIR_VISUAL_ASSETS?.[f.id]))return;
  const script=document.createElement('script');script.src='visuals/'+encodeURIComponent(ch)+'.js?v=20270101illustrated';script.async=true;visualBundles.set(ch,script);
  script.onload=hydrateVisualFigures;
  script.onerror=()=>{visualBundles.delete(ch);script.remove();all.forEach(f=>{let label=scope.querySelector('[data-figure-load="'+f.id+'"]');if(label)label.textContent=' · Figure could not load. Reload the page to retry.'})};
  document.head.appendChild(script);
 });
}
function zoomVisual(id){
 const f=figureById.get(id),src=window.MIMIR_VISUAL_ASSETS?.[id];if(!f||!src)return;
 const dialog=document.getElementById('figureDialog');if(!dialog)return;
 dialog.querySelector('img').src=src;dialog.querySelector('img').alt=f.title+' — '+f.caption;
 dialog.querySelector('.figure-dialog-title').textContent=f.title;
 dialog.querySelector('.figure-dialog-caption').textContent=f.caption;
 const image=dialog.querySelector('.figure-dialog-image'),size=dialog.querySelector('#figureSize');if(image&&size){image.classList.remove('actual');size.textContent='Actual size';size.onclick=()=>{const yes=image.classList.toggle('actual');size.textContent=yes?'Fit to window':'Actual size';};}if(!dialog.open)dialog.showModal();
}
function visualCoveragePanel(l){
 const fs=Object.entries(VISUALS.sections).filter(([sid])=>sid.startsWith(l.course+'-')).flatMap(([,items])=>items);
 const rows=VISUALS.coverage[l.course]||[];
 const actual=fs.filter(f=>f.kind!=='original').length;
 return '<section class="coverage-box visual-coverage"><h3>Illustration coverage</h3><p><strong>'+fs.length+' inline figures</strong> · '+actual+' archived figures/frames · '+(fs.length-actual)+' original teaching diagrams. '+(l.course==='edge'?'The exact standalone slide deck was not recovered; figures here are Mimir reconstructions grounded in the archived lecture captions.':'Source figures keep their lecture/source attribution; additional drawings are explicitly identified.')+'</p><p><a href="sources/week1/VISUAL-COVERAGE.md" target="_blank" rel="noopener noreferrer">Open the complete visual-source register</a></p>'+(rows.length?'<details><summary>Slide-to-section crosswalk ('+rows.length+' slides)</summary><p class="small">Every archived standalone slide is topic-mapped; the register distinguishes inline originals from material retained in the deck. This is not a guarantee of word-for-word coverage.</p><div class="table-scroll"><table class="lecture-table"><thead><tr><th>Page</th><th>Slide</th><th>Lesson section</th><th>Disposition</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><a href="sources/week1/slides/'+esc(l.course)+'-week1.pdf#page='+r.slide+'" target="_blank" rel="noopener noreferrer">'+r.slide+'</a></td><td>'+esc(r.title)+'</td><td>'+esc(r.lesson)+'</td><td>'+esc(r.status)+'</td></tr>').join('')+'</tbody></table></div></details>':'')+'</section>';
}
