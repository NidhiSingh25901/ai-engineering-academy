/* Documentation portal navigation: separate the learning sequence from references and tools. */
const portalIcon=(key)=>{
 const glyphs={home:"<path d='M3 10 12 3l9 7v11h-6v-7H9v7H3z'/>",book:"<path d='M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zM14 7a3 3 0 0 1 3-3h3v14h-3a3 3 0 0 0-3 3'/>",map:"<rect x='3' y='3' width='18' height='18' rx='3'/><path d='m7 8 2 2 4-4M7 15l2 2 4-4M15 9h3M15 16h3'/>",code:"<rect x='3' y='4' width='18' height='16' rx='3'/><path d='m7 9 3 3-3 3m6 0h4'/>",ref:"<path d='M4 4h5v16H4zM9 4h5v16H9zM14 5l4-1 3 15-4 1z'/>",flask:"<path d='M9 3h6m-5 0v7L4.7 19A1.4 1.4 0 0 0 6 21h12a1.4 1.4 0 0 0 1.3-2L14 10V3M7 16h10'/>",spark:"<path d='M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3m0-14-3 3m-8 8-3 3'/><circle cx='12' cy='12' r='3'/>",model:"<circle cx='12' cy='5' r='2.5'/><circle cx='5' cy='18' r='2.5'/><circle cx='19' cy='18' r='2.5'/><path d='m11 7-5 9m7-9 5 9M8 18h8'/>",layers:"<path d='m3 7 9-4 9 4-9 4-9-4zm0 5 9 4 9-4m-18 5 9 4 9-4'/>",search:"<circle cx='10.5' cy='10.5' r='6.5'/><path d='m16 16 5 5'/>",chev:"<path d='m9 6 6 6-6 6'/>",check:"<path d='m5 12 4 4L19 6'/>",moon:"<path d='M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5a9 9 0 1 0 10.7 10.7z'/>",sun:"<circle cx='12' cy='12' r='4'/><path d='M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2'/>",menu:"<path d='M4 6h16M4 12h16M4 18h16'/>"};
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(glyphs[key]||glyphs.book)+'</svg>';
};
let portalGroups={};try{portalGroups=JSON.parse(localStorage.getItem("academy-nav-groups")||"{}")}catch{}
const portalNavGroups=[
 ["references","Reference library","ref",[["atlas","Model atlas"],["compare-models","Compare models"],["frameworks","Frameworks"],["handbook","Deep-dive handbook"],["release-radar","Release radar"],["papers","Research papers"],["podcasts","Podcast study room"]]],
 ["workbenches","Engineering workbench","code",[["framework-workshop","Framework workshop"],["cli-playbook","Coding-agent CLIs"],["skills-library","Skills library"],["code-explorer","Source explorer"],["adlc-lab","ADLC sandbox"],["labs","Labs & downloads"]]],
 ["practice","Practice","flask",[["recall","Recall & interviews"]]]
];
function portalNav(){
 const current=C.find(c=>c.id===route),activePhase=current?.phase||route;
 const primary=[["home","Overview","home"],["catalog","All lessons","book"],["workshop","Build projects","code"],["coverage-map","Competency map","map"]];
 function navLink(id,title,icon){return '<a class="navlink '+(route===id?"active":"")+'" href="#'+esc(id)+'" '+(route===id?'aria-current="page"':'')+'>'+(icon?'<span class="pn-icon">'+portalIcon(icon)+'</span>':'')+'<span>'+esc(title)+'</span></a>'}
 nav.innerHTML='<div class="pn-primary">'+primary.map(x=>navLink(...x)).join("")+'</div><div class="pn-label">CURRICULUM <span>'+P.length+' tracks</span></div><div class="pn-curriculum">'+P.map((p,i)=>{
  let l=C.filter(c=>c.phase===p.id),n=l.filter(c=>isDone(c.id)).length,active=activePhase===p.id;
  return '<div class="pn-track"><a class="phase-toggle '+(active?"active":"")+'" href="#'+esc(p.id)+'" '+(route===p.id?'aria-current="page"':'')+'><span class="pn-num">'+String(i+1).padStart(2,"0")+'</span><span class="pn-track-name">'+esc(p.title)+'</span><b>'+n+'/'+l.length+'</b></a>'+
  (active?'<div class="subnav">'+l.map(c=>'<a href="#'+esc(c.id)+'" class="'+(route===c.id?"active":"")+'" '+(route===c.id?'aria-current="page"':'')+'><span>'+(isDone(c.id)?"✓":String(lessonIndex(c.id)).padStart(2,"0"))+'</span><div>'+esc(c.title)+'</div></a>').join("")+'</div>':'')+'</div>'
 }).join("")+'</div><div class="pn-label pn-resources">RESOURCES</div>'+portalNavGroups.map(([id,name,icon,links])=>{
 let active=links.some(([r])=>route===r)||(id==="references"&&route.startsWith("ref-"))||(id==="workbenches"&&route.startsWith("cli-"));
 return '<details class="pn-group" data-pngroup="'+id+'" '+(active||portalGroups[id]?'open':'')+'><summary><span class="pn-icon">'+portalIcon(icon)+'</span><span>'+esc(name)+'</span><span class="pn-badge">'+links.length+'</span><span class="pn-caret">'+portalIcon("chev")+'</span></summary><div class="pn-group-links">'+links.map(([r,t])=>navLink(r,t)).join("")+'</div></details>'
 }).join("");
 nav.querySelectorAll("[data-pngroup]").forEach(d=>d.addEventListener("toggle",()=>{portalGroups[d.dataset.pngroup]=d.open;try{localStorage.setItem("academy-nav-groups",JSON.stringify(portalGroups))}catch{}}));
}
function portalHome(){
 const next=C.find(c=>!isDone(c.id))||C[0],idx=lessonIndex(next.id),percent=Math.round(state.done.length/C.length*100),p=phaseOf(next.phase);
 const paths=[["llm-full","Inside a language model","Tokens, attention and next-token prediction","model"],["rag-full","From documents to a RAG answer","Retrieval, citations and access control","layers"],["enterprise-adlc-design","Build a production ADLC workflow","Copilot, tests, approvals and evidence","code"]];
 const resources=[["handbook","Reference handbook","23 guides, 144 subtopics","ref"],["compare-models","Model comparison","Compare architectures and features","model"],["cli-playbook","Coding agents","Codex, Copilot, Claude and Cursor/Grok","code"],["release-radar","Release radar","Dated updates with official sources","spark"]];
 view.innerHTML='<div class="portal-kicker"><span class="portal-status">LEARNING WORKSPACE</span><span>Updated Dec 25, 2026</span></div><section class="portal-intro"><div class="portal-intro-copy"><h1>AI Engineering<br>Academy<span>.</span></h1><p>Understand the model. Build the application. Prove it works.</p><div class="portal-metadata"><span><strong>'+C.length+'</strong> lessons</span><span><strong>'+P.length+'</strong> tracks</span><span><strong>7</strong> project milestones</span></div></div><div class="portal-resume"><div class="portal-resume-top"><span>YOUR COURSE PROGRESS</span><span class="portal-percentage">'+percent+'%</span></div><div class="progress portal-progress"><i style="width:'+percent+'%"></i></div><p class="tiny">'+state.done.length+' of '+C.length+' lessons complete</p><div class="portal-next"><span>'+esc(p?.title||"Foundations")+' · Lesson '+idx+'</span><strong>'+esc(next.title)+'</strong></div><a class="primary linkbutton" href="#'+esc(next.id)+'">'+(state.done.length?"Continue learning":"Start learning")+'</a></div></section>'+
 '<section class="portal-section portal-build"><div class="portal-section-heading"><div><h2>Build a real project</h2><p>Apply the theory in one guided repository.</p></div><a href="#workshop">Project workshop</a></div><div class="portal-project"><div class="portal-project-copy"><span class="portal-project-tag"><span>'+portalIcon("code")+'</span> CODE WORKSHOP · LOCAL APP</span><h3>QA Knowledge Assistant</h3><p>Start with Python. Add RAG, a tool loop, an API, durable approvals and evals. Read actual source, change it and rerun the tests.</p><a class="primary linkbutton" href="#build-start">Start the first build</a><a class="portal-textlink" href="#framework-workshop">Compare frameworks</a></div><div class="portal-pipeline" role="img" aria-label="Request, retrieve, validate, run and evaluate"><div><span>01</span>Request <code>POST /ask</code></div><div><span>02</span>Retrieve <code>docs</code></div><div><span>03</span>Validate <code>schema</code></div><div><span>04</span>Evaluate <code>tests</code></div></div></div></section>'+
 '<section class="portal-section"><div class="portal-section-heading"><div><h2>Understand the key systems</h2><p>Three interactive walkthroughs you can explore immediately.</p></div></div><div class="portal-feature-grid">'+paths.map(([id,title,sub,icon])=>'<a href="#'+id+'" class="portal-feature"><span class="portal-feature-icon">'+portalIcon(icon)+'</span><div><strong>'+esc(title)+'</strong><p>'+esc(sub)+'</p><span class="portal-feature-meta">Interactive lesson</span></div></a>').join("")+'</div></section>'+
 '<section class="portal-section"><div class="portal-section-heading"><div><h2>Curriculum</h2><p>Work through each track in order or jump to the skill you need.</p></div><a href="#catalog">All '+C.length+' lessons</a></div><div class="portal-tracklist">'+P.map((p,i)=>{let l=C.filter(x=>x.phase===p.id),n=l.filter(x=>isDone(x.id)).length;return '<a class="portal-trackrow" href="#'+esc(p.id)+'"><span class="portal-tracknum">'+String(i+1).padStart(2,"0")+'</span><div><strong>'+esc(p.title)+'</strong><p>'+esc(p.outcome)+'</p></div><span class="portal-trackcount">'+l.length+' lessons</span><div class="portal-rowprogress"><div class="progress"><i style="width:'+n/l.length*100+'%"></i></div><small>'+n+' / '+l.length+'</small></div><span class="portal-rowchev">'+portalIcon("chev")+'</span></a>'}).join("")+'</div></section>'+
 '<section class="portal-section"><div class="portal-section-heading"><div><h2>Reference & practice</h2><p>Find exact implementation detail when you need it.</p></div></div><div class="portal-resource-grid">'+resources.map(([id,name,sub,icon])=>'<a class="portal-resource" href="#'+id+'"><span class="portal-feature-icon">'+portalIcon(icon)+'</span><div><strong>'+esc(name)+'</strong><p>'+esc(sub)+'</p></div></a>').join("")+'</div><div class="portal-footer-links"><a href="#skills-library">Skills library</a><a href="#code-explorer">Source explorer</a><a href="#labs">Download labs</a><a href="#papers">Research library</a><a href="#recall">Recall & interviews</a></div></section>'+
 '<footer class="portal-footer"><span>AI Engineering Academy · private learning workspace</span><span>Hands-on examples use synthetic data; live API integrations are marked separately.</span></footer>';
}
function portalPhase(p){
 const l=C.filter(c=>c.phase===p.id),n=l.filter(c=>isDone(c.id)).length,next=l.find(c=>!isDone(c.id))||l[0];
 view.innerHTML='<div class="crumb"><a href="#home">Academy</a> / <a href="#catalog">Curriculum</a> / Track '+(P.indexOf(p)+1)+'</div>'+heading('TRACK '+String(P.indexOf(p)+1).padStart(2,"0"),p.title,p.outcome)+'<section class="portal-phase-header"><div><strong>'+l.length+' lessons · '+n+' complete</strong><p>'+esc(p.sub)+'. Complete the lessons, then demonstrate the concepts with a lab.</p><div class="progress"><i style="width:'+n/l.length*100+'%"></i></div></div><a class="primary linkbutton" href="#'+esc(next.id)+'">'+(n?"Continue track":"Start track")+'</a></section><div class="portal-section-heading"><h2>Lessons in this track</h2><span class="tiny">'+l.length+' items</span></div>'+lessonRows(l)+'<div class="portal-bottom-note"><a href="#workshop">Apply your knowledge in the project workshop</a></div>'
}
function portalAfterRender(){
 document.body.classList.toggle("portal-homepage",route==="home");
 const overlay=document.querySelector("#portalOverlay");if(overlay)overlay.hidden=true;
 const old=document.querySelector("#mobileContents");if(old)old.remove();
 if(out.children.length&&out.querySelector("a")){
   const toc=document.createElement("details");toc.id="mobileContents";toc.className="portal-mobile-toc";
   const links=[...out.querySelectorAll("a")];toc.innerHTML='<summary>On this page <span>'+links.length+' sections</span></summary><div>'+links.map((a,i)=>'<button data-mtoc="'+i+'" class="ghost">'+esc(a.textContent)+'</button>').join("")+'</div>';
   let head=view.querySelector(".lead")||view.querySelector("h1");if(head)head.after(toc);
   toc.querySelectorAll("[data-mtoc]").forEach(el=>el.onclick=()=>{links[+el.dataset.mtoc].click();toc.open=false})
 }
 // Reduce long preview lists into a disclosure while retaining every subtopic.
 if(route==="handbook"){view.querySelectorAll(".ref-card ul").forEach(ul=>{let details=document.createElement("details");details.className="portal-cardcontents";let n=ul.children.length;details.innerHTML='<summary>Preview '+n+' subtopics</summary>';ul.before(details);details.appendChild(ul)})}
}
function initPortalSearch(){
 function ranked(q,title,extra){let t=title.toLowerCase(),body=(extra||"").toLowerCase();if(t===q)return 120;if(t.startsWith(q))return 90;if(t.includes(q))return 72;return body.includes(q)?32:0}
 search.oninput=()=>{let q=search.value.trim().toLowerCase();results.hidden=!q;if(!q)return;
 const lessons=C.map(c=>({id:c.id,title:c.title,sub:phaseOf(c.phase).title,score:ranked(q,c.title,c.hook+" "+c.concepts.join(" "))}));
 const guides=books.map(b=>({id:"ref-"+b.id,title:b.title,sub:"Detailed handbook",score:ranked(q,b.title,b.lead+" "+b.sections.map(s=>s[0]).join(" "))}));
 const practice=[...navs.map(([id,t])=>({id,title:t,sub:"Page",score:ranked(q,t,"")})),...wsStages.map(s=>({id:"build-"+s.id,title:s.title,sub:"Guided project",score:ranked(q,s.title,s.goal+" "+s.concepts.join(" "))})),...CLI_TOOLS.map(t=>({id:"cli-"+t.id,title:t.title,sub:"CLI guide",score:ranked(q,t.title,t.binary+" "+t.rules)})),...P.map(p=>({id:p.id,title:p.title,sub:"Learning track",score:ranked(q,p.title,p.outcome)}))];
 const podResults=typeof podcastEntries==="function"?podcastEntries().map(e=>({id:"pod-"+e.id,title:e.title,sub:e.channel,score:ranked(q,e.title,e.guest+" "+e.topic+" "+e.takeaway+" "+e.plain)})):[]; const groups=[["Lessons",lessons,6],["Reference guides",guides,4],["Projects & tools",practice,5],["Podcast knowledge",podResults,5]].map(([label,rows,limit])=>[label,rows.filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,limit)]).filter(g=>g[1].length);
 groups.sort((a,b)=>b[1][0].score-a[1][0].score);
 results.innerHTML=groups.map(([label,rows])=>'<div class="portal-search-group">'+esc(label)+'</div>'+rows.map(x=>'<a href="#'+esc(x.id)+'"><span>'+esc(x.title)+'</span><small>'+esc(x.sub)+'</small></a>').join("")).join("")||'<p class="portal-search-empty">No matches. Try RAG, models, tools or Copilot.</p>'
 };
}
function initPortal(){
 const theme=document.querySelector("#themeToggle");
 let saved="light";try{saved=localStorage.getItem("academy-theme")||"light"}catch{}
 function setTheme(t){document.documentElement.dataset.theme=t;theme.innerHTML=portalIcon(t==="dark"?"sun":"moon");theme.setAttribute("aria-label",t==="dark"?"Switch to light theme":"Switch to dark theme");theme.setAttribute("title",t==="dark"?"Switch to light theme":"Switch to dark theme");try{localStorage.setItem("academy-theme",t)}catch{}}
 setTheme(saved==="dark"?"dark":"light");theme.onclick=()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");
 const hamb=document.querySelector("#hamb"),overlay=document.querySelector("#portalOverlay");hamb.innerHTML=portalIcon("menu");hamb.setAttribute("aria-label","Open navigation");
 const prev=hamb.onclick;hamb.onclick=()=>{prev();overlay.hidden=!document.querySelector("#sidebar").classList.contains("open")};overlay.onclick=()=>{document.querySelector("#sidebar").classList.remove("open");hamb.setAttribute("aria-expanded","false");overlay.hidden=true};
 document.querySelector("#portalSearchIcon").innerHTML=portalIcon("search");initPortalSearch();
 document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();search.focus();search.select()}
  if(e.key==="Escape"){results.hidden=true;search.blur();if(!overlay.hidden)overlay.click()}
 });
 portalAfterRender()
}
