/* Podcast study library. Episode claims and original learning explanations are explicitly separated. */
const podTopics=[
 ['Agents','How do agents execute and recover?','model'],
 ['Models','What actually changes between models?','computer'],
 ['Inference','How do we serve models under load?','clock'],
 ['AGI','What would general intelligence require?','person'],
 ['Research','What ideas change the underlying science?','book'],
 ['Industry','How do companies build and compete?','network'],
 ['Evaluation','How do we know it works?','test']
];
const podChannels=[
 ['Latent Space','Applied AI engineering, agents & evaluation'],
 ['Dwarkesh Podcast','Scaling, reasoning & frontier research'],
 ['No Priors','Model companies, products & infrastructure'],
 ['The Cognitive Revolution','Capabilities, evaluation & safety'],
 ['Machine Learning Street Talk','AI science, architectures & intelligence'],
 ['Google DeepMind','Scientific discovery & frontier AI'],
 ['Training Data','Model builders & infrastructure']
];
function podcastEntries(){return [...(window.POD_LATENT||[]),...(window.POD_DWARKESH||[]),...(window.POD_NOPRIORS||[]),...(window.POD_COGNITIVE||[]),...(window.POD_SCIENCE||[]),...(window.POD_TRAINING||[])];}
const podSecondary={
 'dwarkesh-dario-amodei':['AGI','Industry'],'dwarkesh-demis-hassabis':['AGI','Models'],'dwarkesh-john-schulman':['AGI','Research'],'dwarkesh-noam-brown':['AGI','Evaluation'],'dwarkesh-sample-efficiency':['AGI'],
 'np-karpathy-autoresearch':['Research'],'np-brown-test-time-compute':['AGI','Inference'],'np-baseten-inference-cloud':['Industry'],'np-diffusion-text':['Inference','Research'],'np-beam-open-model':['Industry'],'np-dylan-neoclouds':['Industry'],'np-deepseek-100':['Models','Inference'],
 'cognitive-reasoning-budget':['AGI','Research'],'cognitive-agent-habitat':['AGI','Industry'],'cognitive-rebench':['AGI','Research'],'cognitive-affordances':['AGI','Research'],'mlst-lecun-generalization':['AGI'],'mlst-chaudhuri-reasoning':['Models'],'mlst-chollet-arc':['Evaluation'],'gdm-silver-experience':['AGI'],'gdm-vinyals-gemini':['Models'],'gdm-genie-world-model':['Research','AGI'],
 'training-vahdat-goodput':['Industry'],'training-patel-inferencex':['Industry'],'training-cursor-composer-rl':['Industry','Inference'],'training-imo-reasoning':['Models','Evaluation'],'training-deep-research-agent':['Research'],'training-kagan-gpu-fabrics':['Industry'],'training-trajectory-continual':['Industry','AGI']
};
function podHasTopic(e,t){return e.topic===t||(podSecondary[e.id]||[]).includes(t)}
const podStateKey='academy-podcasts-v1';
function podcastState(){try{return JSON.parse(localStorage.getItem(podStateKey)||'{}')}catch{return {}}}
function podcastSave(s){try{localStorage.setItem(podStateKey,JSON.stringify(s))}catch{}}
const podcastOld=window.PODCASTS||[];
function podcastHome(){
 const entries=podcastEntries(),s=podcastState();
 const completed=entries.filter(e=>s[e.id]?.studied).length;
 view.innerHTML='<div class="pod-home"><div class="crumb"><a href="#home">Academy</a> / Reference / Podcast knowledge</div><div class="pod-intro"><div><h1>Learn from the people building AI.</h1><p class="lead">A source-linked study library: understandable lessons extracted from conversations with researchers, model builders and engineers. No need to watch every hour before learning the key ideas.</p><p class="pod-note">Episode takeaways are original paraphrases of available transcripts or creator notes. Technical explanations, examples and questions are added independently. Guest predictions are not established facts.</p></div><div class="pod-progress"><div class="pod-progress-title">'+studyPicture('book')+'<div><strong>'+completed+' / '+entries.length+'</strong><p>episodes studied</p></div></div><div class="progress"><i style="width:'+(entries.length?completed/entries.length*100:0)+'%"></i></div><p>Mark an episode studied after you can answer its recall question.</p></div></div>'+
 '<section class="pod-section pod-requested"><div class="pod-section-heading"><h2>Start with your five picks</h2><span>Episodes from your own list</span></div><div class="pod-pick-list">'+['ls-state-agent-engineering','ls-dex-context','ls-harbor','mlst-howard-coding','training-vahdat-goodput'].map(id=>entries.find(e=>e.id===id)).filter(Boolean).map(e=>'<a href="#pod-'+esc(e.id)+'"><span>'+esc(e.channel)+'</span><strong>'+esc(e.title)+'</strong>'+portalIcon('chev')+'</a>').join('')+'</div></section>'+
 '<section class="pod-section"><div class="pod-section-heading"><h2>Explore by concept</h2><span>Choose a topic to filter; some episodes cover multiple topics</span></div><div class="pod-topic-nav" role="group" aria-label="Filter episodes by topic"><button type="button" class="pod-topic all is-selected" data-pod-topic="All" aria-pressed="true"><strong>All topics</strong><span>'+entries.length+' episodes</span></button>'+podTopics.map(([t,desc,icon])=>'<button type="button" class="pod-topic" data-pod-topic="'+esc(t)+'" aria-pressed="false">'+studyPicture(icon)+'<div><strong>'+esc(t)+'</strong><span>'+esc(desc)+'</span></div><small>'+entries.filter(e=>podHasTopic(e,t)).length+'</small></button>').join('')+'</div></section>'+
 '<section class="pod-section"><div class="pod-section-heading"><h2>Episode knowledge library</h2><span id="pod-match" aria-live="polite"></span></div><div class="pod-filters"><label><span>Search</span><input type="search" id="pod-query" placeholder="e.g. reasoning, KV cache, evals"></label><label><span>Podcast</span><select id="pod-channel"><option>All channels</option>'+podChannels.map(([c])=>'<option>'+esc(c)+'</option>').join('')+'</select></label><label><span>Reading status</span><select id="pod-status"><option>All episodes</option><option>Not studied</option><option>Studied</option></select></label><button type="button" id="pod-reset" class="ghost">Clear filters</button></div><div id="pod-list"></div></section>'+
 '<section class="pod-section"><h2>About the seven channels</h2><div class="pod-channel-directory">'+podChannels.map(([c,d])=>'<button type="button" data-pod-channel="'+esc(c)+'"><strong>'+esc(c)+'</strong><span>'+esc(d)+'</span><small>'+entries.filter(e=>e.channel===c).length+' lessons</small></button>').join('')+'</div></section>'+
 '<details class="pod-previous"><summary>Earlier podcast study notes ('+podcastOld.length+')</summary>'+podcastOld.map(x=>'<article><h3>'+esc(x[1])+'</h3><p>'+esc(x[3])+'</p><p><b>Study task:</b> '+esc(x[4])+'</p><a href="'+esc(x[5])+'" target="_blank" rel="noopener noreferrer">Original source</a></article>').join('')+'</details></div>';
 let active='All'; const q=view.querySelector('#pod-query'),ch=view.querySelector('#pod-channel'),status=view.querySelector('#pod-status'),list=view.querySelector('#pod-list'),count=view.querySelector('#pod-match');
 function draw(){const term=q.value.toLowerCase().trim();const filtered=entries.filter(e=>(active==='All'||podHasTopic(e,active))&&(ch.value==='All channels'||e.channel===ch.value)&&(status.value==='All episodes'||(status.value==='Studied')===!!s[e.id]?.studied)&&(!term||[e.channel,e.title,e.guest,e.topic,e.takeaway,e.plain,e.example].join(' ').toLowerCase().includes(term)));count.textContent=filtered.length+' of '+entries.length+' episodes';list.innerHTML=filtered.length?filtered.map(e=>'<a href="#pod-'+esc(e.id)+'" class="pod-row"><div class="pod-row-topic">'+studyPicture((podTopics.find(t=>t[0]===e.topic)||[])[2]||'book')+'<span>'+esc(e.topic)+'</span></div><div class="pod-row-main"><span class="pod-row-meta">'+esc(e.channel)+' · '+esc(e.guest)+'</span><h3>'+esc(e.title)+'</h3><p>'+esc(e.takeaway)+'</p><span class="pod-basis">'+esc(e.basis==='transcript'?'Transcript-based':'Creator notes')+'</span>'+ (e.date?'<span class="pod-date">'+esc(e.date)+'</span>':'')+'</div><div class="pod-row-right">'+(s[e.id]?.studied?'<span class="pod-studied">Studied ✓</span>':'<span>Read lesson</span>')+portalIcon('chev')+'</div></a>').join(''):'<div class="pod-empty">No matching lessons. Clear the filters or try a broader topic.</div>';view.querySelectorAll('[data-pod-topic]').forEach(b=>{b.classList.toggle('is-selected',b.dataset.podTopic===active);b.setAttribute('aria-pressed',String(b.dataset.podTopic===active))})}
 view.querySelectorAll('[data-pod-topic]').forEach(b=>b.onclick=()=>{active=b.dataset.podTopic;draw()});view.querySelectorAll('[data-pod-channel]').forEach(b=>b.onclick=()=>{ch.value=b.dataset.podChannel;draw();view.querySelector('.pod-filters').scrollIntoView({behavior:'smooth'})});q.oninput=draw;ch.onchange=draw;status.onchange=draw;view.querySelector('#pod-reset').onclick=()=>{q.value='';ch.value='All channels';status.value='All episodes';active='All';draw()};draw();
}
function podcastLesson(e){
 let s=podcastState(),saved=s[e.id]||{};
 const related=(e.related||[]).map(id=>C.find(c=>c.id===id)).filter(Boolean);
 let topic=(podTopics.find(t=>t[0]===e.topic)||[])[2]||'book';
 view.innerHTML='<article class="pod-lesson"><div class="crumb"><a href="#home">Academy</a> / <a href="#podcasts">Podcast knowledge library</a> / '+esc(e.topic)+'</div><div class="pod-lesson-head"><div><span class="pod-lesson-meta">'+esc(e.channel)+(e.date?' · '+esc(e.date):'')+'</span><h1>'+esc(e.title)+'</h1><p class="lead">Conversation with '+esc(e.guest)+'</p><div class="pod-lesson-sources"><a href="'+esc(e.source)+'" target="_blank" rel="noopener noreferrer" class="primary linkbutton">Open original episode</a>'+(e.video&&e.video!==e.source?'<a class="ghost linkbutton" href="'+esc(e.video)+'" target="_blank" rel="noopener noreferrer">Watch on YouTube</a>':'')+'<span class="pod-basis">'+(e.basis==='transcript'?'Based on accessible transcript':'Based on official episode notes')+'</span></div></div><div class="pod-lesson-illustration">'+studyPicture(topic)+'<span>'+esc(e.topic)+'</span></div></div>'+
 '<section class="pod-extract" id="pod-takeaway"><h2>What the conversation teaches</h2>'+studyParagraphs(e.takeaway)+'</section><section id="pod-explain" class="study-reading"><h2>Understand it in simple terms</h2>'+studyParagraphs(e.plain)+'</section>'+
 '<section class="pod-evidence" id="pod-evidence"><h2>Separate the claim from the evidence</h2><div class="pod-evidence-icon">'+studyPicture('test')+'</div>'+studyParagraphs(e.distinction)+'</section>'+
 '<section id="pod-example" class="study-worked"><h2>Apply it to an actual project</h2>'+studyParagraphs(e.example)+'</section>'+
 '<section class="study-self-check" id="pod-recall"><h2>Explain it without notes</h2><p>'+esc(e.question)+'</p><details><summary>Reveal the answer</summary>'+studyParagraphs(e.answer)+'</details></section>'+
 '<section class="pod-links" id="pod-related"><h2>Continue with core lessons</h2>'+related.map(c=>'<a href="#'+esc(c.id)+'"><span>'+esc(phaseOf(c.phase).title)+'</span><strong>'+esc(c.title)+'</strong>'+portalIcon('chev')+'</a>').join('')+(e.further?'<p><a href="'+esc(e.further)+'" target="_blank" rel="noopener noreferrer">Read supporting primary documentation / research</a></p>':'')+'</section><div class="pod-bottom"><a href="#podcasts" class="ghost linkbutton">Back to podcast library</a><button type="button" id="pod-done" class="primary">'+(saved.studied?'Studied ✓ (undo)':'Mark episode studied')+'</button></div></article>';
 view.querySelector('#pod-done').onclick=()=>{saved.studied=!saved.studied;s[e.id]=saved;podcastSave(s);view.querySelector('#pod-done').textContent=saved.studied?'Studied ✓ (undo)':'Mark episode studied'};
 out.innerHTML='<strong>On this page</strong>'+[['pod-takeaway','Episode takeaways'],['pod-explain','Plain-English explanation'],['pod-evidence','Evidence & uncertainty'],['pod-example','Practical example'],['pod-recall','Recall question'],['pod-related','Related lessons']].map(([id,title])=>'<a href="#pod-'+esc(e.id)+'" data-pod-anchor="'+id+'">'+esc(title)+'</a>').join('');
 out.querySelectorAll('[data-pod-anchor]').forEach(a=>a.onclick=ev=>{ev.preventDefault();document.getElementById(a.dataset.podAnchor)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
}
/* Put the relevant interview-derived explanation beside the existing chapter. */
const podcastPriorRender=portalAfterRender;
portalAfterRender=function(){
 podcastPriorRender();
 const current=C.find(c=>c.id===route);if(!current||view.querySelector('.pod-lesson-crosslinks'))return;
 const picks=podcastEntries().filter(e=>(e.related||[]).includes(current.id)).slice(0,4);
 const source=view.querySelector('#sources');if(!picks.length||!source)return;
 const block=document.createElement('section');block.className='study-source-panel pod-lesson-crosslinks';
 block.innerHTML='<h2>What practitioners say about this concept</h2><p>Connect what you just learned to a verified podcast conversation. Each linked lesson includes original explanations, a worked example and a recall question.</p>'+picks.map(e=>'<a class="study-video-link" href="#pod-'+esc(e.id)+'"><span class="study-video-symbol" aria-hidden="true">▤</span><div><b>'+esc(e.title)+'</b><p>'+esc(e.channel)+' · '+esc(e.guest)+'</p></div></a>').join('')+'<p><a href="#podcasts">Open the full podcast knowledge library</a></p>';
 source.before(block);
};
