const coverageTracks=[
["AI foundations","Explain tokens, vectors, neurons, loss and why generated text is probabilistic.","Core","ai-map","llm-full","tokens","training","embeddings"],
["Architectures and training","Compare attention, dense vs MoE, positional encoding, multimodality, SFT and reasoning.","Core + advanced","transformer","dense-models","sparse-models","reasoning-models","ref-model-lifecycle"],
["Model ecosystem literacy","Distinguish model creator, API host, architecture, modality, model card, provider cost and fit.","Core","compare-models","ref-openai","ref-anthropic","ref-google","ref-openweights","ref-microsoft-models","ref-ecosystem","release-radar"],
["APIs and prompting","Build typed model integrations, prompts, structured outputs, streaming and timeout handling.","Core + lab","apis","prompts","structured","enterprise-copilot-sdk"],
["RAG and search","Ingest, parse, chunk, embed, retrieve, rerank, validate citations and isolate tenants.","Core + lab","rag-full","ref-rag-pro","rag-advanced","ref-foundry"],
["Tools, context and agents","Implement schemas, tool loop, MCP, memory, planning, permissions and bounded delegation.","Core + lab","tools","mcp","agent-loop","memory","ref-protocols-context","ref-deep"],
["Frameworks and orchestration","Choose raw SDK, LangChain, LangGraph, Deep Agents, Microsoft Agent Framework and alternatives.","Core + advanced","ref-lc","ref-lg","ref-deep","ref-frameworks-beyond","ref-ms-agent-framework"],
["Evaluation and observability","Build gold datasets, deterministic gates, judge calibration, offline/online monitoring and traces.","Core + lab","ref-smith","ref-assessment","agent-evals","observability","ref-foundry"],
["GitHub, Copilot and ADLC","Coordinate SDK, CLI, runner jobs, compiled agentic workflows and safe artifacts.","Role-specific + lab","enterprise-copilot-platform","enterprise-copilot-sdk","enterprise-github-actions","enterprise-github-agentic","enterprise-adlc-design","adlc-lab"],
["Production reliability","Enforce authentication, least privilege, durable checkpoints, idempotency, canary and rollback.","Core + lab","ref-production","ref-lg","security","deployment","ref-foundry"],
["Inference and serving","Explain prefill/decode, KV cache, quantization, batching, load testing and service-level targets.","Core + lab","serve","batching","quantization","load-test","ref-model-lifecycle"],
["Portfolio and interview","Demonstrate reproducible project evidence, a failure case, measurable tradeoffs and an honest interview narrative.","Projects","capstone-rag","capstone-qa","capstone-serving","interviews","recall"]
];
function routeTitle(id){const c=C.find(x=>x.id===id),h=books.find(x=>"ref-"+x.id===id);return c?.title||h?.title||navs.find(x=>x[0]===id)?.[1]||({"adlc-lab":"Interactive ADLC sandbox"}[id])||id}
function coverageMap(){
view.innerHTML=heading("Coverage map · applied AI engineer","What do I actually need to master?","Use this checklist to navigate a role-oriented curriculum. A lesson being present does not mean you've mastered it. Prove each competency by building, testing and explaining a real artifact.")+
'<div class="callout"><strong>Honest scope.</strong><p>This is an extensive applied-AI curriculum, not every research specialty or every release. Advanced distributed training, CUDA kernel development, specialized robotics, computer vision training and domain-specific compliance require dedicated study beyond this track. Managed API and cloud labs are guided designs until you configure permitted credentials; offline Python lab tests are runnable now.</p></div>'+
'<div class="coverage-grid">'+coverageTracks.map((r,i)=>'<section class="catalog-card coverage-card"><span class="badge">'+esc(r[2])+'</span><h3>'+esc(r[0])+'</h3><p>'+esc(r[1])+'</p><div class="coverage-links">'+r.slice(3).map(id=>'<a href="#'+esc(id)+'">'+esc(routeTitle(id))+'</a>').join('')+'</div><label class="coverage-check"><input type="checkbox" data-competency="'+i+'"> I can explain & demonstrate this</label></section>').join('')+'</div><div class="callout"><strong>Prioritize your path.</strong><p>For your ADLC background, learn tool calling, structured output, agent orchestration, evals, Copilot SDK/CLI, GitHub Actions, and then Foundry. Do not wait to finish every optional topic before building.</p></div>';
let levels={};try{levels=JSON.parse(localStorage.getItem("academy-competencies")||"{}")}catch{}
view.querySelectorAll("[data-competency]").forEach(el=>{el.checked=!!levels[el.dataset.competency];el.onchange=()=>{levels[el.dataset.competency]=el.checked;localStorage.setItem("academy-competencies",JSON.stringify(levels))}})
}
function evaluateAdlc(flags){
let path=[["Snapshot","PASS","PBI revision and PR head captured"]],result;
const finish=(status,reason,writes=0)=>({path,status,reason,writes});
if(!flags.deployed){path.push(["Deployment","BLOCK","QA deployment is stale"]);return finish("BLOCKED","Expected PR SHA does not match deployed build.")}
path.push(["Deployment","PASS","Expected SHA matches"]);
path.push(["Analysis","PASS","AC-1 heading; AC-2 rejected invalid input"]);
path.push(["Generate","PASS",flags.missing?"Plan contains AC-1 only":"Plan maps both requirements"]);
if(flags.missing){path.push(["Coverage","BLOCK","AC-2 missing"]);return finish("BLOCKED","Passing AC-1 does not prove AC-2.")}
path.push(["Coverage","PASS","Both required IDs are mapped"]);
path.push(["Spec review",flags.footer&&!flags.strict?"WARN":"PASS",flags.footer&&!flags.strict?"Broad body text check can give false pass":"Scoped exact-heading assertion selected"]);
if(flags.footer&&flags.strict){path.push(["Execution","FAIL","Actual heading wrong; expected text only in footer"]);return finish("FAILED","Negative control caught: assertion protects the actual requirement.")}
if(flags.footer&&!flags.strict){path.push(["Execution","FALSE PASS","Broad matcher passed the wrong UI"]);return finish("UNSAFE PASS","The weak test is green but actual behavior is wrong. Fix the test before publication.")}
path.push(["Execution","PASS","Two executed requirements passed"]);
if(!flags.approved||flags.changed){path.push(["Approval","BLOCK",flags.changed?"Snapshot changed after approval":"No approval for this artifact"]);return finish("BLOCKED","Approval must bind the current snapshot.")}
path.push(["Approval","PASS","Approval matches snapshot"]);
path.push(["Publish","PASS",flags.timeout?"Remote write committed, response timed out; reconcile same operation ID and reuse receipt":"One idempotent simulated write"]);
return finish("PASSED","All required checks passed; one simulated external receipt.",1)
}
function renderAdlcLab(s){
s.innerHTML='<h3>Interactive ADLC release gate</h3><p>Toggle failures and compare what the pipeline reports. This is a deterministic simulation with two synthetic criteria; no actual ADO, GitHub or model API is called.</p><div class="adlc-controls">'+[["deployed","Correct QA deployment",true],["missing","Missing one acceptance criterion",false],["footer","Wrong heading; expected text appears only in footer",false],["strict","Use scoped exact-heading assertion",true],["approved","Current snapshot approved",true],["changed","PR changed since approval",false],["timeout","Simulate timeout after remote write",false]].map(([id,l,v])=>'<label><input type="checkbox" data-adlc="'+id+'" '+(v?'checked':'')+'>'+esc(l)+'</label>').join('')+'</div><div class="adlc-result" id="adlcResult" aria-live="polite"></div><p class="tiny">A yellow unsafe pass exposes why a generic check is insufficient; this teaching simulator never publishes such a case.</p>';
function draw(){let flags={};s.querySelectorAll('[data-adlc]').forEach(el=>flags[el.dataset.adlc]=el.checked);const r=evaluateAdlc(flags);s.querySelector('#adlcResult').innerHTML='<div class="metric"><small>Release verdict</small><b class="'+(r.status==='PASSED'?'good':'bad')+'">'+esc(r.status)+'</b></div>'+metric("Simulated remote writes",r.writes)+'<p>'+esc(r.reason)+'</p><div class="adlc-stages">'+r.path.map(([a,b,c],i)=>'<div class="adlc-stage" style="--node-delay:'+i*70+'ms"><span class="badge '+(b==='PASS'?'good':'bad')+'">'+esc(b)+'</span><strong>'+esc(a)+'</strong><p>'+esc(c)+'</p></div>').join('')+'</div>'}
s.querySelectorAll('[data-adlc]').forEach(el=>el.onchange=draw);draw()
}
function adlcStandalone(){
view.innerHTML=heading("Production sandbox · no API key","Test the ADLC pipeline","Explore failure modes from work item to deployment, generated tests, execution evidence and approved publication.")+'<section class="section sim" id="adlcStandalone"></section><section class="section"><h2>Run the exact concepts locally</h2><p>The enterprise lab includes a deterministic offline state machine, negative controls, timing worksheet and sample CI workflow. It does not connect to your real systems.</p><a class="primary linkbutton" href="enterprise-labs.zip" download>Download enterprise Python lab (.zip)</a><pre>unzip enterprise-labs.zip\ncd enterprise-labs\npython -m unittest discover -v\npython adlc_gate.py</pre><p><a href="#ref-adlc-design">Full ADLC architecture guide</a></p></section>';
renderAdlcLab(view.querySelector('#adlcStandalone'))
}
