/* Study-first navigation and a small, explanatory request trace. */
const studioSections = [
 {id:'learn',title:'Learn',href:'catalog'},
 {id:'build',title:'Build',href:'workshop'},
 {id:'reference',title:'Reference',href:'handbook'},
 {id:'practice',title:'Practice',href:'recall'}
];
const studioBuild=[['workshop','Project workshop'],['framework-workshop','Framework implementations'],['code-explorer','Source code'],['cli-playbook','Coding agent CLIs'],['skills-library','Reusable skills'],['adlc-lab','ADLC sandbox'],['labs','Labs & downloads']];
const studioReference=[['handbook','Engineering handbook'],['atlas','Models & companies'],['compare-models','Compare models'],['frameworks','Frameworks'],['release-radar','Release radar'],['papers','Research papers'],['podcasts','Podcast knowledge library']];
const studioPractice=[['recall','Active recall & interviews'],['coverage-map','Competency map']];
function studioArea(){
 if(route==='home')return 'home';
 if(studioBuild.some(x=>x[0]===route)||route.startsWith('build-')||route.startsWith('cli-'))return 'build';
 if(studioReference.some(x=>x[0]===route)||route.startsWith('ref-')||route.startsWith('pod-'))return 'reference';
 if(studioPractice.some(x=>x[0]===route))return 'practice';
 return 'learn';
}
function studioLink(id,title,cls='navlink'){
 return '<a href="#'+esc(id)+'" class="'+cls+(route===id?' active':'')+'" '+(route===id?'aria-current="page"':'')+'>'+esc(title)+'</a>';
}
portalNav=function(){
 const area=studioArea(),c=C.find(x=>x.id===route),pId=c?.phase||route;
 document.body.dataset.area=area;
 const bar=document.querySelector('#studioTabs');
 bar.innerHTML=studioSections.map(s=>'<a href="#'+s.href+'" class="'+(area===s.id?'current':'')+'" '+(area===s.id?'aria-current="page"':'')+'>'+s.title+'</a>').join('');
 let content='';
 if(area==='home'||area==='learn'){
  content=studioLink('catalog','Course map')+'<div class="studio-nav-label">Learning path</div>'+P.map((p,i)=>{
   const ls=C.filter(c=>c.phase===p.id),n=ls.filter(c=>isDone(c.id)).length,active=pId===p.id;
   return '<div class="study-track"><a href="#'+esc(p.id)+'" class="phase-toggle '+(active?'active':'')+'"><span class="track-index">'+String(i+1).padStart(2,'0')+'</span><span class="pn-track-name">'+esc(p.title)+'</span><span class="track-count">'+n+'/'+ls.length+'</span></a>'+(active?'<div class="subnav">'+ls.map(l=>'<a href="#'+esc(l.id)+'" class="'+(route===l.id?'active':'')+'" '+(route===l.id?'aria-current="page"':'')+'><span>'+(isDone(l.id)?'✓':String(lessonIndex(l.id)).padStart(2,'0'))+'</span><div>'+esc(l.title)+'</div></a>').join('')+'</div>':'')+'</div>';
  }).join('')+'<div class="studio-nav-label">Interactive walkthroughs</div>'+[['llm-full','Inside a language model'],['rag-full','RAG end to end']].map(x=>studioLink(...x)).join('');
 }else{
  const list=area==='build'?studioBuild:area==='reference'?studioReference:studioPractice;
  content='<div class="studio-nav-label">'+studioSections.find(s=>s.id===area).title+'</div>'+list.map(x=>studioLink(...x)).join('');
  if(area==='build'&&(route==='workshop'||route.startsWith('build-')))content+='<div class="studio-nav-label">Project milestones</div>'+wsStages.map(s=>studioLink('build-'+s.id,s.title)).join('');
  if(area==='build'&&(route==='cli-playbook'||route.startsWith('cli-')))content+='<div class="studio-nav-label">CLI guides</div>'+CLI_TOOLS.map(t=>studioLink('cli-'+t.id,t.title)).join('');
  if(area==='reference'&&route.startsWith('ref-'))content+='<div class="studio-nav-label">Handbook chapters</div>'+books.map(b=>studioLink('ref-'+b.id,b.title)).join('');
 }
 nav.innerHTML=content+'<div class="studio-nav-label">Your workspace</div>'+studioLink('home','Overview')+studioLink('coverage-map','Skills & progress');
};
const studioTrace=[
 ['Request','A user asks: “How many days of leave can I carry forward?”','POST /ask','Input','The API receives the question and verifies the caller.','build-api'],
 ['Retrieve','Find the policy paragraphs the caller is allowed to read.','retrieve(query, role)','Context','Retrieve only relevant, authorized passages.','rag-full'],
 ['Generate','Send the question and retrieved evidence to the model.','model.generate(context)','Response','The model produces text conditioned on context.','llm-full'],
 ['Evaluate','Check that the response actually follows the cited policy.','assert_grounded(answer)','Evidence','If the answer lacks supporting evidence, reject it.','build-eval']
];
portalHome=function(){
 const next=C.find(c=>!isDone(c.id))||C[0],idx=lessonIndex(next.id),pct=Math.round(state.done.length/C.length*100),p=phaseOf(next.phase);
 const curriculum=P.map((p,i)=>{
  const ls=C.filter(c=>c.phase===p.id),n=ls.filter(c=>isDone(c.id)).length;
  return '<a class="studio-track-row" href="#'+esc(p.id)+'"><span class="studio-seq">'+String(i+1).padStart(2,'0')+'</span><div><h3>'+esc(p.title)+'</h3><p>'+esc(p.outcome)+'</p></div><span class="studio-track-meta">'+ls.length+' lessons'+(n?' · '+n+' done':'')+'</span><span class="studio-chevron">'+portalIcon('chev')+'</span></a>';
 }).join('');
 view.innerHTML='<div class="studio-home"><section class="studio-hero"><div class="studio-lead"><p class="studio-edition">Your applied AI engineering course</p><h1>From first prompt<br class="studio-break"> to production.</h1><p class="studio-subtitle">Learn how models work, build real AI applications, and evaluate them before releasing anything.</p><div class="studio-learning-next"><span class="studio-small">'+(state.done.length?'Next lesson':'Begin here')+' / '+esc(p.title)+'</span><h2>'+esc(next.title)+'</h2><div class="studio-actions"><a class="primary linkbutton" href="#'+esc(next.id)+'">'+(state.done.length?'Continue lesson':'Start lesson one')+'</a><a href="#catalog" class="studio-secondary">Course map</a></div></div></div><div class="studio-trace" aria-label="Illustrative request trace"><div class="studio-trace-heading"><span class="trace-title">Anatomy of an AI request</span><span class="trace-type">Interactive example</span></div><div class="trace-rail" role="group" aria-label="Request stages">'+studioTrace.map((s,i)=>'<button type="button" data-trace="'+i+'" aria-pressed="'+(i===0)+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+s[0]+'</button>').join('')+'</div><div id="traceDetail" aria-live="polite"></div><div class="trace-footer"><span>Illustrative trace, not a live model call</span><button class="trace-next" type="button">Next step</button></div></div></section><div class="studio-statline"><span><b>'+C.length+'</b> lessons</span><span><b>'+P.length+'</b> learning tracks</span><span><b>7</b> project milestones</span><div class="studio-home-progress"><span>'+state.done.length+' of '+C.length+' completed</span><div class="progress"><i style="width:'+pct+'%"></i></div></div></div>'+
 '<section class="studio-course"><div class="studio-section-title"><div><h2>Learning path</h2><p>Study in order. Each track adds a new engineering capability.</p></div><a href="#catalog">Browse every lesson</a></div><div class="studio-track-grid">'+curriculum+'</div></section>'+
 '<section class="studio-field"><div class="studio-project-panel"><div class="studio-project-content"><span class="studio-edition">Guided project</span><h2>Build a QA knowledge assistant.</h2><p>One Python repository, seven milestones. Add retrieval, tools, an API, workflow approvals, evals and serving checks.</p><a href="#build-start" class="primary linkbutton">Open the first build</a><a class="studio-secondary" href="#workshop">All project steps</a></div><div class="studio-project-art" aria-hidden="true"><div class="project-terminal-top"><i></i><i></i><i></i><span>project-workshop/</span></div><pre><code><span class="term-command">python</span> -m unittest test_workshop\n\n<span class="term-ok">✓</span>  Retrieve authorized documents\n<span class="term-ok">✓</span>  Validate structured output\n<span class="term-ok">✓</span>  Preserve approval context\n<span class="term-ok">✓</span>  Reject unsupported answers\n\n<span class="term-dim"># Learn the code behind each check.</span></code></pre></div></div></section>'+
 '<section class="studio-reference"><div class="studio-section-title"><div><h2>Reference and practice</h2><p>Use these when you need a deeper explanation or a different implementation.</p></div></div><div class="studio-resource-list">'+[['handbook','Engineering handbook','23 guides, 144 detailed subtopics'],['compare-models','Model comparison','Architecture, capabilities and tradeoffs'],['framework-workshop','Framework workshop','Implement the same system in different frameworks'],['cli-playbook','Coding agents','Codex, Claude, Copilot and Cursor/Grok Build'],['release-radar','Release radar','Source-linked ecosystem and model updates'],['podcasts','Podcast knowledge library','AI research, model builders, inference and agent engineering'],['recall','Interview practice','Recall concepts and test your understanding']].map(([id,t,d])=>'<a href="#'+id+'"><strong>'+esc(t)+'</strong><span>'+esc(d)+'</span>'+portalIcon('chev')+'</a>').join('')+'</div></section><footer class="studio-footer">AI Engineering Academy <span>Private learning workspace · examples use synthetic data unless otherwise noted.</span></footer></div>';
 let step=0;function draw(){let s=studioTrace[step];view.querySelectorAll('[data-trace]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)));view.querySelector('#traceDetail').innerHTML='<div class="trace-event"><span>'+esc(s[3])+'</span><p>'+esc(s[1])+'</p></div><code class="trace-code">'+esc(s[2])+'</code><p class="trace-explain">'+esc(s[4])+'</p><a href="#'+s[5]+'">Explore this concept</a>';view.querySelector('.trace-next').textContent=step===3?'Start again':'Next step';}
 view.querySelectorAll('[data-trace]').forEach(b=>b.onclick=()=>{step=+b.dataset.trace;draw()});view.querySelector('.trace-next').onclick=()=>{step=(step+1)%studioTrace.length;draw()};draw();
};
const previousPortalAfterRender=portalAfterRender;
portalAfterRender=function(){
 previousPortalAfterRender();
 document.body.dataset.area=studioArea();
 // Keep lesson opening informational, not a row of decorative pills.
 if(C.some(c=>c.id===route)){
  const badges=[...view.children].filter(n=>n.classList.contains('badge'));
  badges.forEach(b=>b.remove());
  const single=view.querySelector(':scope > .eyebrow'); if(single&&view.querySelector('.crumb'))single.remove();
 }
};
